'use client';

import React from 'react';
import Link from 'next/link';
import { PropertyEligibility, RecommendationItemDto } from '@rental-peshawar/shared-types';
import { PROPERTY_TYPE_LABELS } from '../../lib/onboarding/config';
import { getExplanationReasons } from '../../lib/onboarding/recommendation';

interface RecommendationCardProps {
  item: RecommendationItemDto;
}

const ELIGIBILITY_LABELS: Record<string, string> = {
  [PropertyEligibility.STUDENTS_ONLY]: 'Students Only',
  [PropertyEligibility.FAMILIES_ONLY]: 'Families Only',
  [PropertyEligibility.JOB_HOLDERS_ONLY]: 'Working Professionals',
  [PropertyEligibility.SHORT_STAY_ONLY]: 'Short Stay Eligible',
};

export default function RecommendationCard({ item }: RecommendationCardProps) {
  const prop = item.property;
  const reasons = getExplanationReasons(item);
  if (reasons.length === 0) {
    return null;
  }

  const primaryImg =
    prop.images?.find((img) => img.isPrimary)?.url ||
    prop.images?.[0]?.url ||
    '/placeholder-property.svg';
  const localityDisplay = prop.localityName || prop.locality?.name || 'Peshawar';
  const isShortStay = Boolean(prop.supportsShortStay && prop.dailyRentPkr);
  const priceDisplay = isShortStay
    ? `PKR ${(prop.dailyRentPkr || 0).toLocaleString()} / night`
    : `PKR ${(prop.monthlyRentPkr || 0).toLocaleString()} / month`;

  return (
    <article className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs hover:border-peshawar-600 transition-colors flex flex-col justify-between">
      <div>
        <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
          <img
            src={primaryImg}
            alt={prop.title}
            loading="lazy"
            className="w-full h-full object-cover"
          />
          <span className="absolute top-2.5 left-2.5 bg-navy-900/90 text-white text-[11px] font-bold px-2.5 py-1 rounded-sm">
            {ELIGIBILITY_LABELS[prop.eligibility] || 'Verified Eligibility'}
          </span>
          {prop.landlord?.isVerified && (
            <span className="absolute top-2.5 right-2.5 bg-peshawar-700 text-white text-[11px] font-bold px-2.5 py-1 rounded-sm">
              Verified landlord
            </span>
          )}
        </div>

        <div className="p-4">
          <p className="text-xs font-semibold text-peshawar-800">{localityDisplay}</p>
          <h3 className="text-base font-bold text-navy-900 mt-1 line-clamp-2">{prop.title}</h3>
          <p className="text-sm font-extrabold text-navy-900 mt-2">{priceDisplay}</p>

          <p className="text-xs text-slate-600 mt-1">
            {PROPERTY_TYPE_LABELS[prop.propertyType] || prop.propertyType} • {prop.bedrooms} bed •{' '}
            {prop.bathrooms} bath
          </p>

          <div className="mt-3 pt-3 border-t border-slate-100">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Why recommended
            </p>
            <ul className="space-y-1">
              {reasons.slice(0, 4).map((reason) => (
                <li
                  key={reason}
                  className="text-xs text-slate-700 bg-peshawar-50/70 border border-peshawar-100 rounded-sm px-2 py-1"
                >
                  {reason}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="px-4 pb-4">
        <Link
          href={`/properties/${prop.id}`}
          className="w-full text-center bg-navy-900 hover:bg-peshawar-700 text-white text-xs font-bold py-2.5 rounded-md min-h-[40px] flex items-center justify-center"
        >
          View property details
        </Link>
      </div>
    </article>
  );
}
