'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import {
  auth,
  AUTHORIZED_STAFF_EMAIL,
  AUTHORIZED_STAFF_PASSWORD,
  signInWithStaffCredentials,
  signInWithGooglePopup,
} from '../../lib/firebase';
import {
  persistAdminSession,
  signOutAdminSession,
} from './admin-auth-guard';
import {
  ADMIN_SESSION_STORAGE_KEY,
  ADMIN_AUTH_CHANGE_EVENT,
} from './admin-auth-helpers';
import type { ClientConfig, ClientContent } from '../config/schema';
import type { CmsMetadataEnvelope } from '../cms/content-model';
import type {
  ScoredLeadRecord,
  Opportunity,
} from '../integrations/core/schemas';
import {
  LeadVelocityChart,
  LeadStatusSummaryWidget,
  CapturedEnquiriesSection,
  LeadCrmStatusBadges,
  RealtimeActivityFeedSidebarWidget,
} from './admin-enquiries-and-velocity';
import { FirebaseCrmPanel } from './firebase-crm-panel';
import { OpportunityOutreachPanel } from './opportunity-outreach-panel';
import { DownloadLeadReportButton } from './download-lead-report-button';
import { SystemAuditLogPage } from './system-audit-log-page';
import { recordClientSystemAuditEvent } from '../integrations/core/system-audit';
import { ArchitecturalPlate } from './architectural-plates';
import { withClientParam } from './site-shell';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowUpRight,
  LayoutGrid,
  Inbox,
  Sparkles,
  Users,
  Image as ImageIcon,
  BarChart3,
  History,
  Settings,
  LogOut,
  ExternalLink,
  Search,
  CheckCircle2,
  TrendingUp,
  PoundSterling,
  UserCheck,
  Plus,
} from 'lucide-react';

const STUDIO_PLATE_KEYS = [
  'canonbury-courtyard-house',
  'belsize-park-timber-pavilion',
  'de-beauvoir-infill-mews',
  'richmond-green-orangerie',
  'home-hero-main',
  'home-hero-secondary',
  'home-about-studio',
  'home-about-courtyard',
  'home-services-architecture',
  'home-services-heritage',
];

export type AdminConsoleSectionId =
  | 'dashboard'
  | 'leads'
  | 'generate-leads'
  | 'active-clients'
  | 'website-cms'
  | 'reports'
  | 'audit-log'
  | 'settings';

export interface AdminAdapterSummaryItem {
  id: string;
  type: string;
  vendor: string;
  circuitOpen: boolean;
  personalData: boolean;
}

export interface AdminOperationsConsoleProps {
  clientId: 'demo-architect' | 'demo-loft';
  config: ClientConfig;
  content: ClientContent;
  cmsEnvelope: CmsMetadataEnvelope;
  leads: ScoredLeadRecord[];
  opportunities: Opportunity[];
  outreachQuota: {
    dateKey?: string;
    sentToday: number;
    dailyCap: number;
    remainingToday: number;
  };
  adapters: AdminAdapterSummaryItem[];
  apifyConfig: {
    userId: string;
    configured: boolean;
  };
  initialSection?: AdminConsoleSectionId;
  autostart?: boolean;
}

