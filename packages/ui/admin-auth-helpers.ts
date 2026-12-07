import { AUTHORIZED_STAFF_EMAIL } from '../../lib/firebase';
import {
  isAllowedInRadarPwaMode,
  isRadarPwaMode,
} from '../config/console-mode';

export const ADMIN_SESSION_STORAGE_KEY = 'architect_admin_session_v1';
export const ADMIN_AUTH_CHANGE_EVENT = 'architect-admin-auth-change';

export interface StoredAdminSession {
  email: string;
  role: string;
  authenticated: boolean;
  loggedInAt: string;
}

/**
 * Returns true if the given pathname is the public admin login route.
 */
export function isPublicAdminPathname(pathname: string): boolean {
  const normalized = (pathname || '').trim().replace(/\/+$/, '');
  return normalized === '/admin/login';
}

/**
 * Safely parses and validates the stored admin session JSON from localStorage.
 */
export function parseStoredAdminSession(
  rawJson: string | null | undefined
): StoredAdminSession | null {
  if (!rawJson) return null;
  try {
    const parsed = JSON.parse(rawJson) as Partial<StoredAdminSession>;
    if (
      parsed &&
      parsed.authenticated === true &&
      typeof parsed.email === 'string' &&
      parsed.email.trim().length > 0
    ) {
      return {
        email: parsed.email.trim().toLowerCase(),
        role: parsed.role || 'SUPER ADMIN',
        authenticated: true,
        loggedInAt: parsed.loggedInAt || new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Builds the redirect URL to `/admin/login` when an unauthenticated user
 * attempts to access a protected `/admin` route.
 */
export function buildAdminLoginRedirectUrl(
  currentPathname: string,
  clientId?: string | null
): string {
  const params = new URLSearchParams();
  if (clientId && clientId === 'demo-loft') {
    params.set('client', clientId);
  }
  const normalizedPath = (currentPathname || '/admin').trim();
  if (
    normalizedPath.startsWith('/admin') &&
    !isPublicAdminPathname(normalizedPath) &&
    normalizedPath !== '/admin'
  ) {
    params.set('next', normalizedPath);
  }
  const qs = params.toString();
  return qs ? `/admin/login?${qs}` : '/admin/login';
}

/**
 * Resolves a safe post-login redirect destination inside `/admin`, preventing open redirects.
 */
export function resolvePostLoginRedirectUrl(
  nextParam?: string | null,
  clientId?: string | null,
  consoleModeOverride?: string | null
): string {
  const radarPwa = isRadarPwaMode(consoleModeOverride);
  const candidate = (nextParam || '').trim();
  const candidatePathOnly = candidate.split('?')[0] || '';
  let targetPath = radarPwa ? '/admin/opportunities' : '/admin';

  if (
    candidate.startsWith('/admin') &&
    !candidate.startsWith('//') &&
    !isPublicAdminPathname(candidate) &&
    (!radarPwa || isAllowedInRadarPwaMode(candidatePathOnly))
  ) {
    targetPath = candidate;
  }

  if (clientId && clientId === 'demo-loft' && !targetPath.includes('client=')) {
    const separator = targetPath.includes('?') ? '&' : '?';
    return `${targetPath}${separator}client=${encodeURIComponent(clientId)}`;
  }

  return targetPath;
}

/**
 * Pure decision function for the `/admin` authentication guard.
 */
export function evaluateAdminRouteAccess(input: {
  pathname: string;
  firebaseUserEmail?: string | null;
  storedSessionJson?: string | null;
  autostart?: boolean;
  clientId?: string | null;
}): {
  allowed: boolean;
  email: string | null;
  redirectTo: string | null;
} {
  if (isPublicAdminPathname(input.pathname)) {
    const stored = parseStoredAdminSession(input.storedSessionJson);
    const activeEmail =
      input.firebaseUserEmail?.trim().toLowerCase() ||
      stored?.email ||
      null;
    return {
      allowed: true,
      email: activeEmail,
      redirectTo: null,
    };
  }

  if (input.autostart) {
    return {
      allowed: true,
      email: AUTHORIZED_STAFF_EMAIL,
      redirectTo: null,
    };
  }

  if (input.firebaseUserEmail && input.firebaseUserEmail.trim().length > 0) {
    return {
      allowed: true,
      email: input.firebaseUserEmail.trim().toLowerCase(),
      redirectTo: null,
    };
  }

  const stored = parseStoredAdminSession(input.storedSessionJson);
  if (stored && stored.authenticated) {
    return {
      allowed: true,
      email: stored.email,
      redirectTo: null,
    };
  }

  return {
    allowed: false,
    email: null,
    redirectTo: buildAdminLoginRedirectUrl(input.pathname, input.clientId),
  };
}
