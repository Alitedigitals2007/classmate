import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const UserRole = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  CLASS_REP: 'CLASS_REP',
  ASSISTANT_CLASS_REP: 'ASSISTANT_CLASS_REP',
  STUDENT: 'STUDENT',
} as const;

const UserStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  SUSPENDED: 'SUSPENDED',
  PENDING_VERIFICATION: 'PENDING_VERIFICATION',
} as const;

const WorkspaceStatus = {
  ACTIVE: 'ACTIVE',
  EXPIRED: 'EXPIRED',
  SUSPENDED: 'SUSPENDED',
  PENDING_PAYMENT: 'PENDING_PAYMENT',
  GRACE_PERIOD: 'GRACE_PERIOD',
} as const;

const SubscriptionStatus = {
  ACTIVE: 'ACTIVE',
  EXPIRED: 'EXPIRED',
  CANCELLED: 'CANCELLED',
  GRACE_PERIOD: 'GRACE_PERIOD',
  PENDING_RENEWAL: 'PENDING_RENEWAL',
} as const;

async function main() {
  console.log('🌱 Seeding database...');

  // Create Super Admin
  const superAdminEmail = 'admin@classmate.app';
  const existingAdmin = await prisma.user.findUnique({
    where: { email: superAdminEmail },
  });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('admin123456', 12);
    await prisma.user.create({
      data: {
        email: superAdminEmail,
        name: 'Super Admin',
        passwordHash,
        role: UserRole.SUPER_ADMIN,
        status: UserStatus.ACTIVE,
        emailVerified: new Date(),
      },
    });
    console.log('✅ Super Admin created');
  } else {
    console.log('ℹ️ Super Admin already exists');
  }

  // Create demo Class Rep
  const demoRepEmail = 'classrep@demo.com';
  const existingRep = await prisma.user.findUnique({
    where: { email: demoRepEmail },
  });

  if (!existingRep) {
    const passwordHash = await bcrypt.hash('password123', 12);
    const rep = await prisma.user.create({
      data: {
        email: demoRepEmail,
        name: 'Demo Class Rep',
        passwordHash,
        role: UserRole.CLASS_REP,
        status: UserStatus.ACTIVE,
        emailVerified: new Date(),
      },
    });

    // Create demo workspace
    const workspace = await prisma.workspace.create({
      data: {
        name: 'CSC 301 - Computer Science 300L',
        slug: 'csc-301-unilag-2024',
        school: 'University of Lagos',
        faculty: 'Faculty of Science',
        department: 'Computer Science',
        level: '300',
        className: 'CSC 301 - Class A',
        academicSession: '2024/2025',
        semester: 'First Semester',
        studentLimit: 50,
        activeStudents: 0,
        status: WorkspaceStatus.ACTIVE,
        ownerId: rep.id,
        themeColor: '#3B82F6',
      },
    });

    // Create subscription
    await prisma.subscription.create({
      data: {
        workspaceId: workspace.id,
        studentLimit: 50,
        status: 'ACTIVE',
        activationFee: 4500,
        renewalFee: 3500,
        activatedAt: new Date(),
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        autoRenew: false,
      },
    });

    // Create birthday settings
    await prisma.birthdaySettings.create({
      data: {
        workspaceId: workspace.id,
        enabled: true,
        announceAt: '09:00',
        message: 'Happy Birthday {name}! 🎉',
      },
    });

    // Create demo students
    const students = [
      { matricNumber: 'CSC24001', fullName: 'Ahmed Bello', email: 'ahmed.bello@unilag.edu.ng', phone: '08012345678', level: '300' },
      { matricNumber: 'CSC24002', fullName: 'Fatima Yusuf', email: 'fatima.yusuf@unilag.edu.ng', phone: '08023456789', level: '300' },
      { matricNumber: 'CSC24003', fullName: 'Chidi Okonkwo', email: 'chidi.okonkwo@unilag.edu.ng', phone: '08034567890', level: '300' },
      { matricNumber: 'CSC24004', fullName: 'Blessing Ade', email: 'blessing.ade@unilag.edu.ng', phone: '08045678901', level: '300' },
      { matricNumber: 'CSC24005', fullName: 'Ibrahim Musa', email: 'ibrahim.musa@unilag.edu.ng', phone: '08056789012', level: '300' },
    ];

    for (const student of students) {
      await prisma.student.create({
        data: {
          ...student,
          faculty: 'Science',
          department: 'Computer Science',
          session: '2024/2025',
          workspaceId: workspace.id,
        },
      });
    }

    await prisma.workspace.update({
      where: { id: workspace.id },
      data: { activeStudents: students.length },
    });

    console.log('✅ Demo Class Rep workspace created with 5 students');
  } else {
    console.log('ℹ️ Demo Class Rep already exists');
  }

  // Create demo Assistant Class Rep
  const demoAssistantEmail = 'assistant@demo.com';
  const existingAssistant = await prisma.user.findUnique({
    where: { email: demoAssistantEmail },
  });

  if (!existingAssistant) {
    const passwordHash = await bcrypt.hash('password123', 12);
    const workspace = await prisma.workspace.findFirst({
      where: { slug: 'csc-301-unilag-2024' },
    });

    if (workspace) {
      await prisma.user.create({
        data: {
          email: demoAssistantEmail,
          name: 'Demo Assistant',
          passwordHash,
          role: UserRole.ASSISTANT_CLASS_REP,
          status: UserStatus.ACTIVE,
          emailVerified: new Date(),
          assistedWorkspace: { connect: { id: workspace.id } },
        },
      });
      console.log('✅ Demo Assistant created');
    }
  }

  // Create Prepium Promos
  const promos = [
    {
      title: 'Need more practice?',
      description: 'Access 10,000+ past questions, video solutions, and AI-powered study plans on Prepium.',
      ctaText: 'Start Practicing Free',
      ctaLink: 'https://theprepium.vercel.app',
      placement: 'student-dashboard',
      isActive: true,
    },
    {
      title: 'Boost your grades with Prepium',
      description: 'Practice past questions, watch video solutions, and track your progress.',
      ctaText: 'Explore Prepium',
      ctaLink: 'https://theprepium.vercel.app',
      placement: 'empty-state-resources',
      isActive: true,
    },
    {
      title: 'Prepare for exams with Prepium',
      description: 'Thousands of practice questions and detailed solutions for your courses.',
      ctaText: 'Try Prepium Now',
      ctaLink: 'https://theprepium.vercel.app',
      placement: 'sidebar',
      isActive: true,
    },
    {
      title: 'Stuck on a topic?',
      description: 'Prepium has step-by-step video solutions for your toughest courses.',
      ctaText: 'Watch Solutions',
      ctaLink: 'https://theprepium.vercel.app',
      placement: 'empty-state-grades',
      isActive: true,
    },
  ];

  for (const promo of promos) {
    await prisma.prepiumPromo.upsert({
      where: { id: promo.placement },
      update: promo,
      create: { id: promo.placement, ...promo },
    });
  }
  console.log('✅ Prepium promos created');

  // System Settings
  const settings = [
    { key: 'platform_fee_per_student_activation', value: 50 },
    { key: 'platform_base_activation_fee', value: 2000 },
    { key: 'platform_fee_per_student_renewal', value: 30 },
    { key: 'platform_base_renewal_fee', value: 2000 },
    { key: 'grace_period_days', value: 7 },
    { key: 'max_student_limit', value: 500 },
    { key: 'min_student_limit', value: 10 },
  ];

  for (const setting of settings) {
    await prisma.systemSettings.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: { key: setting.key, value: setting.value },
    });
  }
  console.log('✅ System settings configured');

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });