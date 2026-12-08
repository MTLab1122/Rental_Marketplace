'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { removeAuthToken } from '../lib/api';
import { RouteTransition } from './MotionSystem';

function NavGlyph({ label }: { label: string }) {
  const code = label
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('')
    .slice(0, 2);
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border border-slate-700 bg-slate-800/80 font-mono text-[9px] font-bold text-slate-300"
    >
      {code}
    </span>
  );
}

const NAV_ITEMS = [
  { label: 'Overview', href: '/' },
  { label: 'Go-Live Command Center', href: '/command-center' },
  { label: 'Reliability & SLOs', href: '/reliability' },
  { label: 'Moderation Queue', href: '/moderation' },
  { label: 'Verification Queue', href: '/verifications' },
  { label: 'Properties', href: '/properties' },
  { label: 'All Users', href: '/users' },
  { label: 'Tenants', href: '/tenants' },
  { label: 'Landlords', href: '/landlords' },
  { label: 'Reports', href: '/reports' },
  { label: 'Localities', href: '/localities' },
  { label: 'Audit Logs', href: '/audit-logs' },
  { label: 'Analytics', href: '/analytics' },
  { label: 'Commercial Revenue', href: '/revenue' },
  { label: 'CRM Leads', href: '/crm/leads' },
  { label: 'Campaigns & UTMs', href: '/campaigns' },
  { label: 'Subscriptions & Boosts', href: '/subscriptions' },
  { label: 'Invoices & Refunds', href: '/invoices' },
  { label: 'SEO & Discovery', href: '/seo' },
  { label: 'Discovery & Alerts', href: '/discovery' },
  { label: 'Onboarding & Stays', href: '/onboarding-analytics' },
  { label: 'Bookings & Leases', href: '/bookings' },
  { label: 'Escrow Ledger', href: '/ledger' },
  { label: 'Disputes Console', href: '/disputes' },
  { label: 'Fraud & Risk Radar', href: '/risk' },
  { label: 'Market Intelligence', href: '/intelligence' },
  { label: 'Background Jobs & DLQ', href: '/jobs' },
  { label: 'Event Replay & Outbox', href: '/events' },
  { label: 'Cache & Performance', href: '/cache' },
  { label: 'Data Retention & GDPR', href: '/retention' },
  { label: 'Settings', href: '/settings' },
  { label: 'Feature Flags', href: '/feature-flags' },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === '/login';
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [adminUser, setAdminUser] = useState<{ email: string; role: string } | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('adminUser');
      if (stored) {
        try {
          setAdminUser(JSON.parse(stored));
        } catch {
          // Ignore parse errors
        }
      }
    }
  }, []);

  const handleLogout = () => {
    removeAuthToken();
    if (typeof window !== 'undefined') {
      localStorage.removeItem('adminUser');
    }
    router.push('/login');
  };

  if (isLoginPage) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen min-w-0 bg-slate-950 font-sans text-slate-100">
      <button
        type="button"
        aria-label="Close admin navigation"
        aria-hidden={!mobileNavOpen}
        tabIndex={mobileNavOpen ? 0 : -1}
        data-open={mobileNavOpen}
        onClick={() => setMobileNavOpen(false)}
        className="admin-drawer-backdrop fixed inset-0 z-20 bg-slate-950/70 backdrop-blur-sm md:hidden"
      />
      {/* Sidebar Navigation */}
      <aside
        data-open={mobileNavOpen}
        className={`admin-motion-drawer fixed inset-y-0 left-0 z-30 flex w-64 flex-shrink-0 flex-col border-r border-slate-800 bg-slate-900 transition-transform duration-300 ease-out md:translate-x-0 ${mobileNavOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-2">
              <span
                aria-hidden="true"
                className="inline-flex h-6 w-6 items-center justify-center rounded bg-emerald-600 text-xs font-extrabold text-white"
              >
                PR
              </span>
              <h1 className="font-bold text-base text-sky-400 tracking-tight">PeshawarRent</h1>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">Admin Operations Console</p>
          </div>
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
            PROD
          </span>
        </div>

        {/* Navigation Links */}
        <nav
          id="admin-primary-navigation"
          aria-label="Admin navigation"
          className="flex-1 overflow-y-auto p-3 space-y-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(item.href + '/');

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setMobileNavOpen(false)}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'bg-sky-500/10 text-sky-400 border border-sky-500/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <NavGlyph label={item.label} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Card & Logout */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/60">
          <div className="flex items-center justify-between mb-3">
            <div className="truncate mr-2">
              <div className="text-xs font-semibold text-slate-200 truncate">
                {adminUser?.email || 'admin@peshawar.pk'}
              </div>
              <div className="text-[10px] text-emerald-400 font-mono uppercase">
                {adminUser?.role || 'SUPER_ADMIN'} • MFA Active
              </div>
            </div>
            <span className="h-2 w-2 rounded-sm bg-emerald-500"></span>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-red-950/40 text-slate-300 hover:text-red-400 border border-slate-700 hover:border-red-800/60 text-xs font-medium transition"
          >
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col pl-0 md:pl-64">
        <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-slate-800 bg-slate-950/95 px-4 py-3 backdrop-blur md:hidden">
          <button
            type="button"
            aria-label={mobileNavOpen ? 'Close admin navigation' : 'Open admin navigation'}
            aria-controls="admin-primary-navigation"
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen(true)}
            className="flex h-11 w-11 items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-lg text-slate-200 transition hover:border-sky-500/60 hover:text-sky-300"
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold text-sky-400">Rental Peshawar</div>
            <div className="text-[11px] text-slate-400">Admin Operations Console</div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <RouteTransition>{children}</RouteTransition>
        </main>
        <footer className="flex flex-col items-start gap-1 border-t border-slate-800 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>Peshawar Municipal Rental Operations • PostGIS Spatial Guard</span>
          <span>Security Level 2 (OWASP ASVS) • RBAC Enforced</span>
        </footer>
      </div>
    </div>
  );
}
