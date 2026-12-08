'use client';

import React from 'react';
import Link from 'next/link';

export default function AccessibilityNotice() {
  return (
    <aside
      aria-label="Accessibility and privacy commitment"
      className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs text-slate-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
    >
      <div>
        <span className="font-bold text-navy-900">Transparent and respectful discovery:</span>{' '}
        RentPeshawar never collects religion, ethnicity, caste, medical history, or identity
        documents during onboarding. Only share preferences you choose to use for matching.
      </div>
      <Link
        href="/privacy-policy"
        className="font-semibold text-peshawar-700 hover:text-peshawar-800 underline shrink-0"
      >
        Read privacy notice
      </Link>
    </aside>
  );
}
