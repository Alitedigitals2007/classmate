import { Prisma } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyPaystackTransaction } from '@/lib/paystack';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const reference = searchParams.get('reference');

  if (!reference) {
    return NextResponse.redirect(new URL('/auth/register?error=no_reference', request.url));
  }

  try {
    const verifyData = await verifyPaystackTransaction(reference);
    if (!verifyData.status || !verifyData.data) {
      await prisma.payment.update({
        where: { paystackReference: reference },
        data: { status: 'FAILED' },
      });
      return NextResponse.redirect(new URL('/auth/register?error=verification_failed', request.url));
    }

    if (verifyData.data.status === 'success') {
      const payment = await prisma.payment.findUnique({
        where: { paystackReference: reference },
        include: { workspace: { include: { subscription: true } } },
      });

      if (!payment) {
        console.warn(`Payment not found for reference: ${reference}`);
        return NextResponse.redirect(new URL('/auth/register?error=payment_not_found', request.url));
      }

      if (payment.status === 'SUCCESS') {
        return NextResponse.redirect(new URL('/dashboard?payment=success', request.url));
      }

      if (payment.workspace) {
        await prisma.$transaction(async (tx) => {
          // Update payment
          await tx.payment.update({
            where: { id: payment.id },
            data: {
              status: 'SUCCESS',
              paystackResponse: verifyData.data as Prisma.InputJsonValue,
              paidAt: new Date(),
              invoiceNumber: `INV-${reference}`,
              receiptNumber: `RCT-${reference}`,
            },
          });

          // Activate workspace
          await tx.workspace.update({
            where: { id: payment.workspaceId },
            data: { status: 'ACTIVE' },
          });

          // Activate subscription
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
                gracePeriodEnds: new Date(expiresAt.getTime() + 7 * 24 * 60 * 60 * 1000), // 7 days grace
              },
            });
          }

          // Create audit log
          await tx.auditLog.create({
            data: {
              userId: payment.workspace.ownerId,
              action: 'WORKSPACE_ACTIVATED',
              entityType: 'Workspace',
              entityId: payment.workspaceId,
              newValue: { status: 'ACTIVE', activatedAt: new Date() },
              workspaceId: payment.workspaceId,
            },
          });

        });
      }

      return NextResponse.redirect(new URL('/dashboard?payment=success', request.url));
    }

    // Payment failed or abandoned
    await prisma.payment.update({
      where: { paystackReference: reference },
      data: { status: 'FAILED' },
    });
    return NextResponse.redirect(new URL('/auth/register?error=payment_failed', request.url));
  } catch (error) {
    console.error('Payment verification error:', error);
    return NextResponse.redirect(new URL('/auth/register?error=verification_failed', request.url));
  }
}