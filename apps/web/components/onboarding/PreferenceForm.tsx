'use client';

import React, { useMemo, useState } from 'react';
import {
  JOB_HOLDER_PROPERTY_TYPES,
  OnboardingPreferencesRequestDto,
  PropertyType,
  SHORT_STAY_PROPERTY_TYPES,
  TenantType,
} from '@rental-peshawar/shared-types';
import {
  AMENITY_OPTIONS,
  CATEGORY_SPECIFIC_FIELDS,
  PESHAWAR_ONBOARDING_LOCALITIES,
  PROPERTY_TYPE_LABELS,
} from '../../lib/onboarding/config';
import { OnboardingDraftState } from '../../lib/onboarding/personalization';
import { getTodayDateIso, validatePreferenceStage } from '../../lib/onboarding/validation';
import ConsentNotice from './ConsentNotice';

interface PreferenceFormProps {
  draft: OnboardingDraftState;
  onSavePreferences: (payload: OnboardingPreferencesRequestDto) => Promise<void>;
  onSkipOptional: () => void;
  onDraftChange: (patch: Partial<OnboardingDraftState>) => void;
  loading?: boolean;
}

const STAGES = [
  { id: 1, title: 'Location and budget' },
  { id: 2, title: 'Property type and occupancy' },
  { id: 3, title: 'Category-specific requirements' },
  { id: 4, title: 'Amenities and contact preference' },
];

export default function PreferenceForm({
  draft,
  onSavePreferences,
  onSkipOptional,
  onDraftChange,
  loading = false,
}: PreferenceFormProps) {
  const [stage, setStage] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const today = getTodayDateIso();

  const category = draft.renterCategory || TenantType.STUDENT;

  const allowedPropertyTypes = useMemo<PropertyType[]>(() => {
    if (category === TenantType.STUDENT) {
      return [
        PropertyType.SINGLE_ROOM,
        PropertyType.SHARED_ROOM,
        PropertyType.HOSTEL,
        PropertyType.PORTION,
        PropertyType.APARTMENT,
      ];
    }
    if (category === TenantType.FAMILY) {
      return [
        PropertyType.HOUSE,
        PropertyType.PORTION,
        PropertyType.APARTMENT,
        PropertyType.RESIDENTIAL_UNIT,
      ];
    }
    if (category === TenantType.JOB_HOLDER) {
      return [...JOB_HOLDER_PROPERTY_TYPES];
    }
    return [...SHORT_STAY_PROPERTY_TYPES];
  }, [category]);

  const categoryFieldsForStage2 = useMemo(
    () =>
      (CATEGORY_SPECIFIC_FIELDS[category] || []).filter(
        (field) => field.stage === 'property_occupancy',
      ),
    [category],
  );

  const categoryFieldsForStage3 = useMemo(
    () =>
      (CATEGORY_SPECIFIC_FIELDS[category] || []).filter(
        (field) => field.stage === 'category_specific',
      ),
    [category],
  );

  const toggleLocality = (localityId: string) => {
    const exists = draft.preferredLocalities.includes(localityId);
    const next = exists
      ? draft.preferredLocalities.filter((id) => id !== localityId)
      : [...draft.preferredLocalities, localityId];
    onDraftChange({ preferredLocalities: next });
  };

  const toggleAmenity = (code: string) => {
    const exists = draft.requiredAmenities.includes(code);
    const next = exists
      ? draft.requiredAmenities.filter((c) => c !== code)
      : [...draft.requiredAmenities, code];
    onDraftChange({ requiredAmenities: next });
  };

  const updateCategoryField = (key: string, value: string | number | boolean) => {
    const nextDetails = { ...draft.categoryDetails };
    if (value === '' || value === false) {
      delete nextDetails[key];
    } else {
      nextDetails[key] = value;
    }
    onDraftChange({ categoryDetails: nextDetails });
  };

  const buildPayload = (): OnboardingPreferencesRequestDto => ({
    consentGranted: draft.consentGranted,
    preferredLocalities:
      draft.preferredLocalities.length > 0 ? draft.preferredLocalities : undefined,
    maxMonthlyRentPkr: draft.maxMonthlyRentPkr,
    maxNightlyBudgetPkr: draft.maxNightlyBudgetPkr,
    maxTotalStayBudgetPkr: draft.maxTotalStayBudgetPkr,
    maxSecurityDepositPkr: draft.maxSecurityDepositPkr,
    preferredPropertyType: draft.preferredPropertyType || undefined,
    minBedrooms: draft.minBedrooms,
    furnishingPreference: draft.furnishingPreference,
    requiredAmenities: draft.requiredAmenities.length > 0 ? draft.requiredAmenities : undefined,
    moveInDate: draft.moveInDate || undefined,
    maxDistanceKm: draft.maxDistanceKm,
    requiresPublicTransport: draft.requiresPublicTransport || undefined,
    requiresParking: draft.requiresParking || undefined,
    petPolicyPreference: draft.petPolicyPreference || undefined,
    requiresAccessibility: draft.requiresAccessibility || undefined,
    occupantsCount: draft.occupantsCount,
    preferredContactMethod: draft.preferredContactMethod,
    categoryDetails:
      Object.keys(draft.categoryDetails).length > 0 ? draft.categoryDetails : undefined,
  });

  const handleNextStage = () => {
    const stageErrors = validatePreferenceStage({
      stage,
      category,
      consentGranted: draft.consentGranted,
      preferredLocalities: draft.preferredLocalities,
      maxMonthlyRentPkr: draft.maxMonthlyRentPkr,
      maxNightlyBudgetPkr: draft.maxNightlyBudgetPkr,
      maxSecurityDepositPkr: draft.maxSecurityDepositPkr,
      moveInDate: draft.moveInDate,
      occupantsCount: draft.occupantsCount,
    });
    if (Object.keys(stageErrors).length > 0) {
      setErrors(stageErrors);
      return;
    }
    setErrors({});
    setStage((prev) => Math.min(STAGES.length, prev + 1));
  };

  const handleSubmitAll = async (e: React.FormEvent) => {
    e.preventDefault();
    const stageErrors = validatePreferenceStage({
      stage,
      category,
      consentGranted: draft.consentGranted,
      preferredLocalities: draft.preferredLocalities,
      maxMonthlyRentPkr: draft.maxMonthlyRentPkr,
      maxNightlyBudgetPkr: draft.maxNightlyBudgetPkr,
      maxSecurityDepositPkr: draft.maxSecurityDepositPkr,
      moveInDate: draft.moveInDate,
      occupantsCount: draft.occupantsCount,
    });
    if (Object.keys(stageErrors).length > 0) {
      setErrors(stageErrors);
      return;
    }

    try {
      setErrors({});
      setSubmitError(null);
      await onSavePreferences(buildPayload());
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to save preferences.');
    }
  };

  const renderCategoryField = (field: (typeof CATEGORY_SPECIFIC_FIELDS)[TenantType][number]) => {
    const rawValue = draft.categoryDetails[field.key];
    const inputId = `cat-field-${field.key}`;

    if (field.type === 'boolean') {
      return (
        <div key={field.key} className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/70">
          <div className="flex items-start gap-3">
            <input
              id={inputId}
              type="checkbox"
              checked={Boolean(rawValue)}
              onChange={(e) => updateCategoryField(field.key, e.target.checked)}
              className="mt-1 h-4 w-4 rounded-sm border-slate-400 text-peshawar-700"
            />
            <div>
              <label
                htmlFor={inputId}
                className="block text-sm font-bold text-navy-900 cursor-pointer"
              >
                {field.label}
              </label>
              <p className="text-xs text-slate-600 mt-0.5">{field.helperText}</p>
            </div>
          </div>
        </div>
      );
    }

    if (field.type === 'select') {
      return (
        <div key={field.key}>
          <label htmlFor={inputId} className="block text-xs font-bold text-navy-900 mb-1">
            {field.label}
          </label>
          <p className="text-xs text-slate-500 mb-1.5">{field.helperText}</p>
          <select
            id={inputId}
            value={typeof rawValue === 'string' ? rawValue : ''}
            onChange={(e) => updateCategoryField(field.key, e.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-navy-900 bg-white min-h-[42px]"
          >
            <option value="">Optional — no preference</option>
            {(field.options || []).map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      );
    }

    return (
      <div key={field.key}>
        <label htmlFor={inputId} className="block text-xs font-bold text-navy-900 mb-1">
          {field.label}
        </label>
        <p className="text-xs text-slate-500 mb-1.5">{field.helperText}</p>
        <input
          id={inputId}
          type={field.type === 'number' ? 'number' : 'text'}
          min={field.type === 'number' ? 0 : undefined}
          max={field.type === 'number' ? 20 : undefined}
          value={rawValue !== undefined ? String(rawValue) : ''}
          placeholder={field.example || ''}
          onChange={(e) => {
            if (field.type === 'number') {
              const val = e.target.value;
              updateCategoryField(field.key, val === '' ? '' : Number(val));
            } else {
              updateCategoryField(field.key, e.target.value);
            }
          }}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-navy-900 bg-white min-h-[42px]"
        />
      </div>
    );
  };

  return (
    <form
      onSubmit={handleSubmitAll}
      aria-labelledby="preference-form-heading"
      className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-sm space-y-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 id="preference-form-heading" className="text-2xl font-extrabold text-navy-900">
            Personalize your search preferences
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            All preference fields below are optional. Complete only what matters to you, or skip
            optional questions at any point.
          </p>
        </div>
        <button
          type="button"
          onClick={onSkipOptional}
          className="text-xs font-bold text-navy-700 hover:text-peshawar-700 border border-slate-300 rounded-md px-3 py-2 min-h-[40px]"
        >
          Skip optional steps
        </button>
      </div>

      {/* Stage Navigation Tabs */}
      <nav
        aria-label="Preference disclosure stages"
        className="grid grid-cols-2 sm:grid-cols-4 gap-2"
      >
        {STAGES.map((item) => {
          const active = stage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setErrors({});
                setStage(item.id);
              }}
              aria-current={active ? 'step' : undefined}
              className={`text-left p-2.5 rounded-md border text-xs font-semibold min-h-[44px] ${
                active
                  ? 'border-peshawar-700 bg-peshawar-50 text-peshawar-900'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
              }`}
            >
              <span className="block text-[10px] uppercase tracking-wider text-slate-500">
                Part {item.id}
              </span>
              {item.title}
            </button>
          );
        })}
      </nav>

      {/* Consent Notice */}
      <ConsentNotice
        granted={draft.consentGranted}
        onChange={(granted) => {
          onDraftChange({ consentGranted: granted });
          setErrors((prev) => {
            const next = { ...prev };
            delete next['consent'];
            return next;
          });
        }}
        error={errors['consent']}
      />

      {/* Stage 1: Location & Budget */}
      {stage === 1 && (
        <div className="space-y-6">
          <div>
            <p className="text-sm font-bold text-navy-900">
              Preferred locality or areas in Peshawar
            </p>
            <p className="text-xs text-slate-600 mb-3">
              Select one or more Peshawar localities to prioritize nearby results.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {PESHAWAR_ONBOARDING_LOCALITIES.map((loc) => {
                const selected = draft.preferredLocalities.includes(loc.id);
                return (
                  <label
                    key={loc.id}
                    className={`flex items-center gap-2.5 p-3 rounded-md border cursor-pointer text-sm ${
                      selected
                        ? 'border-peshawar-700 bg-peshawar-50 font-semibold text-navy-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleLocality(loc.id)}
                      className="h-4 w-4 rounded-sm border-slate-400 text-peshawar-700"
                    />
                    <span>{loc.name}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {category === TenantType.SHORT_STAY ? (
              <>
                <div>
                  <label
                    htmlFor="pref-nightly-budget"
                    className="block text-xs font-bold text-navy-900 mb-1"
                  >
                    Maximum nightly budget (PKR)
                  </label>
                  <p className="text-xs text-slate-500 mb-1.5">Example: 5000</p>
                  <input
                    id="pref-nightly-budget"
                    type="number"
                    min={500}
                    max={150000}
                    value={draft.maxNightlyBudgetPkr ?? ''}
                    onChange={(e) =>
                      onDraftChange({
                        maxNightlyBudgetPkr: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    placeholder="e.g. 5000"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-navy-900 min-h-[42px]"
                  />
                  {errors['maxNightlyBudgetPkr'] && (
                    <p role="alert" className="text-xs font-semibold text-red-700 mt-1">
                      {errors['maxNightlyBudgetPkr']}
                    </p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="pref-total-stay-budget"
                    className="block text-xs font-bold text-navy-900 mb-1"
                  >
                    Total stay budget (PKR)
                  </label>
                  <p className="text-xs text-slate-500 mb-1.5">
                    Optional total ceiling across all nights.
                  </p>
                  <input
                    id="pref-total-stay-budget"
                    type="number"
                    min={500}
                    max={2000000}
                    value={draft.maxTotalStayBudgetPkr ?? ''}
                    onChange={(e) =>
                      onDraftChange({
                        maxTotalStayBudgetPkr: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    placeholder="e.g. 25000"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-navy-900 min-h-[42px]"
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label
                    htmlFor="pref-monthly-rent"
                    className="block text-xs font-bold text-navy-900 mb-1"
                  >
                    Maximum monthly rent (PKR)
                  </label>
                  <p className="text-xs text-slate-500 mb-1.5">Example: 35000</p>
                  <input
                    id="pref-monthly-rent"
                    type="number"
                    min={1000}
                    max={1000000}
                    value={draft.maxMonthlyRentPkr ?? ''}
                    onChange={(e) =>
                      onDraftChange({
                        maxMonthlyRentPkr: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    placeholder="e.g. 35000"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-navy-900 min-h-[42px]"
                  />
                  {errors['maxMonthlyRentPkr'] && (
                    <p role="alert" className="text-xs font-semibold text-red-700 mt-1">
                      {errors['maxMonthlyRentPkr']}
                    </p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="pref-security-deposit"
                    className="block text-xs font-bold text-navy-900 mb-1"
                  >
                    Maximum security deposit (PKR)
                  </label>
                  <p className="text-xs text-slate-500 mb-1.5">
                    Optional refundable security ceiling.
                  </p>
                  <input
                    id="pref-security-deposit"
                    type="number"
                    min={0}
                    max={2000000}
                    value={draft.maxSecurityDepositPkr ?? ''}
                    onChange={(e) =>
                      onDraftChange({
                        maxSecurityDepositPkr: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    placeholder="e.g. 50000"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-navy-900 min-h-[42px]"
                  />
                  {errors['maxSecurityDepositPkr'] && (
                    <p role="alert" className="text-xs font-semibold text-red-700 mt-1">
                      {errors['maxSecurityDepositPkr']}
                    </p>
                  )}
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="pref-distance-km"
                className="block text-xs font-bold text-navy-900 mb-1"
              >
                Maximum distance from work, campus, hospital, or venue (km)
              </label>
              <p className="text-xs text-slate-500 mb-1.5">
                Optional radius preference (1 to 30 km).
              </p>
              <input
                id="pref-distance-km"
                type="number"
                min={1}
                max={30}
                value={draft.maxDistanceKm ?? ''}
                onChange={(e) =>
                  onDraftChange({
                    maxDistanceKm: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                placeholder="e.g. 5"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-navy-900 min-h-[42px]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Stage 2: Property Type & Occupancy */}
      {stage === 2 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="pref-property-type"
              className="block text-xs font-bold text-navy-900 mb-1"
            >
              Preferred property type
            </label>
            <p className="text-xs text-slate-500 mb-1.5">
              Filtered for your selected renter category.
            </p>
            <select
              id="pref-property-type"
              value={draft.preferredPropertyType || ''}
              onChange={(e) =>
                onDraftChange({ preferredPropertyType: e.target.value || undefined })
              }
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-navy-900 bg-white min-h-[42px]"
            >
              <option value="">Any eligible property type</option>
              {allowedPropertyTypes.map((pt) => (
                <option key={pt} value={pt}>
                  {PROPERTY_TYPE_LABELS[pt] || pt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pref-bedrooms" className="block text-xs font-bold text-navy-900 mb-1">
              Minimum number of bedrooms
            </label>
            <p className="text-xs text-slate-500 mb-1.5">Example: 2</p>
            <input
              id="pref-bedrooms"
              type="number"
              min={1}
              max={10}
              value={draft.minBedrooms ?? ''}
              onChange={(e) =>
                onDraftChange({ minBedrooms: e.target.value ? Number(e.target.value) : undefined })
              }
              placeholder="e.g. 2"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-navy-900 min-h-[42px]"
            />
          </div>

          <div>
            <label htmlFor="pref-furnishing" className="block text-xs font-bold text-navy-900 mb-1">
              Furnishing preference
            </label>
            <p className="text-xs text-slate-500 mb-1.5">Optional furnishing condition.</p>
            <select
              id="pref-furnishing"
              value={draft.furnishingPreference || ''}
              onChange={(e) =>
                onDraftChange({
                  furnishingPreference: (e.target.value || undefined) as
                    'Furnished' | 'Semi-Furnished' | 'Unfurnished' | undefined,
                })
              }
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-navy-900 bg-white min-h-[42px]"
            >
              <option value="">Any furnishing</option>
              <option value="Furnished">Furnished</option>
              <option value="Semi-Furnished">Semi-Furnished</option>
              <option value="Unfurnished">Unfurnished</option>
            </select>
          </div>

          <div>
            <label htmlFor="pref-occupants" className="block text-xs font-bold text-navy-900 mb-1">
              {category === TenantType.SHORT_STAY
                ? 'Number of guests'
                : category === TenantType.FAMILY
                  ? 'Family members count'
                  : 'Number of occupants'}
            </label>
            <p className="text-xs text-slate-500 mb-1.5">Used to match safe maximum occupancy.</p>
            <input
              id="pref-occupants"
              type="number"
              min={1}
              max={20}
              value={draft.occupantsCount ?? ''}
              onChange={(e) =>
                onDraftChange({
                  occupantsCount: e.target.value ? Number(e.target.value) : undefined,
                })
              }
              placeholder="e.g. 2"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-navy-900 min-h-[42px]"
            />
            {errors['occupantsCount'] && (
              <p role="alert" className="text-xs font-semibold text-red-700 mt-1">
                {errors['occupantsCount']}
              </p>
            )}
          </div>

          {category !== TenantType.SHORT_STAY && (
            <div>
              <label htmlFor="pref-movein" className="block text-xs font-bold text-navy-900 mb-1">
                Preferred move-in date
              </label>
              <p className="text-xs text-slate-500 mb-1.5">Must be today or later.</p>
              <input
                id="pref-movein"
                type="date"
                min={today}
                value={draft.moveInDate || ''}
                onChange={(e) => onDraftChange({ moveInDate: e.target.value || undefined })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-navy-900 min-h-[42px]"
              />
              {errors['moveInDate'] && (
                <p role="alert" className="text-xs font-semibold text-red-700 mt-1">
                  {errors['moveInDate']}
                </p>
              )}
            </div>
          )}

          {categoryFieldsForStage2.map(renderCategoryField)}
        </div>
      )}

      {/* Stage 3: Category Specific */}
      {stage === 3 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {categoryFieldsForStage3.map(renderCategoryField)}
        </div>
      )}

      {/* Stage 4: Amenities, Accessibility, Transport & Contact */}
      {stage === 4 && (
        <div className="space-y-6">
          <div>
            <p className="text-sm font-bold text-navy-900">Required amenities</p>
            <p className="text-xs text-slate-600 mb-3">
              Selected amenities strictly filter results unless you broaden filters later.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {AMENITY_OPTIONS.map((am) => {
                const selected = draft.requiredAmenities.includes(am.code);
                return (
                  <label
                    key={am.code}
                    className={`flex items-center gap-2.5 p-3 rounded-md border cursor-pointer text-sm ${
                      selected
                        ? 'border-peshawar-700 bg-peshawar-50 font-semibold text-navy-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleAmenity(am.code)}
                      className="h-4 w-4 rounded-sm border-slate-400 text-peshawar-700"
                    />
                    <span>{am.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="flex items-start gap-2.5 p-3.5 border border-slate-200 rounded-lg cursor-pointer bg-slate-50/70">
              <input
                type="checkbox"
                checked={Boolean(draft.requiresPublicTransport)}
                onChange={(e) => onDraftChange({ requiresPublicTransport: e.target.checked })}
                className="mt-0.5 h-4 w-4 text-peshawar-700 rounded-sm"
              />
              <span className="text-xs font-bold text-navy-900">
                Public transport / BRT access required
              </span>
            </label>

            <label className="flex items-start gap-2.5 p-3.5 border border-slate-200 rounded-lg cursor-pointer bg-slate-50/70">
              <input
                type="checkbox"
                checked={Boolean(draft.requiresParking)}
                onChange={(e) => onDraftChange({ requiresParking: e.target.checked })}
                className="mt-0.5 h-4 w-4 text-peshawar-700 rounded-sm"
              />
              <span className="text-xs font-bold text-navy-900">Parking space required</span>
            </label>

            <label className="flex items-start gap-2.5 p-3.5 border border-slate-200 rounded-lg cursor-pointer bg-slate-50/70">
              <input
                type="checkbox"
                checked={Boolean(draft.requiresAccessibility)}
                onChange={(e) => onDraftChange({ requiresAccessibility: e.target.checked })}
                className="mt-0.5 h-4 w-4 text-peshawar-700 rounded-sm"
              />
              <span className="text-xs font-bold text-navy-900">
                Accessibility / step-free access required
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="pref-pet-policy"
                className="block text-xs font-bold text-navy-900 mb-1"
              >
                Pet policy requirement
              </label>
              <select
                id="pref-pet-policy"
                value={draft.petPolicyPreference || ''}
                onChange={(e) =>
                  onDraftChange({ petPolicyPreference: e.target.value || undefined })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-navy-900 bg-white min-h-[42px]"
              >
                <option value="">No pet requirement</option>
                <option value="PETS_ALLOWED">Pets allowed</option>
                <option value="NO_PETS">Pet-free building only</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="pref-contact-method"
                className="block text-xs font-bold text-navy-900 mb-1"
              >
                Preferred contact method
              </label>
              <select
                id="pref-contact-method"
                value={draft.preferredContactMethod || ''}
                onChange={(e) =>
                  onDraftChange({
                    preferredContactMethod: (e.target.value || undefined) as
                      'PHONE' | 'WHATSAPP' | 'IN_APP' | undefined,
                  })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-navy-900 bg-white min-h-[42px]"
              >
                <option value="">Choose when inquiring</option>
                <option value="IN_APP">In-app inquiry messaging</option>
                <option value="WHATSAPP">WhatsApp message</option>
                <option value="PHONE">Direct phone call</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {submitError && (
        <p role="alert" className="text-sm font-semibold text-red-700">
          {submitError}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
        <div>
          {stage > 1 && (
            <button
              type="button"
              onClick={() => {
                setErrors({});
                setStage((prev) => Math.max(1, prev - 1));
              }}
              className="border border-slate-300 text-navy-900 hover:bg-slate-50 font-semibold text-sm px-5 py-2.5 rounded-lg min-h-[44px]"
            >
              Previous section
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          {stage < STAGES.length ? (
            <button
              type="button"
              onClick={handleNextStage}
              className="bg-peshawar-700 hover:bg-peshawar-800 text-white font-bold text-sm px-6 py-2.5 rounded-lg min-h-[44px]"
            >
              Save and continue
            </button>
          ) : (
            <button
              type="submit"
              disabled={loading}
              data-testid="save-preferences-submit"
              className="bg-peshawar-700 hover:bg-peshawar-800 text-white font-bold text-sm px-6 py-2.5 rounded-lg min-h-[44px] disabled:opacity-60"
            >
              {loading ? 'Saving preferences...' : 'Review preferences and view matches'}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
