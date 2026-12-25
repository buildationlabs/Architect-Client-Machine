'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import {
  auth,
  AUTHORIZED_STAFF_EMAIL,
  AUTHORIZED_STAFF_PASSWORD,
  signInWithStaffCredentials,
  signOutFirebaseUser,
} from '../../lib/firebase';
import {
  ADMIN_SESSION_STORAGE_KEY,
  ADMIN_AUTH_CHANGE_EVENT,
  evaluateAdminRouteAccess,
  isPublicAdminPathname,
  resolvePostLoginRedirectUrl,
} from './admin-auth-helpers';
import { recordClientSystemAuditEvent } from '../integrations/core/system-audit';
import { isRadarPwaMode } from '../config/console-mode';
import { resolvePracticeProfile } from '../config/practice-profile';
import { withClientParam } from './site-shell';
import { Lock, Mail, Eye, EyeOff, ArrowRight } from 'lucide-react';

export interface AdminAuthContextValue {
  isAuthenticated: boolean;
  signedInEmail: string;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue>({
  isAuthenticated: false,
  signedInEmail: AUTHORIZED_STAFF_EMAIL,
  logout: async () => {},
});

export function useAdminAuth(): AdminAuthContextValue {
  return useContext(AdminAuthContext);
}

export function persistAdminSession(email: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      ADMIN_SESSION_STORAGE_KEY,
      JSON.stringify({
        email: email.trim().toLowerCase(),
        role: 'SUPER ADMIN',
        authenticated: true,
        loggedInAt: new Date().toISOString(),
      })
    );
    window.dispatchEvent(new Event(ADMIN_AUTH_CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export async function signOutAdminSession(): Promise<void> {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
      // Also clear any legacy key if present
      window.localStorage.removeItem('buildation_admin_staff_session_v1');
    } catch {
      // Ignore storage errors
    }
  }
  await signOutFirebaseUser();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(ADMIN_AUTH_CHANGE_EVENT));
  }
}

export interface AdminLoginScreenProps {
  clientId?: 'demo-architect' | 'demo-loft';
  brandLogoText?: string;
  brandName?: string;
  nextPath?: string | null;
  onLoginSuccess?: (email: string) => void;
}

