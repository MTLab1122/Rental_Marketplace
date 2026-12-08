'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function ForLandlordsPage() {
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    email: '',
    locality: 'Hayatabad Phase 3',
    propertyType: 'PORTION',
    estimatedRent: '45000',
    notes: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/v1/monetization/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName,
          phoneNumber: formData.phoneNumber,
          email: formData.email || undefined,
          leadType: 'LANDLORD',
          localityInterest: formData.locality,
          source: 'DIRECT',
          metadata: {
            propertyType: formData.propertyType,
            estimatedRent: Number(formData.estimatedRent),
            notes: formData.notes,
          },
        }),
      });

      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        setError(
          payload?.error?.message ||
            payload?.message ||
            'Unable to submit your callback request. Please verify the entered details or try again.',
        );
        return;
      }

      setSubmitted(true);
    } catch {
      setError('Network error while connecting to the PeshawarRent API. Please try again shortly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Hero Section */}
      <div className="relative bg-navy-950 text-white overflow-hidden py-16 sm:py-24">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-peshawar-500/20 text-peshawar-300 text-xs font-bold uppercase tracking-wider mb-4 border border-peshawar-500/30">
                Peshawar Landlord Partner Program
              </span>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
                Rent Your Property in Peshawar with{' '}
                <span className="text-peshawar-400">Direct Tenant Inquiries</span>
              </h1>
              <p className="mt-4 text-lg text-slate-300 leading-relaxed max-w-2xl">
                Connect directly with verified students, families, working professionals, and
                short-stay visitors in Peshawar under transparent platform terms.
              </p>

              {/* Policy Highlights */}
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-navy-800 pt-6">
                <div>
                  <div className="text-2xl font-extrabold text-white">Direct</div>
                  <div className="text-xs text-slate-400 font-medium">
                    Landlord-to-Tenant Inquiries
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-white">Category-Scoped</div>
                  <div className="text-xs text-slate-400 font-medium">
                    Student, Family, Professional & Short Stay
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-white">Moderated</div>
                  <div className="text-xs text-slate-400 font-medium">
                    Reviewed Peshawar Listings
                  </div>
                </div>
              </div>

              {/* Landlord Account CTA */}
              <div className="mt-8 flex flex-wrap gap-4 items-center">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 bg-peshawar-700 hover:bg-peshawar-800 text-white font-bold px-6 py-3.5 rounded-lg shadow-lg transition"
                >
                  Create Landlord Account
                </Link>
                <Link
                  href="/pricing"
                  className="text-sm font-semibold text-slate-300 hover:text-white underline underline-offset-4"
                >
                  View Pro Subscription Plans
                </Link>
              </div>
            </div>

            {/* Inbound Lead Capture Card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl p-8 shadow-2xl text-navy-950 border border-slate-200">
                {submitted ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-md flex items-center justify-center mx-auto mb-4 text-sm font-black uppercase tracking-wider">
                      OK
                    </div>
                    <h3 className="text-2xl font-bold text-navy-950">Thank You, Landlord!</h3>
                    <p className="mt-2 text-sm text-navy-600">
                      Our Peshawar landlord onboarding team has received your callback request.
                    </p>
                    <div className="mt-6">
                      <Link
                        href="/register"
                        className="inline-block bg-peshawar-600 text-white font-bold px-6 py-2.5 rounded-xl hover:bg-peshawar-700 transition text-sm"
                      >
                        Create Landlord Account Now
                      </Link>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <h3 className="text-xl font-bold text-navy-950">List Your Property</h3>
                      <p className="text-xs text-navy-500">
                        Get a free property appraisal and connect with verified tenants.
                      </p>
                    </div>

                    {error && (
                      <div className="bg-red-50 text-red-700 p-3 rounded-lg text-xs font-semibold">
                        {error}
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold text-navy-700 uppercase mb-1">
                        Your Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        placeholder="e.g. Haji Muhammad Younas"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-peshawar-500 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-navy-700 uppercase mb-1">
                        Mobile / WhatsApp Number
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phoneNumber}
                        onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                        placeholder="0300 1234567"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-peshawar-500 text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-navy-700 uppercase mb-1">
                          Locality
                        </label>
                        <select
                          value={formData.locality}
                          onChange={(e) => setFormData({ ...formData, locality: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-peshawar-500"
                        >
                          <option value="Hayatabad Phase 1">Hayatabad Phase 1</option>
                          <option value="Hayatabad Phase 2">Hayatabad Phase 2</option>
                          <option value="Hayatabad Phase 3">Hayatabad Phase 3</option>
                          <option value="Hayatabad Phase 4">Hayatabad Phase 4</option>
                          <option value="Hayatabad Phase 5">Hayatabad Phase 5</option>
                          <option value="Hayatabad Phase 6">Hayatabad Phase 6</option>
                          <option value="Hayatabad Phase 7">Hayatabad Phase 7</option>
                          <option value="University Town">University Town</option>
                          <option value="Warsak Road">Warsak Road</option>
                          <option value="Saddar Peshawar">Saddar Peshawar</option>
                          <option value="Gulbahar">Gulbahar</option>
                          <option value="Regi Model Town">Regi Model Town</option>
                          <option value="Dalazak Road">Dalazak Road</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-navy-700 uppercase mb-1">
                          Property Type
                        </label>
                        <select
                          value={formData.propertyType}
                          onChange={(e) =>
                            setFormData({ ...formData, propertyType: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-peshawar-500"
                        >
                          <option value="PORTION">Upper / Lower Portion</option>
                          <option value="FULL_HOUSE">Full House</option>
                          <option value="APARTMENT">Flat / Apartment</option>
                          <option value="HOSTEL_ROOM">Student Hostel Room</option>
                          <option value="COMMERCIAL">Office / Commercial</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-navy-700 uppercase mb-1">
                        Expected Monthly Rent (PKR)
                      </label>
                      <input
                        type="number"
                        value={formData.estimatedRent}
                        onChange={(e) =>
                          setFormData({ ...formData, estimatedRent: e.target.value })
                        }
                        placeholder="45000"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-peshawar-500 text-sm"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3 bg-peshawar-600 hover:bg-peshawar-700 text-white font-bold rounded-xl shadow-md transition text-sm disabled:opacity-50"
                    >
                      {loading ? 'Submitting...' : 'Request Free Callback & Verification'}
                    </button>
                    <p className="text-[11px] text-slate-400 text-center">
                      Your phone number is strictly used for onboarding and never shared publicly.
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Steps to Rent Your Property */}
      <div className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl font-extrabold text-navy-950">How It Works for Landlords</h2>
          <p className="text-navy-600 mt-2">
            Simple, legally compliant, and zero brokerage commission.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
            <div className="w-12 h-12 bg-peshawar-100 text-peshawar-700 font-extrabold rounded-md flex items-center justify-center mx-auto mb-4 text-lg">
              1
            </div>
            <h4 className="font-bold text-navy-950 text-base mb-2">Create Listing in 3 Mins</h4>
            <p className="text-xs text-navy-600">
              Upload photos, set rent, specify electricity meter type (independent Wapda/Solar), and
              select student or family preference.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
            <div className="w-12 h-12 bg-peshawar-100 text-peshawar-700 font-extrabold rounded-md flex items-center justify-center mx-auto mb-4 text-lg">
              2
            </div>
            <h4 className="font-bold text-navy-950 text-base mb-2">Peshawar Fast Moderation</h4>
            <p className="text-xs text-navy-600">
              Our Peshawar moderation desk verifies your title deed or utility bill to grant your
              listing the official Verified Landlord Shield.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
            <div className="w-12 h-12 bg-peshawar-100 text-peshawar-700 font-extrabold rounded-md flex items-center justify-center mx-auto mb-4 text-lg">
              3
            </div>
            <h4 className="font-bold text-navy-950 text-base mb-2">Chat with Verified Tenants</h4>
            <p className="text-xs text-navy-600">
              Receive direct inquiries from pre-screened tenants with verified CNIC and university
              or employment badges.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
            <div className="w-12 h-12 bg-peshawar-100 text-peshawar-700 font-extrabold rounded-md flex items-center justify-center mx-auto mb-4 text-lg">
              4
            </div>
            <h4 className="font-bold text-navy-950 text-base mb-2">Digital Lease & Escrow</h4>
            <p className="text-xs text-navy-600">
              Sign an enforceable KP rental agreement online and track rental receipt ledgers with
              full legal peace of mind.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
