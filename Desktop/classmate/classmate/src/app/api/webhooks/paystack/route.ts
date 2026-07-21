import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyPaystackSignature } from '@/lib/paystack';

export async function POST(request: NextRequest) {
  try {
    const headersList = request.headers;
    const signature = headersList.get('x-paystack-signature');
    const body = await request.text();

    // Verify Paystack signature
    if (!verifyPaystackSignature(body, signature)) {
      console.warn('Invalid Paystack webhook signature');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const event = JSON.parse(body);

    // Handle different event types
    switch (event.event) {
      case 'charge.success':
        await handleChargeSuccess(event.data);
        break;
      case 'charge.failed':
        await handleChargeFailed(event.data);
        break;
      case 'transfer.success':
        await handleTransferSuccess(event.data);
        break;
      case 'transfer.failed':
        await handleTransferFailed(event.data);
        break;
      default:
        console.log(`Unhandled Paystack event: ${event.event}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}

async function handleChargeSuccess(data: any) {
  const { reference, amount, metadata, paid_at } = data;

  const payment = await prisma.payment.findUnique({
    where: { paystackReference: reference },
    include: { workspace: { include: { subscription: true } } },
  });

  if (!payment) {
    console.warn(`Payment not found for reference: ${reference}`);
    return;
  }

  if (payment.status === 'SUCCESS') {
    console.log(`Payment already processed: ${reference}`);
    return;
  }

  const isRenewal = metadata?.type === 'renewal';
  const isUpgrade = metadata?.type === 'upgrade';
  const workspaceId = metadata?.workspaceId || payment.workspaceId;

  await prisma.$transaction(async (tx) => {
    // Update payment
    await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: 'SUCCESS',
        paystackResponse: data,
        paidAt: new Date(paid_at),
      },
    });

    if (isRenewal) {
      // Handle subscription renewal
      const subscription = await tx.subscription.findFirst({
        where: { workspaceId },
      });

      if (subscription) {
        const now = new Date();
        const expiresAt = new Date(now);
        expiresAt.setFullYear(expiresAt.getFullYear() + 1);

        await tx.subscription.update({
          where: { id: subscription.id },
          data: {
            status: 'ACTIVE',
            activatedAt: now,
            expiresAt,
            gracePeriodEnds: new Date(expiresAt.getTime() + 7 * 24 * 60 * 60 * 1000),
          },
        });

        // Update workspace status
        await tx.workspace.update({
          where: { id: workspaceId },
          data: { status: 'ACTIVE' },
        });

        // Notify user
        const workspace = await tx.workspace.findUnique({
          where: { id: workspaceId },
          select: { ownerId: true },
        });

        if (workspace) {
          await tx.notification.create({
            data: {
              userId: workspace.ownerId,
              type: 'PAYMENT_SUCCESS',
              title: 'Subscription Renewed!',
              message: 'Your workspace subscription has been successfully renewed for another year.',
              channels: ['IN_APP', 'EMAIL'],
              workspaceId,
            },
          });
        }
      }
    } else if (isUpgrade) {
      // Handle student limit upgrade
      const additionalStudents = parseInt(metadata?.additionalStudents || '0');
      const newLimit = parseInt(metadata?.newLimit || '0');

      if (additionalStudents > 0 && newLimit > 0) {
        await tx.workspace.update({
          where: { id: workspaceId },
          data: {
            studentLimit: newLimit,
            status: 'ACTIVE',
          },
        });

        if (payment.workspace?.subscription) {
          await tx.subscription.update({
            where: { id: payment.workspace.subscription.id },
            data: { studentLimit: newLimit },
          });
        }

        // Notify user
        await tx.notification.create({
          data: {
            userId: payment.workspace?.ownerId || '',
            type: 'PAYMENT_SUCCESS',
            title: 'Student Limit Upgraded!',
            message: `Your workspace now supports ${newLimit} students (+${additionalStudents} additional).`,
            channels: ['IN_APP', 'EMAIL'],
            workspaceId,
          },
        });
      }
    } else {
      // Initial activation
      if (payment.workspace?.status === 'PENDING_PAYMENT') {
        await tx.workspace.update({
          where: { id: workspaceId },
          data: { status: 'ACTIVE' },
        });

        if (payment.workspace.subscription) {
          const now = new Date();
          const expiresAt = new Date(now);
          expiresAt.setFullYear(expiresAt.getFullYear() + 1);

          await tx.subscription.update({
            where: { id: payment.workspace.subscription.id },
            data: {
              status: 'ACTIVE',
              activatedAt: now,
              expiresAt,
              gracePeriodEnds: new Date(expiresAt.getTime() + 7 * 24 * 60 * 60 * 1000),
            },
          });
        }
      }
    }

    // Audit log
    await tx.auditLog.create({
      data: {
        userId: payment.workspace?.ownerId || '',
        action: isRenewal ? 'SUBSCRIPTION_RENEWED' : isUpgrade ? 'STUDENT_LIMIT_UPGRADED' : 'WORKSPACE_ACTIVATED',
        entityType: 'Payment',
        entityId: payment.id,
        newValue: { status: 'SUCCESS', amount, reference },
        workspaceId,
      },
    });
  });
}

async function handleChargeFailed(data: any) {
  const { reference, metadata } = data;

  const payment = await prisma.payment.findUnique({
    where: { paystackReference: reference },
  });

  if (payment) {
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'FAILED',
        paystackResponse: data,
      },
    });

    // Notify user
    const paymentWorkspace = payment.workspaceId ? await prisma.workspace.findUnique({ where: { id: payment.workspaceId }, select: { ownerId: true } }) : null;
    if (paymentWorkspace) {
      await prisma.notification.create({
        data: {
          userId: paymentWorkspace.ownerId,
          type: 'PAYMENT_SUCCESS', // Using existing type, could add FAILED type
          title: 'Payment Failed',
          message: `Your payment for ${payment.description || 'workspace'} failed. Please try again.`,
          channels: ['IN_APP', 'EMAIL'],
          workspaceId: payment.workspaceId,
        },
      });
    }
  }
}

async function handleTransferSuccess(data: any) {
  // Handle payout/transfer success if needed
  console.log('Transfer success:', data.reference);
}

async function handleTransferFailed(data: any) {
  // Handle payout/transfer failure if needed
  console.log('Transfer failed:', data.reference);
}