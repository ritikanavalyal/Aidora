import path from "path";
import { createRequire } from "module";
import { PrismaClient } from "@prisma/client";

type BcryptModule = {
  hash: (data: string, rounds: number) => Promise<string>;
};

const requireFromServer = createRequire(
  path.resolve(__dirname, "../server/package.json")
);
const bcrypt = requireFromServer("bcrypt") as BcryptModule;

interface SeedAdmin {
  name: string;
  email: string;
  password: string;
  role: "ADMIN";
}

const prisma = new PrismaClient();

const adminSeed: SeedAdmin = {
  name: "Admin",
  email: "admin@crowdfund.com",
  password: "Admin@1234",
  role: "ADMIN"
};

const seed = async () => {
  const passwordHash = await bcrypt.hash(adminSeed.password, 12);

  await prisma.user.upsert({
    where: { email: adminSeed.email },
    update: {
      name: adminSeed.name,
      password: passwordHash,
      role: adminSeed.role
    },
    create: {
      name: adminSeed.name,
      email: adminSeed.email,
      password: passwordHash,
      role: adminSeed.role
    }
  });
};

seed()
  .catch((error) => {
    console.error("[seed] failed", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
