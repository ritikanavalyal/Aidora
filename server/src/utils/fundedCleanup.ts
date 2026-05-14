import prisma from "./prisma";
import { deletePhotos } from "./deletePhotos";

export const fundedCleanup = async (fundRequestId: string): Promise<void> => {
  const request = await prisma.fundRequest.findUnique({
    where: { id: fundRequestId }
  });

  if (!request) {
    return;
  }

  await deletePhotos(request.photos ?? []);

  await prisma.fundRequest.update({
    where: { id: fundRequestId },
    data: { status: "FUNDED" }
  });
};