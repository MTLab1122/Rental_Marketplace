'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../lib/auth-context';
import { loginUser } from '../../lib/api';
import { GoogleIcon } from '../../components/Icons';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const data = await loginUser(emailOrPhone.trim(), password);
      if (data?.accessToken && data?.user) {
        login(data.accessToken, data.user);
        router.push('/profile');
        return;
      }
      setError('Invalid credentials or unable to verify your account.');
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in right now. Please verify your email or phone number and password.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthUnavailable = () => {
    setError(
      'Google Single Sign-On requires configured OAuth credentials in production. Please sign in with your registered email or phone number below.',
    );
  };

  return (
    <main className="max-w-lg mx-auto px-4 py-12 space-y-6">
      <div className="bg-white rounded-2xl border border-navy-100 p-8 shadow-md space-y-6">
        <div className="text-center space-y-1">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-peshawar-600 to-navy-900 text-white font-extrabold text-xl flex items-center justify-center mx-auto shadow-md">
            PR
          </div>
          <h1 className="text-2xl font-black text-navy-950 tracking-tight pt-2">
            Sign In to Peshawar Rentals
          </h1>
          <p className="text-xs text-navy-500">
            Access verified accommodations, manage inquiries, and track leases.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="bg-red-50 text-red-700 text-xs p-3 rounded-lg border border-red-200"
          >
            {error}
          </div>
        )}

        {/* OAuth Status */}
        <div>
          <button
            type="button"
            onClick={handleOAuthUnavailable}
            disabled={loading}
            className="w-full py-3 px-4 bg-white hover:bg-slate-50 border border-navy-200 hover:border-navy-300 text-navy-800 rounded-lg text-xs font-bold transition flex items-center justify-center gap-3 shadow-2xs focus-visible:ring-2 focus-visible:ring-peshawar-500"
          >
            <GoogleIcon className="w-4 h-4 shrink-0" />
            <span>Continue with Google (SSO Not Configured)</span>
          </button>
        </div>

        <div className="relative flex items-center justify-center">
          <div className="border-t border-navy-200 w-full"></div>
          <span className="bg-white px-3 text-[11px] font-bold text-navy-400 uppercase tracking-wider absolute">
            Sign In With Email / Phone
          </span>
        </div>

        {/* 2. Standard Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Honeypot */}
          <input
            type="text"
            name="hp_login_confirm"
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
            aria-hidden="true"
          />
          <div>
            <label
              htmlFor="login-identifier"
              className="block text-xs font-bold text-navy-700 uppercase tracking-wider mb-1"
            >
              Email Address or Phone Number
            </label>
            <input
              id="login-identifier"
              name="emailOrPhone"
              type="text"
              autoComplete="username"
              required
              value={emailOrPhone}
              onChange={(e) => setEmailOrPhone(e.target.value)}
              placeholder="e.g. student@uop.edu.pk or 03001234567"
              className="w-full text-sm p-3 border border-navy-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-peshawar-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="login-password"
                className="block text-xs font-bold text-navy-700 uppercase tracking-wider"
              >
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-peshawar-700 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full text-sm p-3 border border-navy-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-peshawar-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-peshawar-600 hover:bg-peshawar-700 text-white font-bold text-sm rounded-lg shadow-md transition disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Sign In to Portal'}
          </button>
        </form>

        <div className="pt-4 border-t border-navy-100 flex items-center justify-between text-xs text-navy-600">
          <span>Don&apos;t have an account yet?</span>
          <Link href="/register" className="font-bold text-peshawar-700 hover:underline">
            Register New Account →
          </Link>
        </div>
      </div>

      <div className="text-center text-xs text-navy-500">
        Admin operations console?{' '}
        <a
          href="http://localhost:3001"
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-navy-900 underline"
        >
          Open Admin Dashboard (Port 3001) →
        </a>
      </div>
    </main>
  );
}
