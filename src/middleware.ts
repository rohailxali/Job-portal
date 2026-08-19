import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes that require authentication
const PROTECTED_ROUTES = {
  candidate: ['/candidate'],
  employer: ['/employer'],
  admin: ['/admin'],
};

// Public routes that authenticated users shouldn't access
const AUTH_ROUTES = ['/login', '/register'];

export default auth((req: NextRequest & { auth: { user?: { role?: string } } | null }) => {
  const { nextUrl, auth: session } = req as NextRequest & {
    auth: { user?: { role?: string } } | null;
  };
  const isLoggedIn = !!session;
  const userRole = session?.user?.role;
  const path = nextUrl.pathname;

  // Redirect authenticated users away from auth pages
  if (isLoggedIn && AUTH_ROUTES.some((route) => path.startsWith(route))) {
    const redirectUrl = getDashboardUrl(userRole);
    return NextResponse.redirect(new URL(redirectUrl, nextUrl));
  }

  // Protect candidate routes
  if (path.startsWith('/candidate')) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL(`/login?callbackUrl=${path}`, nextUrl));
    }
    if (userRole !== 'CANDIDATE') {
      return NextResponse.redirect(new URL('/unauthorized', nextUrl));
    }
  }

  // Protect employer routes
  if (path.startsWith('/employer')) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL(`/login?callbackUrl=${path}`, nextUrl));
    }
    if (userRole !== 'EMPLOYER') {
      return NextResponse.redirect(new URL('/unauthorized', nextUrl));
    }
  }

  // Protect admin routes
  if (path.startsWith('/admin')) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL(`/login?callbackUrl=${path}`, nextUrl));
    }
    if (userRole !== 'ADMIN') {
      return NextResponse.redirect(new URL('/unauthorized', nextUrl));
    }
  }

  return NextResponse.next();
});

function getDashboardUrl(role?: string): string {
  switch (role) {
    case 'CANDIDATE':
      return '/candidate/dashboard';
    case 'EMPLOYER':
      return '/employer/dashboard';
    case 'ADMIN':
      return '/admin';
    default:
      return '/';
  }
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|images|icons).*)',
  ],
};
