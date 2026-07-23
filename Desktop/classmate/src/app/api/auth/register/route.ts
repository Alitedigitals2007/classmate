import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { calculateActivationFee, generateReference } from '@/lib/utils';
import { UserRole, UserStatus, WorkspaceStatus, SubscriptionStatus } from '@prisma/client';
import { initializePaystackTransaction, nairaToKobo } from '@/lib/paystack';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      fullName,
      email,
      phone,
      password,
      school,
      faculty,
      department,
      level,
      className,
      academicSession,
      semester,
      studentLimit,
    } = body;

    // Validate required fields
    const requiredFields = [
      fullName, email, phone, password, school, faculty,
      department, level, className, academicSession, semester, studentLimit
    ];
    if (requiredFields.some(f => !f)) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Invalid email format' }, { status: 400 });
    }

    // Validate phone (Nigerian format)
    const phoneRegex = /^(\+234|0)[789][01]\d{8}$/;
    if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
      return NextResponse.json({ error: 'Invalid Nigerian phone number' }, { status: 400 });
    }

    // Validate password strength
    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
    }

    // Validate student limit
    const limit = parseInt(studentLimit);
    if (limit < 10 || limit > 500) {
      return NextResponse.json({ error: 'Student limit must be between 10 and 500' }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
    }

    // Check if phone already exists
    const existingPhone = await prisma.user.findFirst({ where: { phone } });
    if (existingPhone) {
      return NextResponse.json({ error: 'Phone number already registered' }, { status: 400 });
    }

    // Calculate activation fee
    const activationFee = calculateActivationFee(limit);

    // Create workspace slug
    const slug = `${school.toLowerCase().replace(/\s+/g, '-')}-${className.toLowerCase().replace(/\s+/g, '-')}-${Date.now().toString(36)}`;

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Generate Paystack reference
    const reference = generateReference('CLS');

    // Create user and workspace in transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create user
      const user = await tx.user.create({
        data: {
          email,
          name: fullName,
          phone,
          password: passwordHash,
          role: UserRole.CLASS_REP,
          status: UserStatus.ACTIVE,
        },
      });

      // Create workspace
      const workspace = await tx.workspace.create({
        data: {
          name: `${className} - ${school}`,
          slug,
          school,
          faculty,
          department,
          level,
          className,
          academicSession,
          semester,
          studentLimit: limit,
          activeStudents: 0,
          ownerId: user.id,
          status: WorkspaceStatus.PENDING_PAYMENT,
        },
      });

      // Link user to workspace
      await tx.user.update({
        where: { id: user.id },
        data: { workspaceId: workspace.id },
      });

      // Create subscription
      await tx.subscription.create({
        data: {
          workspaceId: workspace.id,
          studentLimit: limit,
          status: SubscriptionStatus.PENDING_RENEWAL,
          activationFee,
          renewalFee: calculateActivationFee(limit) - 1000 + (limit * 30),
        },
      });

      // Create payment record
      await tx.payment.create({
        data: {
          workspaceId: workspace.id,
          amount: activationFee,
          currency: 'NGN',
          status: 'PENDING',
          paystackReference: reference,
          description: `Activation fee for ${limit} students`,
          invoiceNumber: `INV-${reference}`,
        },
      });

      // Create birthday settings
      await tx.birthdaySettings.create({
        data: {
          workspaceId: workspace.id,
          enabled: true,
          announceAt: '09:00',
          message: 'Happy Birthday {name}! 🎉',
        },
      });

      // Create audit log
      await tx.auditLog.create({
        data: {
          userId: user.id,
          action: 'WORKSPACE_CREATED',
          entityType: 'Workspace',
          entityId: workspace.id,
          newValue: { status: 'PENDING_PAYMENT', studentLimit: limit },
          workspaceId: workspace.id,
        },
      });

      return { user, workspace, reference, activationFee };
    });

    // Initialize Paystack payment
    let paystack;
    try {
      paystack = await initializePaystackTransaction({
        email,
        amountKobo: nairaToKobo(activationFee),
        reference,
        callbackPath: `/auth/payment/callback?reference=${reference}`,
        metadata: {
          workspaceId: result.workspace.id,
          userId: result.user.id,
          studentLimit: limit,
          activationFee,
        },
      });
    } catch (err: any) {
      console.error('Paystack activate init failed:', err);
      return NextResponse.json(
        { error: err?.message || 'Registration succeeded but Paystack init failed. Please contact support.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      paymentUrl: paystack.authorizationUrl,
      reference,
      workspaceId: result.workspace.id,
    });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: 'Registration failed. Please try again.' }, { status: 500 });
  }
}