'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../lib/auth-context';
import { registerTenant } from '../../lib/api';
import { TenantType } from '@rental-peshawar/shared-types';
import { GoogleIcon } from '../../components/Icons';

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [tenantType, setTenantType] = useState<TenantType>(TenantType.STUDENT);
  const [agreed, setAgreed] = useState(false);
  const [hpRegConfirm, setHpRegConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hpRegConfirm) return; // Bot protection

    if (!agreed) {
      setError('Please acknowledge and agree to the Terms of Service & Privacy Policy.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await registerTenant({
        fullName: fullName.trim(),
        email: email.trim(),
        phoneNumber: phoneNumber.trim(),
        password,
        tenantType,
      });

      if (data?.accessToken && data?.user) {
        login(data.accessToken, data.user);
        router.push('/profile');
        return;
      }
      setError('Unable to complete registration. Please check your details.');
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Registration service is currently unavailable. Please try again shortly.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthUnavailable = () => {
    setError(
      'Single sign-on requires configured OAuth credentials. Please register with your email and stay category below.',
    );
  };

  return (
    <main className="max-w-lg mx-auto px-4 py-12">
      <div className="bg-white rounded-m3-lg border border-navy-100 p-8 shadow-md space-y-6">
        <div className="text-center space-y-1">
          <div className="w-12 h-12 rounded-m3-md bg-peshawar-600 text-white font-extrabold text-xl flex items-center justify-center mx-auto shadow-md">
            PR
          </div>
          <h1 className="text-2xl font-black text-navy-950 tracking-tight pt-2">
            Create Tenant Account
          </h1>
          <p className="text-xs text-navy-500">
            Join Peshawar’s verified student and family rental portal.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="bg-red-50 text-red-700 text-xs p-3 rounded-m3-sm border border-red-200"
          >
            {error}
          </div>
        )}

        {/* SSO Notice */}
        <div>
          <button
            type="button"
            onClick={handleOAuthUnavailable}
            disabled={loading}
            className="w-full py-3 px-4 bg-white hover:bg-slate-50 border border-navy-200 hover:border-navy-300 text-navy-800 rounded-m3-md text-xs font-bold transition flex items-center justify-center gap-3 shadow-2xs focus-visible:ring-2 focus-visible:ring-peshawar-500"
          >
            <GoogleIcon className="w-4 h-4 shrink-0" />
            <span>Single Sign-On Unavailable in Local Setup</span>
          </button>
        </div>

        <div className="relative flex items-center justify-center">
          <div className="border-t border-navy-200 w-full"></div>
          <span className="bg-white px-3 text-[11px] font-bold text-navy-400 uppercase tracking-wider absolute">
            Or Complete Registration Form
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Honeypot field for bot spam protection */}
          <input
            type="text"
            name="hp_reg_confirm"
            tabIndex={-1}
            autoComplete="off"
            value={hpRegConfirm}
            onChange={(e) => setHpRegConfirm(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />
          {/* Tenant Type Selector */}
          <div>
            <span className="block text-xs font-bold text-navy-700 uppercase tracking-wider mb-2">
              Select Account Type *
            </span>
            <div className="grid grid-cols-2 gap-3" role="group" aria-label="Account Type">
              <button
                type="button"
                onClick={() => setTenantType(TenantType.STUDENT)}
                className={`p-3 rounded-m3-md border text-left transition ${
                  tenantType === TenantType.STUDENT
                    ? 'bg-student-bg text-student-text border-student-border font-bold shadow-xs'
                    : 'bg-navy-50 text-navy-700 border-navy-200 hover:bg-white'
                }`}
              >
                <div className="text-sm">Student</div>
                <div className="text-[10px] text-navy-500 mt-0.5">Hostels & Rooms</div>
              </button>

              <button
                type="button"
                onClick={() => setTenantType(TenantType.FAMILY)}
                className={`p-3 rounded-m3-md border text-left transition ${
                  tenantType === TenantType.FAMILY
                    ? 'bg-family-bg text-family-text border-family-border font-bold shadow-xs'
                    : 'bg-navy-50 text-navy-700 border-navy-200 hover:bg-white'
                }`}
              >
                <div className="text-sm">Family</div>
                <div className="text-[10px] text-navy-500 mt-0.5">Houses & Portions</div>
              </button>

              <button
                type="button"
                onClick={() => setTenantType(TenantType.JOB_HOLDER)}
                className={`p-3 rounded-m3-md border text-left transition ${
                  tenantType === TenantType.JOB_HOLDER
                    ? 'bg-peshawar-50 text-peshawar-900 border-peshawar-300 font-bold shadow-xs'
                    : 'bg-navy-50 text-navy-700 border-navy-200 hover:bg-white'
                }`}
              >
                <div className="text-sm">Working Professional</div>
                <div className="text-[10px] text-navy-500 mt-0.5">Job-Holder Units</div>
              </button>

              <button
                type="button"
                onClick={() => setTenantType(TenantType.SHORT_STAY)}
                className={`p-3 rounded-m3-md border text-left transition ${
                  tenantType === TenantType.SHORT_STAY
                    ? 'bg-peshawar-50 text-peshawar-900 border-peshawar-300 font-bold shadow-xs'
                    : 'bg-navy-50 text-navy-700 border-navy-200 hover:bg-white'
                }`}
              >
                <div className="text-sm">Short Stay</div>
                <div className="text-[10px] text-navy-500 mt-0.5">1–90 Night Stays</div>
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="register-full-name"
              className="block text-xs font-bold text-navy-700 uppercase tracking-wider mb-1"
            >
              Full Name *
            </label>
            <input
              id="register-full-name"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Muhammad Ahmad"
              className="w-full text-sm p-3 border border-navy-200 rounded-m3-md focus:outline-none focus:ring-2 focus:ring-peshawar-500"
            />
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="block text-xs font-bold text-navy-700 uppercase tracking-wider mb-1"
            >
              Email Address *
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ahmad@uop.edu.pk"
              className="w-full text-sm p-3 border border-navy-200 rounded-m3-md focus:outline-none focus:ring-2 focus:ring-peshawar-500"
            />
          </div>

          <div>
            <label
              htmlFor="register-phone"
              className="block text-xs font-bold text-navy-700 uppercase tracking-wider mb-1"
            >
              Phone Number *
            </label>
            <input
              id="register-phone"
              name="phoneNumber"
              type="tel"
              autoComplete="tel"
              required
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+923001234567"
              className="w-full text-sm p-3 border border-navy-200 rounded-m3-md focus:outline-none focus:ring-2 focus:ring-peshawar-500"
            />
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="block text-xs font-bold text-navy-700 uppercase tracking-wider mb-1"
            >
              Password *
            </label>
            <input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full text-sm p-3 border border-navy-200 rounded-m3-md focus:outline-none focus:ring-2 focus:ring-peshawar-500"
            />
          </div>

          {/* Consent Checkbox */}
          <div className="p-3 bg-slate-50 border border-navy-200 rounded-m3-md">
            <label htmlFor="register-terms" className="flex items-start gap-2.5 cursor-pointer">
              <input
                id="register-terms"
                name="agreed"
                type="checkbox"
                required
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-navy-300 text-peshawar-600 focus:ring-peshawar-500"
              />
              <span className="text-xs text-navy-700 leading-relaxed">
                I agree to the{' '}
                <Link
                  href="/terms-and-conditions"
                  className="text-peshawar-700 underline font-semibold"
                >
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link href="/privacy-policy" className="text-peshawar-700 underline font-semibold">
                  Privacy Policy
                </Link>
                , and confirm that my information matches my official NADRA CNIC.
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-peshawar-600 hover:bg-peshawar-700 text-white font-bold text-sm rounded-m3-md shadow-md transition disabled:opacity-50 mt-2 focus-visible:ring-2 focus-visible:ring-peshawar-400"
          >
            {loading ? 'Registering...' : 'Create Account'}
          </button>
        </form>

        <div className="pt-4 border-t border-navy-100 text-center text-xs text-navy-600">
          Already have an account?{' '}
          <Link href="/login" className="font-bold text-peshawar-700 hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </main>
  );
}
