import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const superAdminEmail = 'admin@classmate.app';
  const existingAdmin = await prisma.user.findUnique({
    where: { email: superAdminEmail },
  });

  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        email: superAdminEmail,
        name: 'Super Admin',
        password: 'admin123456',
        role: 'SUPER_ADMIN',
        status: 'ACTIVE',
        emailVerified: new Date(),
      },
    });
    console.log('✅ Super Admin created');
  } else {
    console.log('ℹ️ Super Admin already exists');
  }
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });