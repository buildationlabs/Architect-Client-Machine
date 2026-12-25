'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Radar,
  BarChart3,
  FileEdit,
  ShieldAlert,
  Settings,
  Search,
  Bell,
  Plus,
  LogOut,
  ExternalLink,
  ChevronRight,
  PanelLeftClose,
  PanelLeft,
  X,
  CheckCircle2,
  Building,
  RotateCw,
  Clock,
  Sparkles,
  Bookmark,
} from 'lucide-react';
import { useAdminAuth } from './admin-auth-guard';
import { isRadarPwaMode } from '../config/console-mode';
import { resolvePracticeProfile } from '../config/practice-profile';

interface FlowdeskAdminShellProps {
  children: React.ReactNode;
  clientId?: 'demo-architect' | 'demo-loft';
}

export function FlowdeskAdminShell({
  children,
  clientId = 'demo-architect',
}: FlowdeskAdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, signedInEmail } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Notifications dropdown state
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(true);

  // Add New Commission modal state
  const [isCommissionModalOpen, setIsCommissionModalOpen] = useState(false);
  const [savingCommission, setSavingCommission] = useState(false);
  const [commissionSuccess, setCommissionSuccess] = useState(false);

  // Commission form fields
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [projectType, setProjectType] = useState(
    clientId === 'demo-loft' ? 'dormer-hip-to-gable' : 'heritage-refurbishment'
  );
  const [postcode, setPostcode] = useState('');
  const [budgetRange, setBudgetRange] = useState('250k-500k');
  const [description, setDescription] = useState('');

  const isLoft = clientId === 'demo-loft';
  const radarPwa = isRadarPwaMode();
  const profile = resolvePracticeProfile(clientId);
  const brandTitle = profile.shortName;
  const staffName = profile.principalName.split(/[&,]/)[0]?.trim() || (isLoft ? 'Harrison' : 'Julian');
  const initials =
    brandTitle
      .split(/\s+/)
      .filter((w) => /^[a-zA-Z]/.test(w))
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('') || 'AC';

  const isRadarWorkspace =
    radarPwa ||
    pathname.startsWith('/admin/opportunities') ||
    pathname.startsWith('/admin/lookup');

  const [mobileRadarTab, setMobileRadarTab] = useState<'tenders' | 'planning' | 'saved'>('tenders');
  const [radarSyncing, setRadarSyncing] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'planning' || tabParam === 'saved' || tabParam === 'tenders') {
      setMobileRadarTab(tabParam);
    }
    const qParam = params.get('q');
    if (qParam) setHeaderSearch(qParam);

    const handleTabChange = (e: Event) => {
      const detail = (e as CustomEvent<'tenders' | 'planning' | 'saved'>).detail;
      if (detail) setMobileRadarTab(detail);
    };
    const handleSyncState = (e: Event) => {
      const detail = (e as CustomEvent<boolean>).detail;
      setRadarSyncing(Boolean(detail));
    };
    const handleSearchState = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (typeof detail === 'string') setHeaderSearch(detail);
    };

    window.addEventListener('acm:radar-tab-change', handleTabChange);
    window.addEventListener('acm:radar-sync-state', handleSyncState);
    window.addEventListener('acm:radar-search-state', handleSearchState);
    return () => {
      window.removeEventListener('acm:radar-tab-change', handleTabChange);
      window.removeEventListener('acm:radar-sync-state', handleSyncState);
      window.removeEventListener('acm:radar-search-state', handleSearchState);
    };
  }, [pathname]);

  const handleMobileNavTab = (target: 'tenders' | 'planning' | 'saved' | 'lookup') => {
    if (target === 'lookup') {
      router.push(`/admin/lookup?client=${clientId}`);
      return;
    }
    setMobileRadarTab(target);
    if (pathname.startsWith('/admin/opportunities')) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('acm:radar-tab-select', { detail: target }));
        const url = new URL(window.location.href);
        url.searchParams.set('tab', target);
        window.history.replaceState({}, '', url.toString());
      }
    } else {
      router.push(`/admin/opportunities?client=${clientId}&tab=${target}`);
    }
  };

  const allNavItems = [
    {
      label: 'Dashboard',
      href: `/admin/dashboard?client=${clientId}`,
      activeMatch: ['/admin', '/admin/dashboard'],
      icon: LayoutDashboard,
      radarAllowed: false,
    },
    {
      label: 'Leads & Pipeline',
      href: `/admin/leads?client=${clientId}`,
      activeMatch: ['/admin/leads'],
      icon: Users,
      radarAllowed: false,
    },
    {
      label: 'Planning Radar',
      href: `/admin/opportunities?client=${clientId}`,
      activeMatch: ['/admin/opportunities'],
      icon: Radar,
      radarAllowed: true,
    },
    {
      label: 'Property Detective',
      href: `/admin/lookup?client=${clientId}`,
      activeMatch: ['/admin/lookup'],
      icon: Search,
      radarAllowed: true,
    },
    {
      label: 'Analytics & Reports',
      href: `/admin/reports?client=${clientId}`,
      activeMatch: ['/admin/reports'],
      icon: BarChart3,
      radarAllowed: false,
    },
    {
      label: 'Website CMS',
      href: `/admin/cms?client=${clientId}`,
      activeMatch: ['/admin/cms'],
      icon: FileEdit,
      radarAllowed: false,
    },
    {
      label: 'System Audit',
      href: `/admin/audit?client=${clientId}`,
      activeMatch: ['/admin/audit'],
      icon: ShieldAlert,
      radarAllowed: false,
    },
    {
      label: 'Settings',
      href: `/admin/settings?client=${clientId}`,
      activeMatch: ['/admin/settings'],
      icon: Settings,
      radarAllowed: false,
    },
  ];

  const navItems = radarPwa
    ? allNavItems.filter((item) => item.radarAllowed)
    : allNavItems;

  const handleSaveCommission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientEmail.trim() || !postcode.trim()) return;

    setSavingCommission(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          name: clientName.trim(),
          email: clientEmail.trim(),
          phone: clientPhone.trim() || '07700 900123',
          projectType,
          postcode: postcode.trim().toUpperCase(),
          propertyType: 'victorian-terrace',
          planningStatus: 'not-started',
          budgetRange,
          timeline: 'immediate-3m',
          description: description.trim() || 'Directly recorded commission from executive console.',
          consent: true,
          honeypot: '',
        }),
      });

      if (res.ok) {
        setCommissionSuccess(true);
        setTimeout(() => {
          setIsCommissionModalOpen(false);
          setCommissionSuccess(false);
          setClientName('');
          setClientEmail('');
          setClientPhone('');
          setPostcode('');
          setDescription('');
          router.push(`/admin/leads?client=${clientId}`);
          router.refresh();
        }, 1200);
      }
    } catch (err) {
      console.error('Failed to record commission:', err);
    } finally {
      setSavingCommission(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141413] flex flex-col lg:flex-row antialiased selection:bg-[#E2A03F]/20 overflow-x-hidden">
      {/* 1. Left Sidebar Navigation (hidden on mobile <1024px in Radar/PWA workspace) */}
      <aside
        className={`bg-white border-r border-[#E5E3DC] transition-all duration-300 flex-col justify-between shrink-0 z-30 ${
          isRadarWorkspace ? 'hidden lg:flex' : 'flex'
        } ${sidebarOpen ? 'w-full lg:w-64' : 'w-full lg:w-20'}`}
      >
        <div className="p-6 space-y-6">
          {/* Brand Header */}
          <div className="flex items-center justify-between">
            <Link
              href={
                radarPwa
                  ? `/admin/opportunities?client=${clientId}`
                  : `/admin/dashboard?client=${clientId}`
              }
              className="flex items-center gap-3 group"
            >
              <div className="w-10 h-10 rounded-2xl bg-[#1E3832] text-white flex items-center justify-center font-serif text-lg font-bold shadow-xs group-hover:scale-105 transition-transform">
                {brandTitle
                  .split(/\s+/)
                  .filter((w) => /^[a-zA-Z]/.test(w))
                  .slice(0, 2)
                  .map((w) => w[0].toUpperCase())
                  .join('') || 'AC'}
              </div>
              {sidebarOpen && (
                <div className="space-y-0.5">
                  <p className="font-sans text-sm font-bold text-[#141413] leading-none">
                    {brandTitle}
                  </p>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F]">
                    {radarPwa ? 'Planning Radar' : 'Executive Console'}
                  </p>
                </div>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="hidden lg:flex p-1.5 rounded-lg text-[#8C887F] hover:text-[#141413] hover:bg-[#FAF9F5] transition-colors cursor-pointer"
              aria-label="Toggle Sidebar"
            >
              {sidebarOpen ? (
                <PanelLeftClose className="w-4 h-4" />
              ) : (
                <PanelLeft className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Navigation Items (Cleaned, no redundant input) */}
          <div className="space-y-1">
            {sidebarOpen && (
              <p className="text-[10px] font-mono uppercase tracking-widest text-[#8C887F] px-3 pb-1">
                Main Menu
              </p>
            )}
            <nav className="space-y-1">
              {navItems.map((item) => {
                const isActive = item.activeMatch.some(
                  (m) => pathname === m || (m !== '/admin' && pathname.startsWith(m))
                );
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-[#1E3832] text-white shadow-xs'
                        : 'text-[#57554F] hover:bg-[#FAF9F5] hover:text-[#141413]'
                    }`}
                    title={!sidebarOpen ? item.label : undefined}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {sidebarOpen && <span>{item.label}</span>}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Sidebar Footer: Account Profile & Actions */}
        <div className="p-6 border-t border-[#E5E3DC] space-y-4">
          {/* User Profile & Actions */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#E2A03F] text-[#1E3832] font-bold text-xs flex items-center justify-center shrink-0">
                {staffName[0]}
              </div>
              {sidebarOpen && (
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#141413] truncate">
                    {staffName} Alder
                  </p>
                  <p className="text-[10px] text-[#8C887F] truncate">
                    {signedInEmail}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1">
              {!radarPwa && (
                <Link
                  href={`/?client=${clientId}`}
                  target="_blank"
                  className="p-1.5 text-[#8C887F] hover:text-[#141413] hover:bg-[#FAF9F5] rounded-lg transition-colors cursor-pointer"
                  title="View Live Public Site"
                >
                  <ExternalLink className="w-4 h-4" />
                </Link>
              )}
              <button
                type="button"
                onClick={() => void logout()}
                className="p-1.5 text-[#8C887F] hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* 2. Main Executive Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Sleek 52px Sticky Top Bar on Mobile (<1024px) for Radar / PWA Workspace */}
        {isRadarWorkspace && (
          <header className="lg:hidden sticky top-0 z-30 h-[52px] bg-white/95 backdrop-blur-md border-b border-[#E5E3DC] px-3.5 flex items-center justify-between gap-2">
            <Link
              href={`/admin/opportunities?client=${clientId}`}
              className="flex items-center gap-2.5 min-w-0"
            >
              <div className="w-8 h-8 rounded-xl bg-[#1E3832] text-white flex items-center justify-center font-serif text-sm font-bold shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#141413] truncate leading-tight">
                  {brandTitle} Radar
                </p>
              </div>
            </Link>

            <div className="flex items-center gap-1.5 shrink-0">
              {pathname.startsWith('/admin/opportunities') && (
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== 'undefined') {
                      window.dispatchEvent(new CustomEvent('acm:radar-sync-request'));
                    }
                  }}
                  disabled={radarSyncing}
                  className="px-3 py-1.5 rounded-full bg-[#1E3832] text-white text-[11px] font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <RotateCw
                    className={`w-3 h-3 text-[#E2A03F] ${radarSyncing ? 'animate-spin' : ''}`}
                  />
                  <span>{radarSyncing ? 'Syncing' : 'Sync'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => void logout()}
                className="p-2 rounded-full text-[#8C887F] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </header>
        )}

        {/* Top Executive Header Bar (ALOS-inspired clean search + compact practice pill) */}
        <header
          className={`bg-white border-b border-[#E5E3DC] px-6 lg:px-8 h-16 items-center justify-between gap-4 sticky top-0 z-20 ${
            isRadarWorkspace ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {isRadarWorkspace ? (
            <div className="flex-1 max-w-md relative min-w-0">
              <Search className="w-4 h-4 text-[#8C887F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={headerSearch}
                onChange={(e) => {
                  const val = e.target.value;
                  setHeaderSearch(val);
                  if (pathname.startsWith('/admin/opportunities')) {
                    window.dispatchEvent(
                      new CustomEvent('acm:radar-search-sync', { detail: val })
                    );
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !pathname.startsWith('/admin/opportunities')) {
                    router.push(
                      `/admin/opportunities?client=${clientId}${headerSearch.trim() ? `&q=${encodeURIComponent(headerSearch.trim())}` : ''}`
                    );
                  }
                }}
                placeholder="Search tenders, boroughs, postcodes, or refs..."
                className="w-full h-10 pl-10 pr-8 bg-[#FAF9F5] border border-[#E5E3DC] rounded-xl text-xs text-[#141413] placeholder-[#8C887F] focus:bg-white focus:outline-none focus:border-[#1E3832] transition-colors"
              />
              {headerSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setHeaderSearch('');
                    if (pathname.startsWith('/admin/opportunities')) {
                      window.dispatchEvent(
                        new CustomEvent('acm:radar-search-sync', { detail: '' })
                      );
                    }
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C887F] hover:text-[#141413] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ) : (
            <div className="min-w-0">
              <h1 className="font-sans text-lg sm:text-xl font-extrabold text-[#141413] tracking-tight truncate">
                Welcome back, {staffName}
              </h1>
              <p className="text-[11px] text-[#57554F] truncate">
                {isLoft
                  ? 'Kensington Loft & Extension Studio · Prime London Pipeline'
                  : 'Alder & Vance RIBA Chartered Practice · Operations Overview'}
              </p>
            </div>
          )}

          {/* Right Header Actions */}
          <div className="flex items-center gap-3 shrink-0 relative">
            {/* Notification Bell Button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen(!notificationsOpen);
                  setHasUnread(false);
                }}
                className="w-9 h-9 rounded-full border border-[#E5E3DC] bg-[#FAF9F5] hover:bg-white flex items-center justify-center text-[#57554F] hover:text-[#141413] transition-colors cursor-pointer relative"
                title="Notifications & System Feed"
              >
                <Bell className="w-4 h-4" />
                {hasUnread && (
                  <span className="w-2 h-2 rounded-full bg-red-500 absolute top-2 right-2 ring-2 ring-white" />
                )}
              </button>

              {/* Notification Dropdown Popover */}
              {notificationsOpen && (
                <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white rounded-3xl border border-[#E5E3DC] shadow-xl p-5 space-y-4 z-50 animate-in fade-in">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E5E3DC]/60">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                      <h4 className="font-bold text-sm text-[#141413]">
                        System Notifications
                      </h4>
                    </div>
                    <span className="text-[10px] font-mono text-[#8C887F]">
                      {new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="p-3 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] space-y-1">
                      <div className="flex items-center justify-between">
                        <strong className="text-[#141413]">Contracts Finder Sync</strong>
                        <span className="text-[10px] font-mono text-[#059669]">Live</span>
                      </div>
                      <p className="text-[#57554F] leading-tight">
                        10 active public tenders synced directly via Find a Tender &amp; Contracts Finder open registers.
                      </p>
                    </div>

                    <div className="p-3 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] space-y-1">
                      <div className="flex items-center justify-between">
                        <strong className="text-[#141413]">Property Feasibility Radar</strong>
                        <span className="text-[10px] font-mono text-[#8C887F]">Verified</span>
                      </div>
                      <p className="text-[#57554F] leading-tight">
                        Official Open Data EPC endpoint connected with Basic Auth.
                      </p>
                    </div>

                    <div className="p-3 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] space-y-1">
                      <div className="flex items-center justify-between">
                        <strong className="text-[#141413]">Daily Outreach Quota</strong>
                        <span className="text-[10px] font-mono text-[#10B981]">18 Available</span>
                      </div>
                      <p className="text-[#57554F] leading-tight">
                        Compliant with 20/day 1-to-1 personal outreach cap (PRD 20.3).
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#E5E3DC]/60 text-center">
                    <p className="text-[11px] text-[#8C887F]">
                      All statutory registers and APIs operational.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Add New Commission Button (hidden in standalone radar-pwa mode) */}
            {!radarPwa && (
              <button
                type="button"
                onClick={() => setIsCommissionModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-[#1E3832] text-white text-xs font-bold flex items-center gap-1.5 hover:bg-[#152A25] transition-colors cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add New Commission</span>
              </button>
            )}

            {/* Compact ALOS-Style Practice Identity Pill */}
            <div className="hidden lg:flex items-center gap-2.5 pl-2 border-l border-[#E5E3DC]">
              <div className="w-8 h-8 rounded-full bg-[#1E3832] text-white font-serif font-bold text-xs flex items-center justify-center shrink-0 border border-[#E2A03F]/40">
                {initials}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-bold text-[#141413] truncate max-w-[140px]">
                  {brandTitle}
                </p>
                <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-[#1E3832] text-white text-[9px] font-mono font-bold uppercase tracking-wider">
                  {radarPwa ? 'RIBA Radar' : 'Principal'}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Screen Content */}
        <main
          className={`flex-1 w-full max-w-[1440px] mx-auto ${
            isRadarWorkspace
              ? 'px-3.5 pt-3 pb-24 sm:px-6 lg:px-8 lg:py-6 space-y-4 lg:space-y-6'
              : 'p-6 sm:p-8 lg:p-10 space-y-8'
          }`}
        >
          {children}
        </main>
      </div>

      {/* Fixed Bottom Mobile Navigation Bar (<1024px) */}
      {isRadarWorkspace && (
        <nav
          aria-label="Mobile Radar Navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-[#E5E3DC] px-2 flex items-center justify-around shadow-[0_-4px_20px_rgba(0,0,0,0.05)]"
        >
          {(
            [
              { key: 'tenders', label: 'Tenders', icon: Radar, active: pathname.startsWith('/admin/opportunities') && mobileRadarTab === 'tenders' },
              { key: 'planning', label: 'Planning', icon: Building, active: pathname.startsWith('/admin/opportunities') && mobileRadarTab === 'planning' },
              { key: 'lookup', label: 'Lookup', icon: Search, active: pathname.startsWith('/admin/lookup') },
              { key: 'saved', label: 'Saved', icon: Bookmark, active: pathname.startsWith('/admin/opportunities') && mobileRadarTab === 'saved' },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleMobileNavTab(item.key)}
                className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-2xl min-w-[68px] transition-colors cursor-pointer ${
                  item.active
                    ? 'text-[#1E3832] bg-[#FAF9F5] font-bold'
                    : 'text-[#8C887F] hover:text-[#141413] font-medium'
                }`}
              >
                <Icon className={`w-4 h-4 ${item.active ? 'text-[#1E3832]' : ''}`} />
                <span className="text-[11px] leading-none">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* 3. Add New Commission Modal */}
      {isCommissionModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#141413]/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in">
          <div className="bg-white w-full max-w-xl rounded-3xl border border-[#E5E3DC] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-[#E5E3DC] bg-[#FAF9F5]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#1E3832] text-white flex items-center justify-center shadow-xs">
                  <Plus className="w-5 h-5 text-[#E2A03F]" />
                </div>
                <div>
                  <h3 className="font-bold text-[#141413] text-base">
                    Record New Client Commission
                  </h3>
                  <p className="text-xs text-[#8C887F]">
                    {brandTitle} Pipeline Intake
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCommissionModalOpen(false)}
                className="p-1.5 rounded-xl text-[#8C887F] hover:text-[#141413] hover:bg-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveCommission} className="p-6 sm:p-8 space-y-4 overflow-y-auto">
              {commissionSuccess ? (
                <div className="p-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-lg text-[#141413]">
                    Commission Successfully Recorded!
                  </h4>
                  <p className="text-xs text-[#57554F]">
                    Added to active pipeline. Routing to Lead Tracker...
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#141413]">
                        Client Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Dr. Eleanor Vance"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-[#E5E3DC] rounded-xl text-xs text-[#141413] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1E3832]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#141413]">
                        Contact Email *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="e.g. e.vance@gmail.com"
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-[#E5E3DC] rounded-xl text-xs text-[#141413] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1E3832]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#141413]">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        placeholder="e.g. 07700 900142"
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-[#E5E3DC] rounded-xl text-xs text-[#141413] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1E3832]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#141413]">
                        Property Postcode *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. N1 1EW or W8 5HH"
                        value={postcode}
                        onChange={(e) => setPostcode(e.target.value)}
                        className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-[#E5E3DC] rounded-xl text-xs text-[#141413] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1E3832]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#141413]">
                        Project Type
                      </label>
                      <select
                        value={projectType}
                        onChange={(e) => setProjectType(e.target.value)}
                        className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-[#E5E3DC] rounded-xl text-xs text-[#141413] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1E3832]"
                      >
                        <option value="heritage-refurbishment">
                          Listed Building &amp; Heritage Refurbishment
                        </option>
                        <option value="full-reconfiguration">
                          Townhouse Reconfiguration &amp; Lower Ground
                        </option>
                        <option value="rear-extension-glazing">
                          Rear Ground Extension &amp; Courtyard Glazing
                        </option>
                        <option value="dormer-hip-to-gable">
                          Mansard Loft Conversion &amp; Outrigger
                        </option>
                        <option value="loft-plus-extension">
                          Loft &amp; Kitchen Side-Return Extension
                        </option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#141413]">
                        Estimated Budget
                      </label>
                      <select
                        value={budgetRange}
                        onChange={(e) => setBudgetRange(e.target.value)}
                        className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-[#E5E3DC] rounded-xl text-xs text-[#141413] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1E3832]"
                      >
                        <option value="under-150k">£75,000 – £150,000</option>
                        <option value="150k-300k">£150,000 – £300,000</option>
                        <option value="250k-500k">£250,000 – £500,000</option>
                        <option value="500k-1m">£500,000 – £1,000,000</option>
                        <option value="over-1m">£1,000,000+</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#141413]">
                      Brief Project Scope / Notes
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Add key notes, conservation area constraints, or client requirements..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full p-3 bg-[#FAF9F5] border border-[#E5E3DC] rounded-xl text-xs text-[#141413] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1E3832]"
                    />
                  </div>

                  {/* Modal Submit Actions */}
                  <div className="pt-4 border-t border-[#E5E3DC] flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsCommissionModalOpen(false)}
                      className="px-4 py-2 rounded-xl border border-[#E5E3DC] bg-[#FAF9F5] text-xs font-semibold text-[#57554F] hover:bg-white transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingCommission}
                      className="px-5 py-2 rounded-xl bg-[#1E3832] text-white text-xs font-bold hover:bg-[#2A4D45] transition-all flex items-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
                    >
                      {savingCommission ? (
                        <>
                          <RotateCw className="w-3.5 h-3.5 text-[#E2A03F] animate-spin" />
                          <span>Recording...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#E2A03F]" />
                          <span>Save Commission</span>
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