export function AdminLoginScreen({
  clientId = 'demo-architect',
  brandLogoText,
  brandName,
  nextPath = null,
  onLoginSuccess,
}: AdminLoginScreenProps) {
  const router = useRouter();
  const radarPwa = isRadarPwaMode();
  const profile = resolvePracticeProfile(clientId);
  const resolvedLogoText = brandLogoText || profile.shortName;
  const resolvedBrandName = brandName || profile.practiceName;
  const [staffEmail, setStaffEmail] = useState<string>(AUTHORIZED_STAFF_EMAIL);
  const [staffPassword, setStaffPassword] = useState<string>(
    AUTHORIZED_STAFF_PASSWORD
  );
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [forgotPasswordNotice, setForgotPasswordNotice] = useState<
    string | null
  >(null);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setForgotPasswordNotice(null);
    setIsLoggingIn(true);

    try {
      const profile = await signInWithStaffCredentials(
        staffEmail,
        staffPassword,
        clientId
      );
      persistAdminSession(profile.email);
      recordClientSystemAuditEvent({
        category: 'security_auth',
        severity: 'info',
        action: 'STAFF_LOGIN_VERIFIED',
        title: `Staff Login Verified — ${profile.email}`,
        description: `Principal "${profile.email}" signed in to /admin Operations Console.`,
        actor: profile.email,
        targetResource: 'auth:/admin/login',
        outcome: 'SUCCESS',
      });
      onLoginSuccess?.(profile.email);
      const targetUrl = resolvePostLoginRedirectUrl(nextPath, clientId);
      router.replace(targetUrl);
    } catch (err) {
      recordClientSystemAuditEvent({
        category: 'security_auth',
        severity: 'critical',
        action: 'FAILED_LOGIN_ATTEMPT',
        title: `Failed Admin Login Attempt — ${staffEmail || 'Unknown Email'}`,
        description: `Rejected sign-in attempt for "${staffEmail || 'unknown'}" on /admin/login: invalid credentials.`,
        actor: (staffEmail || 'unauthenticated').trim(),
        targetResource: 'auth:/admin/login',
        outcome: 'BLOCKED',
      });
      setLoginError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Please check your email and password.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  }

  return (
    <div
      data-testid="admin-login-screen"
      className="min-h-screen w-full bg-[#F7F6F2] text-[#141413] flex flex-col items-center justify-center px-4 py-10 antialiased selection:bg-[#1E3832]/15"
    >
      {/* ALOS-Inspired Top Practice Emblem & Wordmark */}
      <div className="w-full max-w-[410px] text-center space-y-2.5 mb-6">
        <div className="inline-flex items-center justify-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1E3832] text-white flex items-center justify-center font-serif text-lg font-bold shadow-xs border border-[#E2A03F]/40">
            {resolvedLogoText.charAt(0).toUpperCase()}
          </div>
          <div className="text-left">
            <p className="font-sans text-lg font-extrabold tracking-[0.14em] uppercase text-[#141413] leading-none">
              {resolvedLogoText}
            </p>
            <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#57554F] mt-1">
              {radarPwa ? 'Planning & Procurement Radar' : 'Practice Operations Console'}
            </p>
          </div>
        </div>
        <p className="text-xs text-[#57554F]">
          {resolvedBrandName} · Authorized Practice Portal
        </p>
      </div>

      {/* Focused Executive Card */}
      <div className="w-full max-w-[410px] bg-white rounded-2xl px-6 sm:px-8 py-7 sm:py-8 shadow-[0_12px_32px_rgba(20,20,19,0.06)] border border-[#E5E3DC] space-y-5">
        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="admin-login-email"
              className="block text-xs font-semibold text-[#141413]"
            >
              Email address
            </label>
            <input
              id="admin-login-email"
              data-testid="admin-login-email-input"
              type="email"
              required
              value={staffEmail}
              onChange={(e) => setStaffEmail(e.target.value)}
              placeholder="name@practice.co.uk"
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#E5E3DC] text-sm text-[#141413] placeholder-[#8C887F] focus:outline-none focus:border-[#1E3832] focus:ring-2 focus:ring-[#1E3832]/10 transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="admin-login-password"
                className="block text-xs font-semibold text-[#141413]"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() =>
                  setForgotPasswordNotice(
                    `Use authorized staff email "${AUTHORIZED_STAFF_EMAIL}" and password "${AUTHORIZED_STAFF_PASSWORD}".`
                  )
                }
                className="text-[11px] font-medium text-[#57554F] hover:text-[#1E3832] cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <input
                id="admin-login-password"
                data-testid="admin-login-password-input"
                type={showPassword ? 'text' : 'password'}
                required
                value={staffPassword}
                onChange={(e) => setStaffPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full h-11 pl-3.5 pr-10 rounded-xl bg-white border border-[#E5E3DC] text-sm text-[#141413] placeholder-[#8C887F] focus:outline-none focus:border-[#1E3832] focus:ring-2 focus:ring-[#1E3832]/10 transition-all"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C887F] hover:text-[#141413] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {forgotPasswordNotice && (
            <div className="p-3 rounded-xl bg-[#FAF9F5] border border-[#E5E3DC] text-[11px] text-[#57554F]">
              {forgotPasswordNotice}
            </div>
          )}

          {loginError && (
            <div
              data-testid="admin-login-error"
              className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800"
            >
              {loginError}
            </div>
          )}

          <button
            type="submit"
            data-testid="admin-login-submit-btn"
            disabled={isLoggingIn}
            className="w-full h-11 px-5 rounded-xl bg-[#1E3832] hover:bg-[#152A25] text-white font-bold text-xs tracking-wide inline-flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer disabled:opacity-60"
          >
            <span>{isLoggingIn ? 'Signing In...' : 'Sign In'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        <p className="pt-2 border-t border-[#E5E3DC]/70 text-center text-[11px] text-[#8C887F]">
          Authorized Practice Staff Only · Private Console
        </p>
      </div>

      {/* Minimal Quiet Footer */}
      <div className="w-full max-w-[410px] text-center space-y-1.5 mt-6">
        {!radarPwa && (
          <Link
            href={withClientParam('/', clientId)}
            prefetch={false}
            className="text-xs font-medium text-[#57554F] hover:text-[#141413] transition-colors inline-flex items-center gap-1"
          >
            <span>← Return to {resolvedLogoText} Public Website</span>
          </Link>
        )}
        <p className="text-[11px] text-[#8C887F]">
          © 2026 {resolvedBrandName} · All Rights Reserved
        </p>
      </div>
    </div>
  );
}

