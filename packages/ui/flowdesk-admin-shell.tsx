'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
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
} from 'lucide-react';
import { useAdminAuth } from './admin-auth-guard';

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
  const searchParams = useSearchParams();
  const { logout, signedInEmail } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [globalSearch, setGlobalSearch] = useState('');

  const isLoft = clientId === 'demo-loft';
  const brandTitle = isLoft ? 'Kensington Studio' : 'Alder & Vance';
  const staffName = isLoft ? 'Harrison' : 'Julian';

  const navItems = [
    {
      label: 'Dashboard',
      href: `/admin/dashboard?client=${clientId}`,
      activeMatch: ['/admin', '/admin/dashboard'],
      icon: LayoutDashboard,
    },
    {
      label: 'Leads & Pipeline',
      href: `/admin/leads?client=${clientId}`,
      activeMatch: ['/admin/leads'],
      icon: Users,
    },
    {
      label: 'Planning Radar',
      href: `/admin/opportunities?client=${clientId}`,
      activeMatch: ['/admin/opportunities'],
      icon: Radar,
    },
    {
      label: 'Property Detective',
      href: `/admin/lookup?client=${clientId}`,
      activeMatch: ['/admin/lookup'],
      icon: Search,
    },
    {
      label: 'Analytics & Reports',
      href: `/admin/reports?client=${clientId}`,
      activeMatch: ['/admin/reports'],
      icon: BarChart3,
    },
    {
      label: 'Website CMS',
      href: `/admin/cms?client=${clientId}`,
      activeMatch: ['/admin/cms'],
      icon: FileEdit,
    },
    {
      label: 'System Audit',
      href: `/admin/audit?client=${clientId}`,
      activeMatch: ['/admin/audit'],
      icon: ShieldAlert,
    },
    {
      label: 'Settings',
      href: `/admin/settings?client=${clientId}`,
      activeMatch: ['/admin/settings'],
      icon: Settings,
    },
  ];

  const handleNicheSwitch = (targetNiche: 'demo-architect' | 'demo-loft') => {
    const params = new URLSearchParams(searchParams?.toString() || '');
    params.set('client', targetNiche);
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F5] text-[#141413] flex flex-col lg:flex-row antialiased selection:bg-[#E2A03F]/20">
      {/* 1. Left Sidebar Navigation */}
      <aside
        className={`bg-white border-r border-[#E5E3DC] transition-all duration-300 flex flex-col justify-between shrink-0 z-30 ${
          sidebarOpen ? 'w-full lg:w-64' : 'w-full lg:w-20'
        }`}
      >
        <div className="p-6 space-y-6">
          {/* Brand Header */}
          <div className="flex items-center justify-between">
            <Link
              href={`/admin/dashboard?client=${clientId}`}
              className="flex items-center gap-3 group"
            >
              <div className="w-10 h-10 rounded-2xl bg-[#1E3832] text-white flex items-center justify-center font-serif text-lg font-bold shadow-xs group-hover:scale-105 transition-transform">
                {isLoft ? 'KS' : 'AV'}
              </div>
              {sidebarOpen && (
                <div className="space-y-0.5">
                  <p className="font-sans text-sm font-bold text-[#141413] leading-none">
                    {brandTitle}
                  </p>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F]">
                    Executive Console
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

          {/* Quick Search Input with ⌘K */}
          {sidebarOpen && (
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#8C887F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search..."
                className="w-full pl-9 pr-10 py-2 text-xs rounded-xl border border-[#E5E3DC] bg-[#FAF9F5] text-[#141413] focus:bg-white focus:outline-none focus:border-[#1E3832] transition-colors"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-[#8C887F] bg-white px-1.5 py-0.5 rounded border border-[#E5E3DC]">
                ⌘K
              </span>
            </div>
          )}

          {/* Navigation Items */}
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

        {/* Sidebar Footer: Niche Switcher & Profile */}
        <div className="p-6 border-t border-[#E5E3DC] space-y-4">
          {/* Dual-Niche Live Switcher */}
          {sidebarOpen && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F]">
                Active Client Environment
              </span>
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#FAF9F5] rounded-xl border border-[#E5E3DC]">
                <button
                  type="button"
                  onClick={() => handleNicheSwitch('demo-architect')}
                  className={`py-1.5 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                    !isLoft
                      ? 'bg-white text-[#141413] shadow-xs'
                      : 'text-[#8C887F] hover:text-[#141413]'
                  }`}
                >
                  🏛️ Architect
                </button>
                <button
                  type="button"
                  onClick={() => handleNicheSwitch('demo-loft')}
                  className={`py-1.5 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                    isLoft
                      ? 'bg-white text-[#141413] shadow-xs'
                      : 'text-[#8C887F] hover:text-[#141413]'
                  }`}
                >
                  📐 Loft Studio
                </button>
              </div>
            </div>
          )}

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
              <Link
                href={`/?client=${clientId}`}
                target="_blank"
                className="p-1.5 text-[#8C887F] hover:text-[#141413] hover:bg-[#FAF9F5] rounded-lg transition-colors cursor-pointer"
                title="View Live Public Site"
              >
                <ExternalLink className="w-4 h-4" />
              </Link>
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
        {/* Top Executive Header Bar */}
        <header className="bg-white border-b border-[#E5E3DC] px-6 sm:px-8 lg:px-10 py-5 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div>
            <h1 className="font-sans text-xl sm:text-2xl font-extrabold text-[#141413] tracking-tight">
              Welcome back, {staffName}!
            </h1>
            <p className="text-xs text-[#57554F] pt-0.5">
              {isLoft
                ? 'Kensington Loft & Extension Studio • Prime London Pipeline'
                : 'Alder & Vance RIBA Chartered Practice • Operations Overview'}
            </p>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="w-9 h-9 rounded-full border border-[#E5E3DC] bg-[#FAF9F5] hover:bg-white flex items-center justify-center text-[#57554F] hover:text-[#141413] transition-colors cursor-pointer relative"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="w-2 h-2 rounded-full bg-red-500 absolute top-2 right-2 ring-2 ring-white" />
            </button>

            <Link
              href={`/admin/leads?client=${clientId}`}
              className="px-5 py-2.5 rounded-full bg-[#141413] text-white text-xs font-bold flex items-center gap-2 hover:bg-[#1E3832] transition-colors cursor-pointer shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Commission</span>
            </Link>
          </div>
        </header>

        {/* Dynamic Screen Content */}
        <main className="p-6 sm:p-8 lg:p-10 space-y-8 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
