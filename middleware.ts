import { NextResponse, type NextRequest } from 'next/server';
import {
  isAllowedInRadarPwaMode,
  isRadarPwaMode,
} from './packages/config/console-mode';

const STATIC_EXT_RE = /\.(?:png|jpg|jpeg|svg|webp|ico|css|js|woff2?|map|txt|xml|json)$/i;

export function middleware(request: NextRequest) {
  if (!isRadarPwaMode()) {
    return NextResponse.next();
  }

  const { pathname, search } = request.nextUrl;

  // Always allow API endpoints, Next internals, PWA manifest/service worker, and static assets
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/icons/') ||
    pathname === '/manifest.webmanifest' ||
    pathname === '/sw.js' ||
    pathname === '/icon.svg' ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname === '/favicon.ico' ||
    STATIC_EXT_RE.test(pathname)
  ) {
    return NextResponse.next();
  }

  if (isAllowedInRadarPwaMode(pathname)) {
    return NextResponse.next();
  }

  // Redirect '/' and non-radar public/admin routes cleanly to '/admin/opportunities'
  // (AdminAuthGuard will intercept unauthenticated visitors to '/admin/login?next=/admin/opportunities')
  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = '/admin/opportunities';
  redirectUrl.search = search;
  return NextResponse.redirect(redirectUrl);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|icons/|manifest\\.webmanifest|sw\\.js|offline\\.html|icon\\.svg|favicon\\.ico).*)',
  ],
};
