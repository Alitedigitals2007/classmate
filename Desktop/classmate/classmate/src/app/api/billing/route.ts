import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { calculateRenewalFee, generateReference } from '@/lib/utils';
import { initializePaystackTransaction, nairaToKobo } from '@/lib/paystack';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = session.user as any;
    if (!['CLASS_REP', 'ASSISTANT_CLASS_REP', 'SUPER_ADMIN'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const role = user.role as string;
    const userWorkspaceId = (user.workspaceId as string | null) || null;

    if (role === 'SUPER_ADMIN' && !userWorkspaceId) {
      return NextResponse.json({
        currentPlan: 'Super Admin (Platform)',
        subscriptionStatus: 'ADMIN',
        activationDate: null,
        expiryDate: null,
        daysRemaining: 0,
        isExpiringSoon: false,
        studentLimit: 0,
        activeStudents: 0,
        availableSlots: 0,
        renewalCost: 0,
        upgradeCost: 0,
        paymentHistory: [],
        autoRenew: false,
      });
    }

    if (!userWorkspaceId) {
      return NextResponse.json({ error: 'No workspace found. Please complete registration or contact support.' }, { status: 404 });
    }

    const workspaceId = userWorkspaceId;

    const workspace = await prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: {
        subscription: true,
        payments: {
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
        _count: {
          select: { students: { where: { isActive: true, isArchived: false } } },
        },
      },
    });

    if (!workspace) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    const subscription = workspace.subscription;
    const activeStudents = workspace._count.students;
    const availableSlots = workspace.studentLimit - activeStudents;

    let renewalCost = 0;
    let upgradeCost = 0;
    let daysRemaining = 0;
    let isExpiringSoon = false;

    if (subscription) {
      renewalCost = calculateRenewalFee(subscription.studentLimit);
      if (subscription.expiresAt) {
        const now = new Date();
        const diff = subscription.expiresAt.getTime() - now.getTime();
        daysRemaining = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
        isExpiringSoon = daysRemaining <= 7;
      }
      if (subscription.studentLimit < workspace.studentLimit) {
        upgradeCost = (workspace.studentLimit - subscription.studentLimit) * 50;
      }
    }

    const paymentHistory = workspace.payments.map(p => ({
      id: p.id,
      amount: p.amount,
      currency: p.currency,
      status: p.status,
      method: p.method,
      description: p.description,
      invoiceNumber: p.invoiceNumber,
      receiptNumber: p.receiptNumber,
      createdAt: p.createdAt,
      paidAt: p.paidAt,
    }));

    return NextResponse.json({
      currentPlan: `${workspace.studentLimit} Students`,
      subscriptionStatus: subscription?.status || 'NONE',
      activationDate: subscription?.activatedAt,
      expiryDate: subscription?.expiresAt,
      daysRemaining,
      isExpiringSoon,
      studentLimit: workspace.studentLimit,
      activeStudents,
      availableSlots,
      renewalCost,
      upgradeCost,
      paymentHistory,
      autoRenew: subscription?.autoRenew || false,
    });
  } catch (error) {
    console.error('Billing error:', error);
    return NextResponse.json({ error: 'Failed to fetch billing info' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = session.user as any;
    if (!['CLASS_REP', 'SUPER_ADMIN'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { action, studentLimit, paymentMethod } = body;

    const role = user.role as string;
    const userWorkspaceId = (user.workspaceId as string | null) || null;

    if (role !== 'SUPER_ADMIN' && !userWorkspaceId) {
      return NextResponse.json({ error: 'No workspace found. Please complete registration first.' }, { status: 404 });
    }

    let workspaceId = userWorkspaceId!;

    if (role === 'SUPER_ADMIN' && !workspaceId) {
      const firstWorkspace = await prisma.workspace.findFirst({ orderBy: { createdAt: 'desc' }, select: { id: true } });
      if (!firstWorkspace) {
        return NextResponse.json({ error: 'No workspaces exist yet.' }, { status: 404 });
      }
      workspaceId = firstWorkspace.id;
    }

    const workspace = await prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: { subscription: true },
    });

    if (!workspace) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    if (action === 'renew') {
      // Initiate renewal payment
      const subscription = workspace.subscription;
      if (!subscription) {
        return NextResponse.json({ error: 'No active subscription' }, { status: 400 });
      }

      const amount = calculateRenewalFee(subscription.studentLimit);
      const reference = generateReference('RNL');

      let paystackResult;
      try {
        paystackResult = await initializePaystackTransaction({
          email: user.email,
          amountKobo: nairaToKobo(amount),
          reference,
          callbackPath: '/dashboard/billing?renewal=success',
          metadata: {
            workspaceId,
            type: 'renewal',
            studentLimit: subscription.studentLimit,
          },
        });
      } catch (err: any) {
        console.error('Paystack renewal init failed:', err);
        return NextResponse.json(
          { error: err?.message || 'Payment initialization failed' },
          { status: 502 }
        );
      }

      await prisma.payment.create({
        data: {
          workspaceId,
          amount,
          currency: 'NGN',
          status: 'PENDING',
          paystackReference: reference,
          description: `Renewal for ${subscription.studentLimit} students`,
          invoiceNumber: `INV-${reference}`,
        },
      });

      await prisma.subscription.update({
        where: { id: subscription.id },
        data: { status: 'PENDING_RENEWAL' },
      });

      return NextResponse.json({
        paymentUrl: paystackResult.authorizationUrl,
        reference,
      });
    }

    if (action === 'upgrade') {
      if (!studentLimit || studentLimit <= workspace.studentLimit) {
        return NextResponse.json({ error: 'Invalid student limit' }, { status: 400 });
      }

      const additionalStudents = studentLimit - workspace.studentLimit;
      const upgradeCost = (additionalStudents * 50) + 2000;
      const reference = generateReference('UPG');

      let paystackResult;
      try {
        paystackResult = await initializePaystackTransaction({
          email: user.email,
          amountKobo: nairaToKobo(upgradeCost),
          reference,
          callbackPath: '/dashboard/billing?upgrade=success',
          metadata: {
            workspaceId,
            type: 'upgrade',
            additionalStudents,
            newLimit: studentLimit,
          },
        });
      } catch (err: any) {
        console.error('Paystack upgrade init failed:', err);
        return NextResponse.json(
          { error: err?.message || 'Payment initialization failed' },
          { status: 502 }
        );
      }

      await prisma.payment.create({
        data: {
          workspaceId,
          amount: upgradeCost,
          currency: 'NGN',
          status: 'PENDING',
          paystackReference: reference,
          description: `Upgrade: +${additionalStudents} students`,
          invoiceNumber: `INV-${reference}`,
        },
      });

      return NextResponse.json({
        paymentUrl: paystackResult.authorizationUrl,
        reference,
      });
    }

    if (action === 'toggle_auto_renew') {
      if (!workspace.subscription) {
        return NextResponse.json({ error: 'No subscription found' }, { status: 400 });
      }

      await prisma.subscription.update({
        where: { id: workspace.subscription.id },
        data: { autoRenew: !workspace.subscription.autoRenew },
      });

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Billing action error:', error);
    return NextResponse.json({ error: 'Action failed' }, { status: 500 });
  }
}