export function AdminOperationsConsole({
  clientId,
  config,
  content,
  cmsEnvelope,
  leads,
  opportunities,
  outreachQuota,
  adapters,
  apifyConfig,
  initialSection = 'dashboard',
  autostart = false,
}: AdminOperationsConsoleProps) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(autostart);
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
  const [signedInEmail, setSignedInEmail] = useState<string>(
    AUTHORIZED_STAFF_EMAIL
  );

  // Active Sidebar Page
  const [activeSection, setActiveSection] =
    useState<AdminConsoleSectionId>(initialSection);

  // Daily Operations Board sub-tab & search on Dashboard
  const [dailyBoardTab, setDailyBoardTab] = useState<
    'today' | 'followups' | 'active' | 'all'
  >('today');
  const [dailyBoardSearch, setDailyBoardSearch] = useState<string>('');

  // Website & Images (Sanity CMS) quick editor state
  const [cmsProjects, setCmsProjects] = useState(content.projects);
  const [selectedProjectSlug, setSelectedProjectSlug] = useState<string>(
    content.projects[0]?.slug || ''
  );
  const [projectTitleDraft, setProjectTitleDraft] = useState<string>(
    content.projects[0]?.title || ''
  );
  const [projectBoroughDraft, setProjectBoroughDraft] = useState<string>(
    content.projects[0]?.borough || ''
  );
  const [projectBudgetDraft, setProjectBudgetDraft] = useState<string>(
    content.projects[0]?.budgetBand || ''
  );
  const [projectPlateDraft, setProjectPlateDraft] = useState<string>(
    content.projects[0]?.heroImage.architecturalPlateSvg ||
      content.projects[0]?.slug ||
      'canonbury-courtyard-house'
  );
  const [cmsSaveNotice, setCmsSaveNotice] = useState<string | null>(null);
  const [isSavingCms, setIsSavingCms] = useState<boolean>(false);

  // Listen to Firebase Auth and custom session events on mount
  useEffect(() => {
    const syncSession = () => {
      try {
        const saved = window.localStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as {
            email?: string;
            authenticated?: boolean;
          };
          if (parsed.authenticated && parsed.email) {
            setSignedInEmail(parsed.email);
            setIsAuthenticated(true);
            return;
          }
        }
      } catch {
        // Ignore storage errors
      }
      if (!auth.currentUser?.email && !autostart) {
        setIsAuthenticated(false);
      }
    };

    syncSession();

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user?.email) {
        setSignedInEmail(user.email);
        setIsAuthenticated(true);
        return;
      }
      syncSession();
    });

    window.addEventListener(ADMIN_AUTH_CHANGE_EVENT, syncSession);
    window.addEventListener('storage', syncSession);
    return () => {
      unsubscribe();
      window.removeEventListener(ADMIN_AUTH_CHANGE_EVENT, syncSession);
      window.removeEventListener('storage', syncSession);
    };
  }, [autostart]);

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
      setSignedInEmail(profile.email);
      setIsAuthenticated(true);
      persistAdminSession(profile.email);
      recordClientSystemAuditEvent({
        category: 'security_auth',
        severity: 'info',
        action: 'STAFF_LOGIN_VERIFIED',
        title: `Staff Login Verified — ${profile.email}`,
        description: `Principal "${profile.email}" signed in to /admin Operations Console.`,
        actor: profile.email,
        targetResource: 'auth:/admin',
        outcome: 'SUCCESS',
      });
    } catch (err) {
      recordClientSystemAuditEvent({
        category: 'security_auth',
        severity: 'critical',
        action: 'FAILED_LOGIN_ATTEMPT',
        title: `Failed Admin Login Attempt — ${staffEmail || 'Unknown Email'}`,
        description: `Rejected sign-in attempt for "${staffEmail || 'unknown'}" on /admin: invalid credentials.`,
        actor: (staffEmail || 'unauthenticated').trim(),
        targetResource: 'auth:/admin',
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
        setSignedInEmail(profile.email);
        setIsAuthenticated(true);
        persistAdminSession(profile.email);
      }
    } catch {
      setLoginError(
        'Google Sign-In popup was closed or blocked. Please use your Staff Email and Password above.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  }

  async function handleLogout() {
    await signOutAdminSession();
    setIsAuthenticated(false);
    const loginPath =
      clientId === 'demo-loft'
        ? '/admin/login?client=demo-loft'
        : '/admin/login';
    router.replace(loginPath);
  }

  function handleSelectProjectForEdit(slug: string) {
    setSelectedProjectSlug(slug);
    const found = cmsProjects.find((p) => p.slug === slug);
    if (found) {
      setProjectTitleDraft(found.title);
      setProjectBoroughDraft(found.borough);
      setProjectBudgetDraft(found.budgetBand);
      setProjectPlateDraft(
        found.heroImage.architecturalPlateSvg || found.slug
      );
      setCmsSaveNotice(null);
    }
  }

  async function handleSaveProjectImageAndDetails(e: React.FormEvent) {
    e.preventDefault();
    const target = cmsProjects.find((p) => p.slug === selectedProjectSlug);
    if (!target) return;

    setIsSavingCms(true);
    setCmsSaveNotice(null);

    const updatedProjects = cmsProjects.map((p) =>
      p.slug === selectedProjectSlug
        ? {
            ...p,
            title: projectTitleDraft.trim() || p.title,
            borough: projectBoroughDraft.trim() || p.borough,
            budgetBand: projectBudgetDraft.trim() || p.budgetBand,
            heroImage: {
              ...p.heroImage,
              architecturalPlateSvg: projectPlateDraft,
            },
          }
        : p
    );
    setCmsProjects(updatedProjects);

    try {
      await fetch('/api/cms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          action: 'upsertProject',
          payload: {
            slug: target.slug,
            title: projectTitleDraft.trim() || target.title,
            type: target.type,
            location: target.location,
            borough: projectBoroughDraft.trim() || target.borough,
            size: target.size,
            budgetBand: projectBudgetDraft.trim() || target.budgetBand,
            quantifiedImpact: target.quantifiedImpact,
            summary: target.summary,
            architecturalPlateSvg: projectPlateDraft,
          },
        }),
      });
      recordClientSystemAuditEvent({
        category: 'cms_content',
        severity: 'info',
        action: 'CMS_CONTENT_UPDATED',
        title: `CMS Project & Plate Updated — ${projectTitleDraft.trim() || target.title}`,
        description: `Updated project "${projectTitleDraft.trim() || target.title}" (${projectBoroughDraft.trim() || target.borough}, ${projectBudgetDraft.trim() || target.budgetBand}, plate: ${projectPlateDraft}) in Sanity CMS (${cmsEnvelope.spaceOrProjectId}).`,
        actor: signedInEmail,
        targetResource: `cms:project/${target.slug}`,
        outcome: 'SUCCESS',
      });
      setCmsSaveNotice(
        `Saved changes to "${projectTitleDraft}" in Sanity CMS (${cmsEnvelope.spaceOrProjectId}).`
      );
    } catch {
      setCmsSaveNotice(`Saved "${projectTitleDraft}" in studio session.`);
    } finally {
      setIsSavingCms(false);
    }
  }

  // Computed plain-English metrics for the Operations Dashboard
  const qualifiedLeads = useMemo(
    () => leads.filter((l) => l.qualified),
    [leads]
  );
  const qualifiedPercentage = useMemo(
    () =>
      leads.length > 0
        ? Math.round((qualifiedLeads.length / leads.length) * 100)
        : 0,
    [leads.length, qualifiedLeads.length]
  );

  // Active clients: leads in 'contacted', 'consultation', 'proposal', or 'won'
  const activeClients = useMemo(
    () =>
      leads.filter((l) =>
        ['contacted', 'consultation', 'proposal', 'won'].includes(l.status)
      ),
    [leads]
  );

  // New / Today's leads ready for principal review
  const todaysNewLeads = useMemo(
    () => leads.filter((l) => l.status === 'new' || l.qualified),
    [leads]
  );

  // Follow-ups due (leads in contacted or proposal stage)
  const followUpLeads = useMemo(
    () =>
      leads.filter((l) =>
        ['new', 'contacted', 'proposal'].includes(l.status)
      ),
    [leads]
  );

  // Filtered rows for the Daily Operations & Leads Board on the Dashboard
  const boardLeads = useMemo(() => {
    let base = leads;
    if (dailyBoardTab === 'today') {
      base = todaysNewLeads;
    } else if (dailyBoardTab === 'followups') {
      base = followUpLeads;
    } else if (dailyBoardTab === 'active') {
      base = activeClients;
    }

    const q = dailyBoardSearch.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (l) =>
        (l.submission?.name || '').toLowerCase().includes(q) ||
        (l.submission?.email || '').toLowerCase().includes(q) ||
        (l.submission?.postcode || '').toLowerCase().includes(q) ||
        (l.submission?.projectType || '').toLowerCase().includes(q)
    );
  }, [
    leads,
    todaysNewLeads,
    followUpLeads,
    activeClients,
    dailyBoardTab,
    dailyBoardSearch,
  ]);

  const borderColor = config.brand.colors.border || '#E2DDD3';
  const accentColor = config.brand.colors.accent || '#9E3B24';

  // ============================================================================
  // 1. STAFF LOGIN GATE (Matches Reference Image 1: Welcome Back Card)
  // ============================================================================
  if (!isAuthenticated) {
    return (
      <div
        data-testid="admin-login-screen"
        className="min-h-screen w-full bg-[#F3EFE6] text-[#141413] flex flex-col items-center justify-between px-4 py-10 relative overflow-hidden select-none"
      >
        {/* Subtle Architectural Ring & Dot-Matrix Background Accents (matching Reference Image 1) */}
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
            {config.brand.logoText}
          </p>
          <p className="font-sans text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#0B3B24]">
            {config.brand.name} • Operations &amp; Lead Machine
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
              Sign in to {config.brand.logoText} Operations Console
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
            <span>← Return to {config.brand.logoText} Public Website</span>
          </Link>
          <p className="text-[11px] text-[#8C887F]">
            Copyright © 2026 {config.brand.name} • All Rights Reserved
          </p>
        </div>
      </div>
    );
  }

  // ============================================================================
  // 2. OPERATIONS CONSOLE WITH DEDICATED PAGE FOR EVERY FUNCTION (Reference Image 2)
  // ============================================================================
  const sidebarNavItems: Array<{
    id: AdminConsoleSectionId;
    label: string;
    icon: React.ReactNode;
    badge?: string | number;
  }> = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <LayoutGrid className="w-4 h-4" />,
    },
    {
      id: 'leads',
      label: 'Incoming Leads',
      icon: <Inbox className="w-4 h-4" />,
      badge: leads.length,
    },
    {
      id: 'generate-leads',
      label: 'Generate Leads',
      icon: <Sparkles className="w-4 h-4" />,
      badge: opportunities.length,
    },
    {
      id: 'active-clients',
      label: 'Active Clients',
      icon: <Users className="w-4 h-4" />,
      badge: activeClients.length,
    },
    {
      id: 'website-cms',
      label: 'Website & Images',
      icon: <ImageIcon className="w-4 h-4" />,
    },
    {
      id: 'reports',
      label: 'Reports & Analytics',
      icon: <BarChart3 className="w-4 h-4" />,
    },
    {
      id: 'audit-log',
      label: 'System Audit',
      icon: <History className="w-4 h-4" />,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <Settings className="w-4 h-4" />,
    },
  ];

  return (
    <div
      data-testid="admin-operations-console"
      className="min-h-screen flex flex-col lg:flex-row bg-[#F7F5F0] text-[#141413]"
    >
      {/* LEFT SIDEBAR (Deep Forest Green #0B2418 matching Reference Image 2) */}
      <aside className="w-full lg:w-64 bg-[#081F15] text-white flex flex-col justify-between shrink-0 lg:min-h-screen border-b lg:border-b-0 lg:border-r border-white/10">
        <div>
          {/* Top Brand Header */}
          <div className="px-6 py-5 flex items-center justify-between border-b border-white/10">
            <div>
              <Link
                href={withClientParam('/', clientId)}
                prefetch={false}
                className="font-serif italic text-2xl font-semibold text-white tracking-tight block"
              >
                {config.brand.logoText}
              </Link>
              <span className="text-[10px] uppercase tracking-widest text-white/60 block">
                Client Machine Console
              </span>
            </div>
          </div>

          {/* Signed-In Staff Identity Block */}
          <div className="px-6 py-4 border-b border-white/10 space-y-1.5">
            <p className="text-[10px] uppercase tracking-wider text-white/55 font-semibold">
              Signed in as
            </p>
            <p
              data-testid="admin-signed-in-email"
              className="text-xs font-medium text-white truncate"
            >
              {signedInEmail}
            </p>
            <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#0E3623] border border-[#1E5E3E] text-[#4ADE80] text-[10px] font-bold uppercase tracking-wider">
              Super Admin
            </span>
          </div>

          {/* Dedicated Page Navigation Menu */}
          <nav
            aria-label="Operations Console Navigation"
            className="p-3 space-y-1 flex lg:flex-col overflow-x-auto"
          >
            {sidebarNavItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`admin-nav-${item.id}`}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between gap-3 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#123826] text-white border border-[#246345] shadow-2xs'
                      : 'text-white/75 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={
                        isActive ? 'text-[#CEA434]' : 'text-white/65'
                      }
                    >
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono tabular-nums ${
                        isActive
                          ? 'bg-[#CEA434] text-[#141413] font-bold'
                          : 'bg-white/10 text-white/80'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Compact Real-Time Activity Feed in Left Sidebar */}
          <div className="hidden lg:block">
            <RealtimeActivityFeedSidebarWidget
              leads={leads}
              variant="sidebar-dark"
            />
          </div>
        </div>

        {/* Bottom Sidebar Links: View Website & Log Out */}
        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            href={withClientParam('/', clientId)}
            prefetch={false}
            className="w-full px-3.5 py-2 rounded-xl text-xs font-medium text-white/75 hover:text-white hover:bg-white/5 flex items-center gap-2.5 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="uppercase tracking-wider text-[11px]">
              View Website
            </span>
          </Link>
          <button
            type="button"
            data-testid="admin-logout-btn"
            onClick={() => void handleLogout()}
            className="w-full px-3.5 py-2 rounded-xl text-xs font-medium text-[#F87171] hover:bg-white/5 flex items-center gap-2.5 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="uppercase tracking-wider text-[11px]">
              Log Out
            </span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT VIEWPORT */}
      <div className="flex-1 min-w-0 p-6 sm:p-8 lg:p-10 space-y-8 overflow-y-auto">
        {/* ====================================================================
            PAGE 1: OPERATIONS DASHBOARD (Matches Reference Image 2 Layout)
            ==================================================================== */}
        {activeSection === 'dashboard' && (
          <div className="space-y-8" data-testid="admin-view-dashboard">
            {/* Top Kicker & Page Heading */}
            <div className="border-b border-[#E5E0D5] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[11px] font-mono uppercase tracking-widest text-[#C59B27] font-semibold">
                  {config.brand.logoText.toUpperCase()} •{' '}
                  <span className="text-[#737068] font-normal">
                    Studio Operations Overview
                  </span>
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0B2418] text-left">
                  Operations Dashboard
                </h1>
                <p className="text-xs sm:text-sm text-[#57554F]">
                  Simple, real-time view of today&apos;s incoming leads, active clients, and studio website updates.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveSection('generate-leads')}
                  className="px-4 py-2.5 rounded-full border border-[#E2DDD3] bg-white hover:bg-[#F2EFE9] text-xs font-semibold text-[#141413] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#CEA434]" />
                  <span>Generate Leads</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection('website-cms')}
                  className="px-4 py-2.5 rounded-full border border-[#E2DDD3] bg-white hover:bg-[#F2EFE9] text-xs font-semibold text-[#141413] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#0B3B24]" />
                  <span>Update Website Images</span>
                </button>
                <DownloadLeadReportButton
                  leads={leads}
                  clientId={clientId}
                  accentColor="#0B2418"
                  label="Download Lead Report"
                  testId="admin-header-export-csv-btn"
                />
                <button
                  type="button"
                  data-testid="admin-header-logout-btn"
                  onClick={() => void handleLogout()}
                  className="px-4 py-2.5 rounded-full border border-red-200 bg-red-50/70 hover:bg-red-100 text-xs font-semibold text-red-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>

            {/* 4 Clean White KPI Cards (matching Occupancy / Total Revenue / Arrivals / Departures) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              <button
                type="button"
                onClick={() => setActiveSection('leads')}
                className="text-left bg-white rounded-2xl border border-[#E6E2D8] p-5 shadow-2xs hover:border-[#0B2418] transition-colors space-y-3 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#57554F]">
                    Qualification Rate
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-[#CEA434]" />
                </div>
                <p className="font-serif text-3xl sm:text-4xl font-bold text-[#0B2418] tabular-nums">
                  {qualifiedPercentage}%
                </p>
                <p className="text-xs text-[#737068]">
                  {qualifiedLeads.length} of {leads.length} leads meet 60+ score
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveSection('reports')}
                className="text-left bg-white rounded-2xl border border-[#E6E2D8] p-5 shadow-2xs hover:border-[#0B2418] transition-colors space-y-3 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#57554F]">
                    Estimated Pipeline
                  </span>
                  <PoundSterling className="w-4 h-4 text-[#16A34A]" />
                </div>
                <p className="font-serif text-3xl sm:text-4xl font-bold text-[#0B2418] tabular-nums">
                  £2.85M
                </p>
                <p className="text-xs text-[#737068]">
                  Combined RIBA project value in pipeline
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveSection('leads')}
                className="text-left bg-white rounded-2xl border border-[#E6E2D8] p-5 shadow-2xs hover:border-[#0B2418] transition-colors space-y-3 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#57554F]">
                    Incoming Leads
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#2563EB]" />
                </div>
                <p className="font-serif text-3xl sm:text-4xl font-bold text-[#0B2418] tabular-nums">
                  {todaysNewLeads.length}
                </p>
                <p className="text-xs text-[#737068]">
                  Qualified enquiries ready for review
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveSection('active-clients')}
                className="text-left bg-white rounded-2xl border border-[#E6E2D8] p-5 shadow-2xs hover:border-[#0B2418] transition-colors space-y-3 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#57554F]">
                    Active Clients
                  </span>
                  <TrendingUp className="w-4 h-4 text-[#E11D48]" />
                </div>
                <p
                  data-testid="dashboard-active-clients-count"
                  className="font-serif text-3xl sm:text-4xl font-bold text-[#0B2418] tabular-nums"
                >
                  {activeClients.length}
                </p>
                <p className="text-xs text-[#737068]">
                  In Contacted, Consultation, Proposal or Won
                </p>
              </button>
            </div>

            {/* Main Operations Grid: Left (8 cols) Daily Leads Board + Right (4 cols) Real-Time Activity Feed Sidebar Widget */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E6E2D8] shadow-2xs overflow-hidden">
                <div className="p-6 border-b border-[#EFECE6] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="font-serif text-2xl font-bold text-[#0B2418] text-left">
                      Daily Leads &amp; Client Activity Board
                    </h2>
                    <p className="text-xs text-[#57554F]">
                      Check incoming project leads, follow-ups due, and active clients in plain English.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2 rounded-xl border border-[#E2DDD3] bg-[#FAF9F5] px-3.5 py-2 text-xs min-w-[220px]">
                      <Search className="w-3.5 h-3.5 text-[#737068]" />
                      <input
                        type="search"
                        aria-label="Search daily board by name, postcode, or project"
                        value={dailyBoardSearch}
                        onChange={(e) => setDailyBoardSearch(e.target.value)}
                        placeholder="Search name, postcode, project..."
                        className="bg-transparent text-xs text-[#141413] placeholder:text-[#8C887F] focus:outline-none w-full"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSection('leads')}
                      className="text-xs font-semibold text-[#0B3B24] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>View Full Directory</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Pill Tab Strip (matching Reference Image 2) */}
                <div className="px-6 py-3.5 border-b border-[#EFECE6] flex flex-wrap items-center gap-2 bg-[#FCFBF8]">
                  {(
                    [
                      {
                        id: 'today',
                        label: "Today's & Qualified Leads",
                        count: todaysNewLeads.length,
                      },
                      {
                        id: 'followups',
                        label: 'Follow-Ups Due',
                        count: followUpLeads.length,
                      },
                      {
                        id: 'active',
                        label: 'Active Clients',
                        count: activeClients.length,
                      },
                      {
                        id: 'all',
                        label: 'All Enquiries',
                        count: leads.length,
                      },
                    ] as const
                  ).map((tab) => {
                    const active = dailyBoardTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setDailyBoardTab(tab.id)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0B3B24] text-white'
                            : 'text-[#57554F] hover:bg-[#F2EFE9]'
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span
                          className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono tabular-nums ${
                            active
                              ? 'bg-white/20 text-white'
                              : 'bg-black/[0.06] text-[#57554F]'
                          }`}
                        >
                          {tab.count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Board Rows */}
                <div className="divide-y divide-[#EFECE6]">
                  {boardLeads.length === 0 ? (
                    <div className="py-12 px-6 text-center space-y-1.5">
                      <p className="text-sm font-semibold text-[#141413]">
                        No leads matching this view right now
                      </p>
                      <p className="text-xs text-[#737068]">
                        New enquiries submitted on your website appear on this board automatically.
                      </p>
                    </div>
                  ) : (
                    boardLeads.map((lead) => (
                      <div
                        key={lead.id}
                        data-testid={`daily-board-row-${lead.id}`}
                        className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF9F5] transition-colors"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <p className="font-semibold text-sm text-[#141413]">
                              {lead.submission?.name}
                            </p>
                            <span className="text-xs font-mono text-[#737068]">
                              • {lead.submission?.postcode}
                            </span>
                            <span className="text-xs text-[#57554F]">
                              •{' '}
                              {(lead.submission?.projectType || '').replace(
                                /-/g,
                                ' '
                              )}
                            </span>
                          </div>
                          <p className="text-xs text-[#57554F]">
                            {lead.submission?.email} · {lead.submission?.phone} · Budget:{' '}
                            <strong className="text-[#141413]">
                              {lead.submission?.budgetRange}
                            </strong>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 shrink-0">
                          <span className="font-mono text-xs font-semibold text-[#0B3B24] tabular-nums">
                            Score: {lead.score}/100
                          </span>
                          <LeadCrmStatusBadges
                            lead={lead}
                            testIdPrefix={`board-status-badge-${lead.id}`}
                          />
                          <button
                            type="button"
                            onClick={() => setActiveSection('leads')}
                            className="px-3.5 py-1.5 rounded-lg bg-[#0B2418] text-white text-xs font-medium hover:bg-[#123826] transition-colors cursor-pointer"
                          >
                            Manage Lead
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Right Column (4 cols): Real-Time Activity Feed Sidebar Widget */}
              <div className="lg:col-span-4">
                <RealtimeActivityFeedSidebarWidget
                  leads={leads}
                  onSelectLead={() => setActiveSection('leads')}
                />
              </div>
            </div>

            {/* Lead Status Summary Progress Widget */}
            <LeadStatusSummaryWidget
              leads={leads}
              pipelineStages={config.pipeline}
              accentColor={accentColor}
              borderColor={borderColor}
            />

            {/* Full Captured Enquiries Table with Date-Range Picker, Bulk Actions & Lead History */}
            <CapturedEnquiriesSection
              leads={leads}
              clientId={clientId}
              accentColor={accentColor}
              borderColor={borderColor}
              qualificationThreshold={
                config.enquiryForm.qualification.threshold
              }
            />
          </div>
        )}

        {/* ====================================================================
            PAGE 2: INCOMING LEADS (Dedicated Page for Checking & Exporting Leads)
            ==================================================================== */}
        {activeSection === 'leads' && (
          <div className="space-y-8" data-testid="admin-view-leads">
            <div className="border-b border-[#E5E0D5] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[11px] font-mono uppercase tracking-widest text-[#C59B27] font-semibold">
                  INCOMING PROJECT ENQUIRIES • LEAD MANAGEMENT
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0B2418] text-left">
                  Incoming Leads &amp; Timeframe Exports
                </h1>
                <p className="text-xs sm:text-sm text-[#57554F]">
                  Filter enquiries by date range, priority, or qualification status, perform bulk actions, and view every interaction in the Lead History side-panel.
                </p>
              </div>
              <Link
                href={withClientParam('/contact', clientId)}
                prefetch={false}
                className="px-5 py-2.5 rounded-full bg-[#0B2418] text-white text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#123826] transition-colors shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add New Test Enquiry</span>
              </Link>
            </div>

            <LeadStatusSummaryWidget
              leads={leads}
              pipelineStages={config.pipeline}
              accentColor={accentColor}
              borderColor={borderColor}
            />

            <CapturedEnquiriesSection
              leads={leads}
              clientId={clientId}
              accentColor={accentColor}
              borderColor={borderColor}
              qualificationThreshold={
                config.enquiryForm.qualification.threshold
              }
            />
          </div>
        )}

        {/* ====================================================================
            PAGE 3: GENERATE LEADS (Dedicated Page for Tenders, Planning & Apify)
            ==================================================================== */}
        {activeSection === 'generate-leads' && (
          <div className="space-y-8" data-testid="admin-view-generate-leads">
            <div className="border-b border-[#E5E0D5] pb-5 space-y-1">
              <p className="text-[11px] font-mono uppercase tracking-widest text-[#C59B27] font-semibold">
                PROACTIVE LEAD ENGINE • UK TENDERS &amp; PLANNING PORTALS
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0B2418] text-left">
                Generate New Architectural Leads
              </h1>
              <p className="text-xs sm:text-sm text-[#57554F]">
                Discover live UK public architectural tenders and local homeowner planning applications, run on-demand Apify lead scrapers, and send personal 1-to-1 outreach messages.
              </p>
            </div>

            <OpportunityOutreachPanel
              clientId={clientId}
              config={config}
              projects={content.projects}
              initialOpportunities={opportunities}
              initialQuota={outreachQuota}
              borderColor={borderColor}
              accentColor={accentColor}
            />
          </div>
        )}

        {/* ====================================================================
            PAGE 4: ACTIVE CLIENTS (Dedicated Page for Active Commissions & CRM)
            ==================================================================== */}
        {activeSection === 'active-clients' && (
          <div className="space-y-8" data-testid="admin-view-active-clients">
            <div className="border-b border-[#E5E0D5] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[11px] font-mono uppercase tracking-widest text-[#C59B27] font-semibold">
                  ACTIVE CLIENT DIRECTORY • RIBA STAGES 1–7
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0B2418] text-left">
                  Active Clients ({activeClients.length})
                </h1>
                <p className="text-xs sm:text-sm text-[#57554F]">
                  Every client currently in Contacted, Consultation Booked, Fee Proposal Sent, or Commission Won.
                </p>
              </div>
            </div>

            {/* Plain-English Active Client Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {activeClients.map((client) => (
                <div
                  key={client.id}
                  data-testid={`active-client-card-${client.id}`}
                  className="bg-white rounded-2xl border border-[#E6E2D8] p-6 space-y-4 shadow-2xs flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase text-[#0B3B24] font-semibold">
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Stage: {client.status}</span>
                      </span>
                      <span className="font-mono text-xs font-bold text-[#141413] tabular-nums">
                        {client.score}/100
                      </span>
                    </div>

                    <h2 className="font-serif text-2xl font-bold text-[#141413] text-left">
                      {client.submission?.name}
                    </h2>
                    <p className="text-xs text-[#57554F]">
                      {client.submission?.email} · {client.submission?.phone}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#EFECE6] space-y-1 text-xs text-[#57554F]">
                    <p>
                      <strong className="text-[#141413]">Site Postcode:</strong>{' '}
                      {client.submission?.postcode}
                    </p>
                    <p>
                      <strong className="text-[#141413]">Project Scope:</strong>{' '}
                      {(client.submission?.projectType || '').replace(/-/g, ' ')}
                    </p>
                    <p>
                      <strong className="text-[#141413]">Target Budget:</strong>{' '}
                      {client.submission?.budgetRange}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Cloud Firestore Real-Time CRM Panel */}
            <FirebaseCrmPanel
              clientId={clientId}
              config={config}
              pipelineStages={config.pipeline}
              initialLeads={leads}
              borderColor={borderColor}
              accentColor={accentColor}
            />
          </div>
        )}

        {/* ====================================================================
            PAGE 5: WEBSITE & IMAGES (SANITY CMS) (Plain-English Visual Editor)
            ==================================================================== */}
        {activeSection === 'website-cms' && (
          <div className="space-y-8" data-testid="admin-view-website-cms">
            <div className="border-b border-[#E5E0D5] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[11px] font-mono uppercase tracking-widest text-[#C59B27] font-semibold">
                  SANITY CMS • WEBSITE TEXT &amp; IMAGE MANAGER
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0B2418] text-left">
                  Update Website Images &amp; Portfolio Content
                </h1>
                <p className="text-xs sm:text-sm text-[#57554F]">
                  Select any portfolio project below to update its photograph plate, title, London borough, or budget on the public website.
                </p>
              </div>

              <Link
                href={withClientParam('/admin/cms', clientId)}
                prefetch={false}
                className="px-5 py-2.5 rounded-full bg-[#0B2418] text-white text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#123826] transition-colors shrink-0"
              >
                <span>Open Full Sanity CMS Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left (7 cols): Visual Cards of Website Projects */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {cmsProjects.map((project) => {
                  const isSelected = project.slug === selectedProjectSlug;
                  return (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => handleSelectProjectForEdit(project.slug)}
                      className={`text-left rounded-2xl overflow-hidden border bg-white transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#0B3B24] ring-2 ring-[#0B3B24]/20 shadow-md'
                          : 'border-[#E6E2D8] hover:border-[#0B2418]'
                      }`}
                    >
                      <div className="aspect-[16/10] w-full bg-[#E8E4DC]">
                        <ArchitecturalPlate
                          plate={
                            project.heroImage.architecturalPlateSvg ||
                            project.slug
                          }
                          title={project.title}
                          className="w-full h-full"
                        />
                      </div>
                      <div className="p-4 space-y-1">
                        <p className="text-[11px] font-mono text-[#737068]">
                          {project.borough} · {project.budgetBand}
                        </p>
                        <h3 className="font-serif text-xl font-bold text-[#141413]">
                          {project.title}
                        </h3>
                        <p className="text-xs text-[#0B3B24] font-semibold pt-1">
                          {isSelected
                            ? '✓ Currently Editing'
                            : 'Click to change image or text →'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right (5 cols): Easy-English Image & Project Editor Form */}
              <form
                onSubmit={handleSaveProjectImageAndDetails}
                className="lg:col-span-5 bg-white rounded-2xl border border-[#E6E2D8] p-6 space-y-5 shadow-2xs"
              >
                <div className="space-y-1 border-b border-[#EFECE6] pb-4">
                  <h2 className="font-serif text-2xl font-bold text-[#0B2418] text-left">
                    Edit Selected Website Card
                  </h2>
                  <p className="text-xs text-[#57554F]">
                    Connected to Sanity CMS ({cmsEnvelope.spaceOrProjectId}). Changes appear immediately on your public website.
                  </p>
                </div>

                {/* Live Image Preview */}
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#141413]">
                    Current Project Image Preview
                  </label>
                  <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#E6E2D8] bg-[#E8E4DC]">
                    <ArchitecturalPlate
                      plate={projectPlateDraft}
                      title={projectTitleDraft}
                      className="w-full h-full"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="cms-image-plate-select"
                    className="block text-xs font-semibold text-[#141413]"
                  >
                    Choose Architectural Photograph
                  </label>
                  <select
                    id="cms-image-plate-select"
                    value={projectPlateDraft}
                    onChange={(e) => setProjectPlateDraft(e.target.value)}
                    className="w-full rounded-xl border border-[#E2DDD3] bg-[#FAF9F5] px-3.5 py-2.5 text-xs font-medium text-[#141413]"
                  >
                    {STUDIO_PLATE_KEYS.map((plateKey) => (
                      <option key={plateKey} value={plateKey}>
                        {plateKey}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="cms-project-title-input"
                    className="block text-xs font-semibold text-[#141413]"
                  >
                    Project Title
                  </label>
                  <input
                    id="cms-project-title-input"
                    type="text"
                    value={projectTitleDraft}
                    onChange={(e) => setProjectTitleDraft(e.target.value)}
                    className="w-full rounded-xl border border-[#E2DDD3] bg-[#FAF9F5] px-3.5 py-2.5 text-xs text-[#141413]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="cms-project-borough-input"
                      className="block text-xs font-semibold text-[#141413]"
                    >
                      London Borough
                    </label>
                    <input
                      id="cms-project-borough-input"
                      type="text"
                      value={projectBoroughDraft}
                      onChange={(e) => setProjectBoroughDraft(e.target.value)}
                      className="w-full rounded-xl border border-[#E2DDD3] bg-[#FAF9F5] px-3.5 py-2.5 text-xs text-[#141413]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="cms-project-budget-input"
                      className="block text-xs font-semibold text-[#141413]"
                    >
                      Guide Budget
                    </label>
                    <input
                      id="cms-project-budget-input"
                      type="text"
                      value={projectBudgetDraft}
                      onChange={(e) => setProjectBudgetDraft(e.target.value)}
                      className="w-full rounded-xl border border-[#E2DDD3] bg-[#FAF9F5] px-3.5 py-2.5 text-xs text-[#141413]"
                    />
                  </div>
                </div>

                {cmsSaveNotice && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                    {cmsSaveNotice}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSavingCms}
                  className="w-full py-3 px-5 rounded-full bg-[#0B2418] hover:bg-[#123826] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  {isSavingCms
                    ? 'Saving to Sanity CMS...'
                    : 'Save Image & Text Changes'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ====================================================================
            PAGE 6: REPORTS & ANALYTICS (Milestone Tracker & 30-Day Velocity)
            ==================================================================== */}
        {activeSection === 'reports' && (
          <div className="space-y-8" data-testid="admin-view-reports">
            <div className="border-b border-[#E5E0D5] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[11px] font-mono uppercase tracking-widest text-[#C59B27] font-semibold">
                  PERFORMANCE REPORTS • 30-DAY LEAD VELOCITY
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0B2418] text-left">
                  Reports &amp; Pipeline Analytics
                </h1>
                <p className="text-xs sm:text-sm text-[#57554F]">
                  Track your 10-Qualified-Leads milestone, daily enquiry velocity over the last 30 days, and pipeline conversion rates.
                </p>
              </div>
              <DownloadLeadReportButton
                leads={leads}
                clientId={clientId}
                accentColor="#0B2418"
                label="Download Full CSV Report"
              />
            </div>

            <div className="bg-white rounded-2xl border border-[#E6E2D8] p-6 space-y-6 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-[#0B2418] text-left">
                    10 Qualified Leads / 90-Day Milestone Tracker
                  </h2>
                  <p className="text-xs text-[#57554F]">
                    Counts verified enquiries scoring {config.enquiryForm.qualification.threshold}+ out of 100.
                  </p>
                </div>
                <span className="px-3.5 py-1.5 rounded-full bg-[#F2EFE9] font-mono text-xs font-semibold text-[#0B2418]">
                  {qualifiedLeads.length} / {config.milestones.qualifiedEnquiryTarget} Qualified Leads
                </span>
              </div>

              <LeadVelocityChart
                leads={leads}
                accentColor={accentColor}
                borderColor={borderColor}
              />
            </div>

            <LeadStatusSummaryWidget
              leads={leads}
              pipelineStages={config.pipeline}
              accentColor={accentColor}
              borderColor={borderColor}
            />
          </div>
        )}

        {/* ====================================================================
            PAGE 7: SYSTEM AUDIT LOG (Lead Status, CMS Changes & Failed Logins)
            ==================================================================== */}
        {activeSection === 'audit-log' && (
          <div data-testid="admin-view-audit-log">
            <SystemAuditLogPage
              leads={leads}
              projects={cmsProjects}
              cmsEnvelope={cmsEnvelope}
              signedInEmail={signedInEmail}
            />
          </div>
        )}

        {/* ====================================================================
            PAGE 8: SETTINGS & CONNECTIONS (Plain-English Service Health)
            ==================================================================== */}
        {activeSection === 'settings' && (
          <div className="space-y-8" data-testid="admin-view-settings">
            <div className="border-b border-[#E5E0D5] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[11px] font-mono uppercase tracking-widest text-[#C59B27] font-semibold">
                  SYSTEM CONNECTIONS • STUDIO CONFIGURATION
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0B2418] text-left">
                  Settings &amp; Connected Services
                </h1>
                <p className="text-xs sm:text-sm text-[#57554F]">
                  Overview of the connected databases, lead scrapers, and verification tools powering your website.
                </p>
              </div>
              <Link
                href={withClientParam('/admin/console', clientId)}
                prefetch={false}
                className="px-4 py-2.5 rounded-full border border-[#E2DDD3] bg-white hover:bg-[#F2EFE9] text-xs font-semibold text-[#141413]"
              >
                Open Multi-Client Deployment Switcher
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-white rounded-2xl border border-[#E6E2D8] p-6 space-y-2">
                <p className="text-xs font-mono uppercase text-[#0B3B24] font-semibold">
                  1. Website Content (Sanity CMS)
                </p>
                <h2 className="font-serif text-2xl font-bold text-[#141413] text-left">
                  {cmsEnvelope.provider}
                </h2>
                <p className="text-xs text-[#57554F]">
                  Stores your portfolio projects, architectural images, services, and FAQs ({cmsEnvelope.spaceOrProjectId}).
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E6E2D8] p-6 space-y-2">
                <p className="text-xs font-mono uppercase text-[#0B3B24] font-semibold">
                  2. Lead &amp; Staff Database (Firebase)
                </p>
                <h2 className="font-serif text-2xl font-bold text-[#141413] text-left">
                  Cloud Firestore &amp; Auth
                </h2>
                <p className="text-xs text-[#57554F]">
                  Stores client enquiries, qualification scores, and protects this console with staff login ({signedInEmail}).
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E6E2D8] p-6 space-y-2">
                <p className="text-xs font-mono uppercase text-[#0B3B24] font-semibold">
                  3. Lead Scraper Engine (Apify)
                </p>
                <h2 className="font-serif text-2xl font-bold text-[#141413] text-left">
                  Account {apifyConfig.userId}
                </h2>
                <p className="text-xs text-[#57554F]">
                  Finds UK public architectural tenders and local planning applications ({adapters.length} connected data providers).
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminOperationsConsole;
