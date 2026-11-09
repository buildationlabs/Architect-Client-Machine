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
  signInWithGooglePopup,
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
  brandLogoText = 'Alder & Vance',
  brandName = 'Alder & Vance Architects',
  nextPath = null,
  onLoginSuccess,
}: AdminLoginScreenProps) {
  const router = useRouter();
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

  async function handleGoogleLogin() {
    setLoginError(null);
    setIsLoggingIn(true);
    try {
      const profile = await signInWithGooglePopup(clientId);
      if (profile) {
        persistAdminSession(profile.email);
        onLoginSuccess?.(profile.email);
        const targetUrl = resolvePostLoginRedirectUrl(nextPath, clientId);
        router.replace(targetUrl);
      }
    } catch {
      setLoginError(
        'Google Sign-In popup was closed or blocked. Please use your Staff Email and Password above.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  }

  return (
    <div
      data-testid="admin-login-screen"
      className="min-h-screen w-full bg-[#F3EFE6] text-[#141413] flex flex-col items-center justify-between px-4 py-10 relative overflow-hidden select-none"
    >
      {/* Subtle Architectural Ring & Dot-Matrix Background Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 left-6 sm:left-12 w-56 h-56 rounded-full border-[14px] border-[#0D3B26]/12"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-20 left-2 sm:left-6 w-32 h-32 rounded-full border-[10px] border-[#0D3B26]/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 right-6 sm:right-14 w-60 h-60 rounded-full border-[14px] border-[#0D3B26]/12"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-6 right-28 sm:right-36 w-32 h-32 rounded-full border-[10px] border-[#0D3B26]/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-8 right-10 w-24 h-24 opacity-25"
        style={{
          backgroundImage:
            'radial-gradient(#0D3B26 1.25px, transparent 1.25px)',
          backgroundSize: '10px 10px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-8 left-10 w-24 h-24 opacity-25"
        style={{
          backgroundImage:
            'radial-gradient(#0D3B26 1.25px, transparent 1.25px)',
          backgroundSize: '10px 10px',
        }}
      />

      {/* Top Brand Crest */}
      <div className="relative z-10 text-center space-y-1.5 pt-2">
        <p className="font-serif italic text-4xl sm:text-5xl font-semibold text-[#0B3B24] tracking-tight">
          {brandLogoText}
        </p>
        <p className="font-sans text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#0B3B24]">
          {brandName} • Operations &amp; Lead Machine
        </p>
      </div>

      {/* Center White Login Card */}
      <div className="relative z-10 w-full max-w-[430px] my-6 bg-white rounded-[32px] px-7 sm:px-10 py-9 sm:py-11 shadow-[0_24px_60px_-15px_rgba(11,36,24,0.08)] border border-black/[0.04] space-y-6">
        <div className="flex flex-col items-center text-center space-y-2.5">
          <div className="w-12 h-12 rounded-2xl bg-[#F7F4EC] border border-[#E6E0D0] flex items-center justify-center text-[#C89D28]">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-[#0B2418] text-center">
            Welcome Back
          </h1>
          <p className="text-xs text-[#6E6A63] text-center">
            Sign in to {brandLogoText} Operations Console
          </p>
        </div>

        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="admin-login-email"
              className="block text-[10px] font-bold uppercase tracking-wider text-[#57554F]"
            >
              Staff Email
            </label>
            <div className="flex items-center gap-3 rounded-full bg-[#EBF1FA] border border-[#D5E1F2] px-4 py-3 focus-within:border-[#0B3B24] transition-colors">
              <Mail className="w-4 h-4 text-[#7A8594] shrink-0" />
              <input
                id="admin-login-email"
                data-testid="admin-login-email-input"
                type="email"
                required
                value={staffEmail}
                onChange={(e) => setStaffEmail(e.target.value)}
                placeholder="buildationlabs@gmail.com"
                className="w-full bg-transparent text-xs sm:text-sm text-[#141413] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-login-password"
              className="block text-[10px] font-bold uppercase tracking-wider text-[#57554F]"
            >
              Password
            </label>
            <div className="flex items-center gap-3 rounded-full bg-[#EBF1FA] border border-[#D5E1F2] px-4 py-3 focus-within:border-[#0B3B24] transition-colors">
              <Lock className="w-4 h-4 text-[#7A8594] shrink-0" />
              <input
                id="admin-login-password"
                data-testid="admin-login-password-input"
                type={showPassword ? 'text' : 'password'}
                required
                value={staffPassword}
                onChange={(e) => setStaffPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-transparent text-xs sm:text-sm text-[#141413] focus:outline-none"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="text-[#7A8594] hover:text-[#141413] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setForgotPasswordNotice(
                  `Use authorized Super Admin email "${AUTHORIZED_STAFF_EMAIL}" and password "${AUTHORIZED_STAFF_PASSWORD}".`
                )
              }
              className="text-[11px] text-[#6E6A63] hover:text-[#141413] cursor-pointer"
            >
              Forgot password?
            </button>
          </div>

          {forgotPasswordNotice && (
            <div className="p-3 rounded-2xl bg-[#FAF8F2] border border-[#E6E0D0] text-[11px] text-[#57554F]">
              {forgotPasswordNotice}
            </div>
          )}

          {loginError && (
            <div
              data-testid="admin-login-error"
              className="p-3 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800"
            >
              {loginError}
            </div>
          )}

          <button
            type="submit"
            data-testid="admin-login-submit-btn"
            disabled={isLoggingIn}
            className="w-full py-3.5 px-6 rounded-full bg-[#CEA434] hover:bg-[#BE9428] text-[#141413] font-bold text-xs uppercase tracking-widest inline-flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-60"
          >
            <span>{isLoggingIn ? 'Signing In...' : 'Login'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => void handleGoogleLogin()}
            disabled={isLoggingIn}
            className="w-full py-2.5 px-4 rounded-full border border-[#E2DDD3] bg-[#FAF9F5] hover:bg-[#F2EFE9] text-[#57554F] text-[11px] font-medium transition-colors cursor-pointer"
          >
            Or sign in with Google (Firebase Auth)
          </button>
        </form>

        <div className="pt-4 border-t border-black/[0.06] text-center">
          <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#8C887F]">
            Authorized Personnel Only • Audit Logged
          </p>
        </div>
      </div>

      {/* Bottom Public Site Return Link */}
      <div className="relative z-10 text-center space-y-1.5">
        <Link
          href={withClientParam('/', clientId)}
          prefetch={false}
          className="text-xs font-medium text-[#57554F] hover:text-[#141413] transition-colors inline-flex items-center gap-1"
        >
          <span>← Return to {brandLogoText} Public Website</span>
        </Link>
        <p className="text-[11px] text-[#8C887F]">
          Copyright © 2026 {brandName} • All Rights Reserved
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
          brandLogoText={
            clientParam === 'demo-loft'
              ? 'Apex Loft Specialists'
              : 'Alder & Vance'
          }
          brandName={
            clientParam === 'demo-loft'
              ? 'Apex Loft Specialists Ltd'
              : 'Alder & Vance Architects'
          }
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
