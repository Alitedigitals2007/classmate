import { getToken } from 'next-auth/jwt';
import { NextRequest, NextResponse } from 'next/server';

const publicRoutes = [
  '/',
  '/auth/login',
  '/auth/register',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/verify-email',
  '/auth/payment',
  '/api/auth/',
  '/api/webhooks/',
  '/api/health',
];

const publicApiRoutes = [
  '/api/auth/',
  '/api/webhooks/',
  '/api/health',
];

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  const isPublic = publicRoutes.some(route => path.startsWith(route));

  if (isPublic) {
    return NextResponse.next();
  }

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  // Redirect to login if not authenticated
  if (!token) {
    if (path.startsWith('/api/')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.redirect(new URL('/auth/login?callbackUrl=' + path, req.url));
  }

  // Super Admin routes
  if (path.startsWith('/superadmin')) {
    if (token.role !== 'SUPER_ADMIN') {
      return NextResponse.redirect(new URL('/auth/login?error=Unauthorized', req.url));
    }
  }

  // API routes protection
  if (path.startsWith('/api/')) {
    const isPublicApi = publicApiRoutes.some(route => path.startsWith(route));

    if (!isPublicApi && !token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (path.startsWith('/api/superadmin') && token.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (path.startsWith('/api/billing') && !['CLASS_REP', 'ASSISTANT_CLASS_REP', 'SUPER_ADMIN'].includes((token as any).role || '')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/superadmin/:path*',
    '/api/:path*',
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
};