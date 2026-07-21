import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { z } from 'zod';

const schema = z.object({ email: z.string().email() });

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid email' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });

    if (user) {
      const token = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
      const expires = new Date(Date.now() + 60 * 60 * 1000);

      await prisma.verificationToken.upsert({
        where: { token },
        update: { identifier: user.email, expires },
        create: { identifier: user.email, token, expires },
      });

      const sendEmail = process.env.NODE_ENV !== 'production' || process.env.SMTP_HOST;
      if (sendEmail) {
        try {
          const nodemailer = await import('nodemailer');
          const host = process.env.SMTP_HOST;
          const port = Number(process.env.SMTP_PORT || 587);
          const user_email = process.env.SMTP_USER;
          const pass = process.env.SMTP_PASS;
          const from = process.env.SMTP_FROM || 'no-reply@classmate.app';

          if (host && user_email && pass) {
            const transporter = nodemailer.createTransport({
              host,
              port,
              secure: port === 465,
              auth: { user: user_email, pass },
            });

            const resetUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/auth/reset-password?token=${token}`;
            await transporter.sendMail({
              from,
              to: user.email,
              subject: 'Reset your Classmate password',
              text: `Reset your password by visiting: ${resetUrl}`,
              html: `<p>Hi ${user.name || ''},</p><p>You requested a password reset. Click the link below to set a new password:</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>This link expires in 60 minutes.</p>`,
            });
          }
        } catch (emailError) {
          console.warn('Password reset email delivery failed (will continue):', emailError);
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json({ error: 'Failed to process request' }, { status: 500 });
  }
}
