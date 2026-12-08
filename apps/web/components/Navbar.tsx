'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../lib/auth-context';
import { TenantType } from '@rental-peshawar/shared-types';
import { CloseIcon, UserIcon } from './Icons';

export default function Navbar() {
  const { user, tenantType, setTenantType, logout, isAuthenticated } = useAuth();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const isCurrentRoute = (href: string) =>
    href === '/' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-navy-100 shadow-xs">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 h-20">
          {/* Brand Logo & Peshawar Verification Badge */}
          <div className="flex shrink-0 items-center gap-3">
            <Link href="/" className="group flex shrink-0 items-center gap-3">
              <div className="w-11 h-11 shrink-0 rounded-lg bg-gradient-to-br from-peshawar-600 to-navy-900 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
                <svg
                  className="w-6 h-6 text-emerald-300"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M12 2L2 12h3v8h6v-6h2v6h6v-8h3L12 2zm0 2.84L18.5 11H17v7h-2v-6H9v6H7v-7H5.5L12 4.84z" />
                </svg>
              </div>
              <div className="shrink-0">
                <span className="block whitespace-nowrap font-black text-[1.05rem] leading-tight text-navy-950 sm:text-xl">
                  Peshawar<span className="text-peshawar-600">Rentals</span>
                </span>
                <span className="hidden whitespace-nowrap items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-peshawar-700 sm:flex">
                  <span className="w-1.5 h-1.5 rounded-sm bg-emerald-600 inline-block shrink-0"></span>
                  KP Municipal Verified Portal
                </span>
              </div>
            </Link>

            {/* Tenant Category Switcher */}
            <div className="hidden 2xl:flex shrink-0 items-center bg-navy-100/80 px-2 py-1 rounded-lg border border-navy-200 ml-1 gap-2">
              <label
                htmlFor="navbar-category-select"
                className="text-[11px] font-bold text-navy-700 whitespace-nowrap"
              >
                Stay Mode:
              </label>
              <select
                id="navbar-category-select"
                aria-label="Active stay category"
                value={tenantType}
                onChange={(e) => setTenantType(e.target.value as TenantType)}
                className="bg-white border border-navy-200 rounded-md px-2 py-1 text-xs font-bold text-navy-900"
              >
                <option value={TenantType.STUDENT}>Student</option>
                <option value={TenantType.FAMILY}>Family</option>
                <option value={TenantType.JOB_HOLDER}>Working Professional</option>
                <option value={TenantType.SHORT_STAY}>Short Stay</option>
              </select>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden 2xl:flex items-center gap-4 shrink-0">
            <Link
              href="/onboarding/welcome"
              aria-current={isCurrentRoute('/onboarding') ? 'page' : undefined}
              className={`text-sm font-semibold whitespace-nowrap transition-colors hover:text-peshawar-600 ${isCurrentRoute('/onboarding') ? 'text-peshawar-700' : 'text-navy-700'}`}
            >
              Onboarding
            </Link>
            <Link
              href="/"
              aria-current={isCurrentRoute('/') ? 'page' : undefined}
              className={`text-sm font-semibold whitespace-nowrap transition-colors hover:text-peshawar-600 ${isCurrentRoute('/') ? 'text-peshawar-700' : 'text-navy-700'}`}
            >
              Home
            </Link>
            <Link
              href="/properties"
              aria-current={isCurrentRoute('/properties') ? 'page' : undefined}
              className={`text-sm font-semibold whitespace-nowrap transition-colors hover:text-peshawar-600 ${isCurrentRoute('/properties') ? 'text-peshawar-700' : 'text-navy-700'}`}
            >
              Properties
            </Link>
            <Link
              href="/services"
              aria-current={isCurrentRoute('/services') ? 'page' : undefined}
              className={`text-sm font-semibold whitespace-nowrap transition-colors hover:text-peshawar-600 ${isCurrentRoute('/services') ? 'text-peshawar-700' : 'text-navy-700'}`}
            >
              Services
            </Link>
            <Link
              href="/for-landlords"
              aria-current={isCurrentRoute('/for-landlords') ? 'page' : undefined}
              className={`text-sm font-semibold whitespace-nowrap transition-colors hover:text-peshawar-600 ${isCurrentRoute('/for-landlords') ? 'text-peshawar-700' : 'text-navy-700'}`}
            >
              For Landlords
            </Link>
            <Link
              href="/pricing"
              aria-current={isCurrentRoute('/pricing') ? 'page' : undefined}
              className={`text-sm font-semibold whitespace-nowrap transition-colors hover:text-peshawar-600 ${isCurrentRoute('/pricing') ? 'text-peshawar-700' : 'text-navy-700'}`}
            >
              Pricing
            </Link>
            <Link
              href="/about"
              aria-current={isCurrentRoute('/about') ? 'page' : undefined}
              className={`text-sm font-semibold whitespace-nowrap transition-colors hover:text-peshawar-600 ${isCurrentRoute('/about') ? 'text-peshawar-700' : 'text-navy-700'}`}
            >
              About Us
            </Link>
            <Link
              href="/contact"
              aria-current={isCurrentRoute('/contact') ? 'page' : undefined}
              className={`text-sm font-semibold whitespace-nowrap transition-colors hover:text-peshawar-600 ${isCurrentRoute('/contact') ? 'text-peshawar-700' : 'text-navy-700'}`}
            >
              Contact
            </Link>

            {isAuthenticated ? (
              <div className="flex items-center gap-3 pl-2 border-l border-navy-200 shrink-0">
                <Link
                  href="/profile"
                  className="flex items-center gap-2 text-sm font-bold whitespace-nowrap text-navy-900 bg-navy-50 px-3 py-1.5 rounded-lg border border-navy-200 hover:bg-navy-100 transition shadow-2xs"
                >
                  <span className="w-6 h-6 rounded-md bg-peshawar-700 text-white text-xs flex items-center justify-center font-black shrink-0">
                    {user?.fullName ? user.fullName[0]?.toUpperCase() : 'U'}
                  </span>
                  <span className="truncate max-w-[120px]">{user?.fullName || 'Profile'}</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="text-xs font-semibold whitespace-nowrap text-red-600 hover:text-red-700 px-2 py-1"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 pl-2 border-l border-navy-200 shrink-0">
                <Link
                  href="/login"
                  className="text-sm font-bold whitespace-nowrap text-navy-800 hover:text-navy-950 px-2.5 py-2 transition"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="text-sm font-bold whitespace-nowrap bg-navy-900 hover:bg-navy-950 text-white px-3.5 py-2 rounded-lg transition shadow-2xs"
                >
                  Register
                </Link>
                <Link
                  href="/for-landlords"
                  className="text-sm font-bold whitespace-nowrap bg-peshawar-600 hover:bg-peshawar-700 text-white px-3.5 py-2 rounded-lg transition shadow-xs flex items-center gap-1.5"
                >
                  <span>Post Property</span>
                  <span className="text-[11px] bg-peshawar-800 px-1.5 py-0.2 rounded font-extrabold text-emerald-200">
                    Free
                  </span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger menu toggle */}
          <div className="flex 2xl:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 text-navy-700 hover:text-navy-900 min-w-[48px] min-h-[48px] flex items-center justify-center"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? (
                <CloseIcon className="w-6 h-6" />
              ) : (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div
        aria-hidden={!menuOpen}
        inert={!menuOpen}
        data-open={menuOpen}
        className="mobile-nav-panel 2xl:hidden bg-white border-b border-navy-200 px-4 pt-3 pb-6 space-y-3 shadow-xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 bg-navy-50 p-2.5 rounded-lg border border-navy-200">
          <label htmlFor="mobile-category-select" className="text-xs font-bold text-navy-700">
            Active Stay Category:
          </label>
          <select
            id="mobile-category-select"
            value={tenantType}
            onChange={(e) => setTenantType(e.target.value as TenantType)}
            className="bg-white border border-navy-200 rounded-md px-2.5 py-1.5 text-xs font-bold text-navy-900"
          >
            <option value={TenantType.STUDENT}>Student</option>
            <option value={TenantType.FAMILY}>Family</option>
            <option value={TenantType.JOB_HOLDER}>Working Professional</option>
            <option value={TenantType.SHORT_STAY}>Short Stay</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm font-semibold pt-1">
          <Link
            href="/onboarding/welcome"
            onClick={() => setMenuOpen(false)}
            className="p-2.5 rounded-md hover:bg-navy-50 text-peshawar-700 font-bold"
          >
            Onboarding
          </Link>
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="p-2.5 rounded-md hover:bg-navy-50 text-navy-800"
          >
            Home
          </Link>
          <Link
            href="/properties"
            onClick={() => setMenuOpen(false)}
            className="p-2.5 rounded-md hover:bg-navy-50 text-navy-800"
          >
            Properties
          </Link>
          <Link
            href="/services"
            onClick={() => setMenuOpen(false)}
            className="p-2.5 rounded-md hover:bg-navy-50 text-navy-800"
          >
            Services
          </Link>
          <Link
            href="/for-landlords"
            onClick={() => setMenuOpen(false)}
            className="p-2.5 rounded-md hover:bg-navy-50 text-peshawar-700 font-bold"
          >
            For Landlords
          </Link>
          <Link
            href="/pricing"
            onClick={() => setMenuOpen(false)}
            className="p-2.5 rounded-md hover:bg-navy-50 text-navy-800"
          >
            Pricing
          </Link>
          <Link
            href="/about"
            onClick={() => setMenuOpen(false)}
            className="p-2.5 rounded-md hover:bg-navy-50 text-navy-800"
          >
            About Us
          </Link>
          <Link
            href="/contact"
            onClick={() => setMenuOpen(false)}
            className="p-2.5 rounded-md hover:bg-navy-50 text-navy-800"
          >
            Contact Us
          </Link>
          <Link
            href="/inquiries"
            onClick={() => setMenuOpen(false)}
            className="p-2.5 rounded-md hover:bg-navy-50 text-navy-800"
          >
            Inquiries
          </Link>
        </div>

        {isAuthenticated ? (
          <div className="pt-3 border-t border-navy-100 flex items-center justify-between">
            <Link
              href="/profile"
              onClick={() => setMenuOpen(false)}
              className="text-sm font-bold text-peshawar-700 flex items-center gap-1.5"
            >
              <UserIcon className="w-4 h-4 text-peshawar-700" />
              <span>{user?.fullName} (My Profile)</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                setMenuOpen(false);
              }}
              className="text-xs text-red-600 font-bold px-3 py-1.5 rounded-md bg-red-50"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <div className="pt-3 border-t border-navy-100 space-y-2">
            <div className="flex gap-2">
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="w-1/2 text-center text-sm font-bold border border-navy-300 py-2.5 rounded-lg text-navy-800 bg-white"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                onClick={() => setMenuOpen(false)}
                className="w-1/2 text-center text-sm font-bold bg-navy-900 text-white py-2.5 rounded-lg"
              >
                Register
              </Link>
            </div>
            <Link
              href="/for-landlords"
              onClick={() => setMenuOpen(false)}
              className="block w-full text-center text-sm font-bold bg-peshawar-600 text-white py-2.5 rounded-lg shadow-xs"
            >
              Post Property Free
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
