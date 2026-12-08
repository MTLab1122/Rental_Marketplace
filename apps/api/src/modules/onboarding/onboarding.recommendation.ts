import { Injectable } from '@nestjs/common';
import {
  GenderAccommodationPreference,
  PropertyEligibility,
  RecommendationItemDto,
  RecommendationReason,
  RecommendationType,
  TenantType,
} from '@rental-peshawar/shared-types';
import { CandidatePropertyRecord } from './onboarding.constants';
import { StoredPreferenceState } from './onboarding.repository';
import { isGenderPolicyCompatible } from './onboarding.validation';

export interface RecommendationFactorBreakdown {
  factor: string;
  weight: number;
  detail: string;
}

@Injectable()
export class OnboardingRecommendationService {
  /**
   * Transparent, explainable weighted recommender enforcing all non-negotiable
   * eligibility, gender accommodation, short-stay duration/dates/reason, budget,
   * occupancy, accessibility, and required amenity rules.
   */
  recommend(
    candidates: CandidatePropertyRecord[],
    prefs: StoredPreferenceState,
    options: { limit?: number; broadenFilters?: boolean } = {},
  ): RecommendationItemDto[] {
    const limit = options.limit ?? 12;
    const broaden = Boolean(options.broadenFilters);
    const category = prefs.renterCategory;

    if (!category) {
      return [];
    }

    const ranked: Array<{ item: RecommendationItemDto; internalRank: number }> = [];

    for (const prop of candidates) {
      // 1. Moderation & availability hard gate
      if (prop.status !== 'APPROVED' || !prop.isAvailable || !prop.locality.isActive) {
        continue;
      }

      // 2. Strict Category Eligibility Segregation (NEVER bypassed by broadenFilters)
      if (
        category === TenantType.STUDENT &&
        prop.eligibility !== PropertyEligibility.STUDENTS_ONLY
      ) {
        continue;
      }
      if (
        category === TenantType.FAMILY &&
        prop.eligibility !== PropertyEligibility.FAMILIES_ONLY
      ) {
        continue;
      }
      if (
        category === TenantType.JOB_HOLDER &&
        prop.eligibility !== PropertyEligibility.JOB_HOLDERS_ONLY
      ) {
        continue;
      }
      if (
        category === TenantType.SHORT_STAY &&
        !prop.supportsShortStay &&
        prop.eligibility !== PropertyEligibility.SHORT_STAY_ONLY
      ) {
        continue;
      }

      // 3. Strict Job Holder Gender Accommodation Gate (NEVER bypassed)
      if (
        category === TenantType.JOB_HOLDER &&
        prefs.genderPreference &&
        !isGenderPolicyCompatible(prefs.genderPreference, prop.genderPolicy)
      ) {
        continue;
      }

      // 4. Strict Short-Stay Duration, Reason & Date Availability Gates (NEVER bypassed)
      if (category === TenantType.SHORT_STAY) {
        const nights = prefs.stayNights ?? 1;
        if (prop.minStayDays && nights < prop.minStayDays) continue;
        if (prop.maxStayDays && nights > prop.maxStayDays) continue;

        if (
          prefs.shortStayReason &&
          prop.allowedStayReasons &&
          prop.allowedStayReasons.length > 0 &&
          !prop.allowedStayReasons.includes(prefs.shortStayReason)
        ) {
          continue;
        }

        if (prefs.stayStartDate && prefs.stayEndDate && prop.bookedDateRanges?.length) {
          const overlaps = prop.bookedDateRanges.some(
            (range) => prefs.stayStartDate! < range.endDate && prefs.stayEndDate! > range.startDate,
          );
          if (overlaps) continue;
        }
      }

      // 5. Hard preference gates unless user explicitly broadens filters
      if (!broaden) {
        if (
          prefs.maxMonthlyRentPkr !== undefined &&
          prefs.maxMonthlyRentPkr !== null &&
          category !== TenantType.SHORT_STAY &&
          prop.monthlyRentPkr > prefs.maxMonthlyRentPkr
        ) {
          continue;
        }
        if (
          category === TenantType.SHORT_STAY &&
          prefs.maxNightlyBudgetPkr !== undefined &&
          prefs.maxNightlyBudgetPkr !== null &&
          prop.dailyRentPkr &&
          prop.dailyRentPkr > prefs.maxNightlyBudgetPkr
        ) {
          continue;
        }
        if (prefs.occupantsCount && prop.maxOccupancy && prop.maxOccupancy < prefs.occupantsCount) {
          continue;
        }
        if (prefs.requiresAccessibility && !prop.isAccessible) {
          continue;
        }
        if (prefs.requiresParking && !prop.parkingAvailable) {
          continue;
        }
        if (prefs.requiredAmenities && prefs.requiredAmenities.length > 0) {
          const propCodes = new Set(prop.amenities.map((a) => a.code.toUpperCase()));
          const missing = prefs.requiredAmenities.some((req) => {
            const upper = req.toUpperCase();
            if (upper === 'WIFI' || upper === 'HIGH_SPEED_WIFI')
              return !prop.hasWifi && !propCodes.has('HIGH_SPEED_WIFI');
            if (upper === 'PARKING' || upper === 'CAR_PARKING')
              return !prop.parkingAvailable && !propCodes.has('CAR_PARKING');
            if (upper === 'LAUNDRY') return !prop.hasLaundry;
            if (upper === 'KITCHEN' || upper === 'KITCHEN_GAS')
              return !prop.hasKitchen && !propCodes.has('KITCHEN_GAS');
            if (upper === 'MESS') return !prop.hasMess;
            if (upper === 'WORKSPACE') return !prop.hasWorkspace;
            return !propCodes.has(upper);
          });
          if (missing) continue;
        }
      }

      // 6. Deterministic Transparent Weighted Factors
      const matchedFactors: RecommendationFactorBreakdown[] = [];
      const reasons: string[] = [];

      // Factor 1: Eligibility match
      matchedFactors.push({
        factor: 'eligibility',
        weight: 20,
        detail: `Eligible for ${category.replace('_', ' ').toLowerCase()}`,
      });

      // Factor 2: Stay purpose / gender policy / family-friendly
      if (category === TenantType.SHORT_STAY) {
        matchedFactors.push({
          factor: 'stay_purpose',
          weight: 18,
          detail: 'Supports short stays and matches your selected dates',
        });
        reasons.push('Supports short stays');
        if (prefs.stayStartDate && prefs.stayEndDate) {
          reasons.push('Matches your selected dates');
        }
      } else if (category === TenantType.FAMILY && prop.familyFriendly) {
        matchedFactors.push({
          factor: 'family_friendly',
          weight: 15,
          detail: 'Verified family-friendly property',
        });
        reasons.push('Family-friendly property');
      } else if (
        category === TenantType.JOB_HOLDER &&
        prefs.genderPreference === GenderAccommodationPreference.FEMALE_ONLY
      ) {
        matchedFactors.push({
          factor: 'gender_accommodation',
          weight: 16,
          detail: 'Female-only accommodation',
        });
        reasons.push('Female-only accommodation');
      } else if (
        category === TenantType.JOB_HOLDER &&
        prefs.genderPreference === GenderAccommodationPreference.MALE_ONLY
      ) {
        matchedFactors.push({
          factor: 'gender_accommodation',
          weight: 16,
          detail: 'Male-only accommodation',
        });
        reasons.push('Male-only accommodation');
      }

      // Factor 3: Budget match
      if (
        category !== TenantType.SHORT_STAY &&
        prefs.maxMonthlyRentPkr &&
        prop.monthlyRentPkr <= prefs.maxMonthlyRentPkr
      ) {
        matchedFactors.push({
          factor: 'budget',
          weight: 15,
          detail:
            category === TenantType.STUDENT
              ? 'Matches your student budget'
              : 'Matches your monthly budget',
        });
        reasons.push(
          category === TenantType.STUDENT
            ? 'Matches your student budget'
            : 'Matches your monthly budget',
        );
      } else if (
        category === TenantType.SHORT_STAY &&
        prefs.maxNightlyBudgetPkr &&
        prop.dailyRentPkr &&
        prop.dailyRentPkr <= prefs.maxNightlyBudgetPkr
      ) {
        matchedFactors.push({
          factor: 'budget',
          weight: 15,
          detail: 'Matches your nightly budget',
        });
        reasons.push('Matches your nightly budget');
      }

      // Factor 4: Locality match
      if (
        prefs.preferredLocalities &&
        prefs.preferredLocalities.some(
          (loc) =>
            loc.toLowerCase() === prop.locality.id.toLowerCase() ||
            loc.toLowerCase() === prop.locality.slug.toLowerCase() ||
            loc.toLowerCase() === prop.locality.name.toLowerCase(),
        )
      ) {
        matchedFactors.push({
          factor: 'locality',
          weight: 15,
          detail: `Within your selected locality (${prop.locality.name})`,
        });
        reasons.push('Within your selected locality');
      }

      // Factor 5: Distance / proximity (e.g. university/workplace/hospital via locality or note)
      if (
        category === TenantType.STUDENT &&
        (prop.locality.slug === 'university-town' ||
          prop.locality.slug === 'university-road' ||
          prop.studyFriendly)
      ) {
        matchedFactors.push({
          factor: 'proximity',
          weight: 10,
          detail: 'Close to Peshawar universities & transit',
        });
        reasons.push('Close to your selected university');
      } else if (prop.publicTransportNearby && prefs.requiresPublicTransport) {
        matchedFactors.push({
          factor: 'transport',
          weight: 10,
          detail: 'BRT / public transport accessible',
        });
        reasons.push('Near Peshawar BRT & public transport');
      }

      // Factor 6: Property type & bedroom/occupancy match
      if (prefs.preferredPropertyType && prop.propertyType === prefs.preferredPropertyType) {
        matchedFactors.push({
          factor: 'property_type',
          weight: 10,
          detail: `Matches ${prop.propertyType.replace('_', ' ').toLowerCase()}`,
        });
      }
      if (prefs.minBedrooms && prop.bedrooms >= prefs.minBedrooms) {
        matchedFactors.push({
          factor: 'bedrooms',
          weight: 8,
          detail: `Provides ${prop.bedrooms} bedrooms`,
        });
      }

      // Factor 7: Amenity & accessibility match
      if (prefs.requiresAccessibility && prop.isAccessible) {
        matchedFactors.push({
          factor: 'accessibility',
          weight: 8,
          detail: 'Step-free / accessible accommodation',
        });
        reasons.push('Accessible accommodation');
      }
      if (prefs.requiresParking && prop.parkingAvailable) {
        matchedFactors.push({
          factor: 'parking',
          weight: 6,
          detail: 'Dedicated parking available',
        });
      }

      // Factor 8: Verification status
      if (prop.landlord.isVerified) {
        matchedFactors.push({
          factor: 'verification',
          weight: 6,
          detail: 'Verified landlord',
        });
        reasons.push('Verified landlord');
      }

      // Factor 9: Listing freshness
      const ageDays = Math.max(0, (Date.now() - prop.createdAt.getTime()) / 86400000);
      if (ageDays <= 7) {
        matchedFactors.push({
          factor: 'freshness',
          weight: 3,
          detail: 'Recently verified listing',
        });
      }

      // Factor 10: Landlord response rate
      if (prop.landlord.responseRatePercent && prop.landlord.responseRatePercent >= 85) {
        matchedFactors.push({
          factor: 'landlord_response_rate',
          weight: 3,
          detail: 'Responsive verified landlord',
        });
      }

      // Factor 11: Real review quality (only when genuine reviews exist)
      if (
        prop.reviewStats &&
        prop.reviewStats.totalReviews > 0 &&
        prop.reviewStats.averageRating !== null &&
        prop.reviewStats.averageRating >= 4
      ) {
        matchedFactors.push({
          factor: 'review_quality',
          weight: 2,
          detail: 'Verified positive tenant reviews',
        });
      }

      // Factor 12: Report penalty
      const reportPenalty = (prop.activeReportCount || 0) * 10;
      const internalRank = matchedFactors.reduce((sum, f) => sum + f.weight, 0) - reportPenalty;

      // Never return a recommendation without at least one concrete explainable reason
      if (reasons.length === 0) {
        continue;
      }

      const publicProperty = {
        id: prop.id,
        title: prop.title,
        slug: prop.slug,
        description: prop.description,
        eligibility: prop.eligibility,
        propertyType: prop.propertyType,
        monthlyRentPkr: prop.monthlyRentPkr,
        dailyRentPkr: prop.dailyRentPkr ?? null,
        weeklyRentPkr: prop.weeklyRentPkr ?? null,
        securityDepositPkr: prop.securityDepositPkr,
        bedrooms: prop.bedrooms,
        bathrooms: prop.bathrooms,
        areaSqFt: prop.areaSqFt ?? null,
        furnishing: prop.furnishing ?? null,
        genderPolicy: prop.genderPolicy ?? null,
        supportsShortStay: prop.supportsShortStay,
        minStayDays: prop.minStayDays ?? null,
        maxStayDays: prop.maxStayDays ?? null,
        isAccessible: prop.isAccessible,
        parkingAvailable: prop.parkingAvailable,
        addressNote: prop.addressNote ?? null,
        locality: {
          id: prop.locality.id,
          name: prop.locality.name,
          slug: prop.locality.slug,
          postalCode: prop.locality.postalCode,
        },
        isAvailable: prop.isAvailable,
        isFeatured: prop.isFeatured,
        images: prop.images,
        amenities: prop.amenities,
        landlord: {
          id: prop.landlord.id,
          name: prop.landlord.name,
          isVerified: prop.landlord.isVerified,
        },
      };

      ranked.push({
        internalRank,
        item: {
          property: publicProperty as any,
          type: RecommendationType.FOR_YOU,
          reason: RecommendationReason.POPULAR_IN_LOCALITY,
          reasonLabel: reasons[0]!,
          reasons,
          matchedFactors,
          metadata: {
            explanationSummary: reasons.join(' • '),
          },
        },
      });
    }

    ranked.sort((a, b) => b.internalRank - a.internalRank);
    return ranked.slice(0, limit).map((r) => r.item);
  }
}
