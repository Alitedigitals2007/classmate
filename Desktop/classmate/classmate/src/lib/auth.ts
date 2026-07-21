import NextAuth, { NextAuthConfig } from 'next-auth';
import type { UserRole } from '@prisma/client';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import { PrismaAdapter } from '@auth/prisma-adapter';
import bcrypt from 'bcryptjs';
import prisma from './prisma';
import { UserStatus } from '@prisma/client';

export const authOptions: NextAuthConfig = {
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const creds = credentials as { email?: string; password?: string } | undefined;
        if (!creds?.email || !creds?.password) {
          throw new Error('Email and password are required');
        }

        const user = await prisma.user.findUnique({
          where: { email: creds.email },
          include: { ownedWorkspace: true },
        });

        if (!user || !user.passwordHash) {
          throw new Error('Invalid credentials');
        }

        if (user.status === UserStatus.SUSPENDED) {
          throw new Error('Account suspended. Contact support.');
        }

        if (user.status === UserStatus.PENDING_VERIFICATION) {
          throw new Error('Please verify your email first');
        }

        const isValid = await bcrypt.compare(creds.password, user.passwordHash);

        if (!isValid) {
          throw new Error('Invalid credentials');
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          image: user.image,
          workspaceId: user.workspaceId,
        };
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id!;
        token.role = (user as any).role;
        token.workspaceId = (user as any).workspaceId;
      }
      if (trigger === 'update' && session) {
        token.name = session.name;
        token.image = session.image;
        if ((session as any).workspaceId) {
          token.workspaceId = (session as any).workspaceId;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
        (session.user as any).workspaceId = token.workspaceId;
      }
      return session;
    },
    async signIn({ user, account }) {
      if (account?.provider === 'google') {
        const existingUser = await prisma.user.findUnique({
          where: { email: user.email! },
        });

        if (existingUser && existingUser.status === UserStatus.SUSPENDED) {
          return false;
        }
      }
      return true;
    },
  },
  pages: {
    signIn: '/auth/login',
    error: '/auth/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60,
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export const { handlers, auth } = NextAuth(authOptions);

export type { UserStatus };