/**
 * Route-level authentication guard for `/admin` and all `/admin/*` sub-routes.
 * Redirects unauthenticated visitors to `/admin/login` and provides a `logout()`
 * action that signs out of Firebase and redirects to `/admin/login`.
 */
export function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/admin';
  const router = useRouter();
  const searchParams = useSearchParams();

  const clientParam =
    searchParams?.get('client') === 'demo-loft'
      ? 'demo-loft'
      : 'demo-architect';
  const guardProfile = resolvePracticeProfile(clientParam);
  const autostartParam = searchParams?.get('autostart') === '1';
  const nextParam = searchParams?.get('next');

  const [authChecked, setAuthChecked] = useState<boolean>(autostartParam);
  const [isAuthenticated, setIsAuthenticated] =
    useState<boolean>(autostartParam);
  const [signedInEmail, setSignedInEmail] = useState<string>(
    AUTHORIZED_STAFF_EMAIL
  );

  const checkAccess = useCallback(
    (firebaseEmail?: string | null) => {
      const storedRaw =
        typeof window !== 'undefined'
          ? window.localStorage.getItem(ADMIN_SESSION_STORAGE_KEY)
          : null;
      const decision = evaluateAdminRouteAccess({
        pathname,
        firebaseUserEmail:
          firebaseEmail !== undefined ? firebaseEmail : auth.currentUser?.email,
        storedSessionJson: storedRaw,
        autostart: autostartParam,
        clientId: clientParam,
      });

      if (decision.email) {
        setSignedInEmail(decision.email);
      }

      if (isPublicAdminPathname(pathname)) {
        // On /admin/login, check if user is already signed in
        const alreadyLoggedIn = Boolean(decision.email);
        setIsAuthenticated(alreadyLoggedIn);
        setAuthChecked(true);
        return;
      }

      if (decision.allowed) {
        setIsAuthenticated(true);
        setAuthChecked(true);
      } else {
        setIsAuthenticated(false);
        setAuthChecked(true);
        if (decision.redirectTo) {
          router.replace(decision.redirectTo);
        }
      }
    },
    [pathname, autostartParam, clientParam, router]
  );

  useEffect(() => {
    const unsubscribeFirebase = onAuthStateChanged(auth, (user) => {
      checkAccess(user?.email ?? null);
    });

    const handleStorageOrCustomEvent = () => {
      checkAccess();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', handleStorageOrCustomEvent);
      window.addEventListener(
        ADMIN_AUTH_CHANGE_EVENT,
        handleStorageOrCustomEvent
      );
    }

    return () => {
      unsubscribeFirebase();
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', handleStorageOrCustomEvent);
        window.removeEventListener(
          ADMIN_AUTH_CHANGE_EVENT,
          handleStorageOrCustomEvent
        );
      }
    };
  }, [checkAccess]);

  const logout = useCallback(async () => {
    await signOutAdminSession();
    setIsAuthenticated(false);
    const loginUrl =
      clientParam === 'demo-loft'
        ? '/admin/login?client=demo-loft'
        : '/admin/login';
    router.replace(loginUrl);
  }, [clientParam, router]);

  // If on the public `/admin/login` route, render children directly
  if (isPublicAdminPathname(pathname)) {
    return (
      <AdminAuthContext.Provider
        value={{ isAuthenticated, signedInEmail, logout }}
      >
        {children}
      </AdminAuthContext.Provider>
    );
  }

  // While checking or redirecting unauthenticated users to `/admin/login`,
  // render the login gate immediately so protected admin content is never exposed.
  if (!authChecked || !isAuthenticated) {
    return (
      <AdminAuthContext.Provider
        value={{ isAuthenticated: false, signedInEmail, logout }}
      >
        <AdminLoginScreen
          clientId={clientParam}
          brandLogoText={guardProfile.shortName}
          brandName={guardProfile.practiceName}
          nextPath={nextParam || pathname}
          onLoginSuccess={(email) => {
            setSignedInEmail(email);
            setIsAuthenticated(true);
          }}
        />
      </AdminAuthContext.Provider>
    );
  }

  return (
    <AdminAuthContext.Provider
      value={{ isAuthenticated: true, signedInEmail, logout }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}
