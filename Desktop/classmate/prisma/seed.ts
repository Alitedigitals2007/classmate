import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "admin@lab.ai";
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log("Seed skipped — admin already exists");
    return;
  }

  const passwordHash = await bcrypt.hash("admin123456", 10);
  await prisma.user.create({
    data: { email, name: "Lab Admin", passwordHash },
  });
  console.log(`Seeded admin: ${email} / admin123456`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });