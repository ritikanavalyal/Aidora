import cron from "node-cron";
import prisma from "../utils/prisma";
import { deletePhotos } from "../utils/deletePhotos";
import { fundedCleanup } from "../utils/fundedCleanup";

const cleanupExpiredRequests = async () => {
  const now = new Date();

  const candidates = await prisma.fundRequest.findMany({
    where: {
      status: "VERIFIED",
      deadline: { lt: now }
    }
  });

  const expired = candidates.filter((request) => {
    const deadlinePlus7 = new Date(request.deadline.getTime() + 7 * 24 * 60 * 60 * 1000);
    return request.raisedAmount < request.targetAmount && request.updatedAt < deadlinePlus7;
  });

  if (!expired.length) {
    return 0;
  }

  for (const request of expired) {
    await deletePhotos(request.photos ?? []);
    await prisma.fundRequest.update({
      where: { id: request.id },
      data: { status: "DELETED" }
    });
  }

  return expired.length;
};

const safetySweepFunded = async () => {
  const candidates = await prisma.fundRequest.findMany({
    where: {
      status: { notIn: ["FUNDED", "DELETED"] }
    }
  });

  const funded = candidates.filter(
    (request) => request.raisedAmount >= request.targetAmount
  );

  for (const request of funded) {
    await fundedCleanup(request.id);
  }

  return funded.length;
};

export const scheduleCleanup = () => {
  cron.schedule("0 0 * * *", async () => {
    try {
      const expiredCount = await cleanupExpiredRequests();
      await safetySweepFunded();
      console.log(`[CRON] Deleted ${expiredCount} expired requests`);
    } catch (error) {
      console.error("[CRON] Cleanup failed", error);
    }
  });
};
