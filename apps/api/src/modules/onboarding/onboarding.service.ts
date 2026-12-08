import { Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import {
  ConsentScope,
  PrimaryIntent,
  PropertyType,
  ShortStayReason,
  StayDurationPreset,
  TenantType,
} from '@rental-peshawar/shared-types';
import { PESHAWAR_LOCALITIES_CONFIG } from '@rental-peshawar/config';
import { AuditService } from '../../common/audit/audit.service';
import { RateLimiterService } from '../../common/guards/rate-limiter.service';
import { APPROVED_CONSENT_COPY } from './onboarding.constants';
import {
  CreateAmenityDto,
  CreateDataDeletionRequestDto,
  OnboardingConsentDto,
  OnboardingIntentDto,
  OnboardingPreferencesDto,
  UpdateAmenityDto,
  UpdatePropertyTypeConfigDto,
  UpdateStayDurationConfigDto,
  UpdateStayReasonConfigDto,
} from './dto/onboarding.dto';
import { OnboardingRepository, StoredPreferenceState } from './onboarding.repository';
import { validateOnboardingIntent, validateOnboardingPreferences } from './onboarding.validation';
import { OnboardingRecommendationService } from './onboarding.recommendation';

@Injectable()
export class OnboardingService {
  constructor(
    private readonly repository: OnboardingRepository,
    private readonly recommendationService: OnboardingRecommendationService,
    private readonly auditService: AuditService,
    private readonly rateLimiter: RateLimiterService,
  ) {}

  ensureSessionId(existingSessionId?: string): string {
    return existingSessionId && existingSessionId.length >= 16
      ? existingSessionId
      : crypto.randomUUID();
  }

  async getPublicConfig() {
    const [stayReasons, stayDurations, amenities, propertyTypes] = await Promise.all([
      this.repository.listStayReasons(false),
      this.repository.listStayDurations(false),
      this.repository.listAmenities(),
      this.repository.listPropertyTypeConfigs(false),
    ]);

    return {
      consentCopy: APPROVED_CONSENT_COPY,
      localities: PESHAWAR_LOCALITIES_CONFIG.map((l) => ({
        id: `loc-${l.slug}`,
        name: l.name,
        slug: l.slug,
        postalCode: l.postalCode,
      })),
      stayReasons,
      stayDurations,
      amenities,
      propertyTypes,
    };
  }

  async getSessionState(userId?: string, sessionId?: string) {
    const sessionHash = sessionId ? this.repository.hashSessionId(sessionId) : undefined;
    const state = await this.repository.findPreference(userId, sessionHash);
    return this.formatSessionDto(state, sessionId || 'anonymous');
  }

  async saveIntent(
    dto: OnboardingIntentDto,
    context: { userId?: string; sessionId: string; ipAddress?: string; userAgent?: string },
  ) {
    await this.rateLimiter.enforceRateLimit(
      'onboarding_intent',
      context.userId || context.ipAddress || 'anon',
      20,
      900,
    );

    const { normalizedExplanation, normalizedDates } = validateOnboardingIntent(dto);
    const sessionHash = this.repository.hashSessionId(context.sessionId);

    const patch: Partial<StoredPreferenceState> = {
      primaryIntent: dto.primaryIntent,
      renterCategory:
        dto.primaryIntent === PrimaryIntent.RENTER ? dto.renterCategory || null : null,
      genderPreference:
        dto.renterCategory === TenantType.JOB_HOLDER ? dto.genderPreference || null : null,
      shortStayReason:
        dto.renterCategory === TenantType.SHORT_STAY ? dto.shortStayReason || null : null,
      customReasonExplanation:
        dto.renterCategory === TenantType.SHORT_STAY &&
        dto.shortStayReason === ShortStayReason.OTHER_VALID_REASON
          ? normalizedExplanation || null
          : null,
      stayDurationPreset:
        dto.renterCategory === TenantType.SHORT_STAY ? dto.stayDurationPreset || null : null,
      stayStartDate: normalizedDates?.startDate || null,
      stayEndDate: normalizedDates?.endDate || null,
      stayNights: normalizedDates?.nights ?? null,
    };

    const saved = await this.repository.upsertPreference(
      context.userId,
      sessionHash,
      patch,
      'STAY_PURPOSE_SELECTED',
      {
        primaryIntent: patch.primaryIntent,
        renterCategory: patch.renterCategory,
        stayDurationPreset: patch.stayDurationPreset,
      },
    );

    await this.auditService.log({
      actorId: context.userId || null,
      action: 'STAY_PURPOSE_SELECTED',
      targetType: 'USER_PREFERENCE',
      targetId: saved.id,
      after: {
        primaryIntent: saved.primaryIntent,
        renterCategory: saved.renterCategory,
      },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    if (saved.genderPreference) {
      await this.auditService.log({
        actorId: context.userId || null,
        action: 'GENDER_PREFERENCE_SELECTED',
        targetType: 'USER_PREFERENCE',
        targetId: saved.id,
        after: { genderPreference: saved.genderPreference },
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
      });
    }

    if (saved.shortStayReason) {
      await this.auditService.log({
        actorId: context.userId || null,
        action: 'SHORT_STAY_REASON_SELECTED',
        targetType: 'USER_PREFERENCE',
        targetId: saved.id,
        after: { shortStayReason: saved.shortStayReason },
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
      });
    }

    if (saved.stayDurationPreset) {
      await this.auditService.log({
        actorId: context.userId || null,
        action: 'STAY_DURATION_SELECTED',
        targetType: 'USER_PREFERENCE',
        targetId: saved.id,
        after: {
          stayDurationPreset: saved.stayDurationPreset,
          stayNights: saved.stayNights,
        },
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
      });
    }

    return this.formatSessionDto(saved, context.sessionId);
  }

  async savePreferences(
    dto: OnboardingPreferencesDto,
    context: { userId?: string; sessionId: string; ipAddress?: string; userAgent?: string },
  ) {
    await this.rateLimiter.enforceRateLimit(
      'onboarding_prefs',
      context.userId || context.ipAddress || 'anon',
      30,
      900,
    );

    const sessionHash = this.repository.hashSessionId(context.sessionId);
    const existing = await this.repository.findPreference(context.userId, sessionHash);
    validateOnboardingPreferences(dto, existing?.renterCategory);

    if (dto.consentGranted) {
      await this.repository.saveConsent(
        context.userId,
        sessionHash,
        ConsentScope.PERSONALIZATION_PREFERENCES,
        true,
        APPROVED_CONSENT_COPY,
      );
    }

    const changeType =
      existing?.maxMonthlyRentPkr || existing?.preferredLocalities?.length
        ? 'PREFERENCE_UPDATED'
        : 'PREFERENCE_CREATED';

    const saved = await this.repository.upsertPreference(
      context.userId,
      sessionHash,
      {
        consentGranted: dto.consentGranted,
        consentGrantedAt: dto.consentGranted ? new Date().toISOString() : null,
        preferredLocalities: dto.preferredLocalities || [],
        maxMonthlyRentPkr: dto.maxMonthlyRentPkr ?? null,
        maxNightlyBudgetPkr: dto.maxNightlyBudgetPkr ?? null,
        maxTotalStayBudgetPkr: dto.maxTotalStayBudgetPkr ?? null,
        maxSecurityDepositPkr: dto.maxSecurityDepositPkr ?? null,
        preferredPropertyType: dto.preferredPropertyType ?? null,
        minBedrooms: dto.minBedrooms ?? null,
        furnishingPreference: dto.furnishingPreference ?? null,
        requiredAmenities: dto.requiredAmenities || [],
        moveInDate: dto.moveInDate ?? null,
        maxDistanceKm: dto.maxDistanceKm ?? null,
        requiresPublicTransport: dto.requiresPublicTransport ?? null,
        requiresParking: dto.requiresParking ?? null,
        petPolicyPreference: dto.petPolicyPreference ?? null,
        requiresAccessibility: dto.requiresAccessibility ?? null,
        occupantsCount: dto.occupantsCount ?? null,
        preferredContactMethod: dto.preferredContactMethod ?? null,
        categoryDetails: dto.categoryDetails ?? null,
      },
      changeType,
      {
        localitiesCount: dto.preferredLocalities?.length || 0,
        hasBudget: Boolean(dto.maxMonthlyRentPkr || dto.maxNightlyBudgetPkr),
        consentGranted: dto.consentGranted,
      },
    );

    await this.auditService.log({
      actorId: context.userId || null,
      action: changeType,
      targetType: 'USER_PREFERENCE',
      targetId: saved.id,
      after: {
        renterCategory: saved.renterCategory,
        consentGranted: saved.consentGranted,
      },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return this.formatSessionDto(saved, context.sessionId);
  }

  async deletePreferences(context: {
    userId?: string;
    sessionId: string;
    ipAddress?: string;
    userAgent?: string;
  }) {
    await this.rateLimiter.enforceRateLimit(
      'onboarding_prefs_del',
      context.userId || context.ipAddress || 'anon',
      30,
      900,
    );
    const sessionHash = this.repository.hashSessionId(context.sessionId);
    await this.repository.deletePreferences(context.userId, sessionHash);

    await this.auditService.log({
      actorId: context.userId || null,
      action: 'PREFERENCE_DELETED',
      targetType: 'USER_PREFERENCE',
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return { deleted: true };
  }

  async updateConsent(
    dto: OnboardingConsentDto,
    context: { userId?: string; sessionId: string; ipAddress?: string; userAgent?: string },
  ) {
    await this.rateLimiter.enforceRateLimit(
      'onboarding_consent',
      context.userId || context.ipAddress || 'anon',
      20,
      900,
    );
    const sessionHash = this.repository.hashSessionId(context.sessionId);
    const entry = await this.repository.saveConsent(
      context.userId,
      sessionHash,
      dto.scope,
      dto.granted,
      dto.policyText,
    );

    if (!dto.granted && dto.scope === ConsentScope.PERSONALIZATION_PREFERENCES) {
      await this.repository.deletePreferences(context.userId, sessionHash);
    }

    await this.auditService.log({
      actorId: context.userId || null,
      action: dto.granted ? 'CONSENT_GRANTED' : 'CONSENT_WITHDRAWN',
      targetType: 'USER_CONSENT',
      targetId: entry.id,
      after: { scope: dto.scope, granted: dto.granted },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return entry;
  }

  async exportPreferences(context: {
    userId?: string;
    sessionId: string;
    ipAddress?: string;
    userAgent?: string;
  }) {
    const sessionHash = this.repository.hashSessionId(context.sessionId);
    const [preferences, history] = await Promise.all([
      this.repository.findPreference(context.userId, sessionHash),
      this.repository.listHistory(context.userId, sessionHash),
    ]);

    await this.auditService.log({
      actorId: context.userId || null,
      action: 'PREFERENCE_EXPORTED',
      targetType: 'USER_PREFERENCE',
      targetId: preferences?.id || null,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return {
      exportedAt: new Date().toISOString(),
      retentionPolicyDays: context.userId ? 180 : 7,
      onboarding: this.formatSessionDto(preferences, context.sessionId),
      history,
    };
  }

  async getPreferenceHistory(userId?: string, sessionId?: string) {
    const sessionHash = sessionId ? this.repository.hashSessionId(sessionId) : undefined;
    return this.repository.listHistory(userId, sessionHash);
  }

  async getRecommendations(params: {
    userId?: string;
    sessionId?: string;
    limit?: number;
    broadenFilters?: boolean;
    ipAddress?: string;
    userAgent?: string;
  }) {
    await this.rateLimiter.enforceRateLimit(
      'onboarding_recs',
      params.userId || params.ipAddress || 'anon',
      60,
      60,
    );

    const sessionHash = params.sessionId
      ? this.repository.hashSessionId(params.sessionId)
      : undefined;
    const state = await this.repository.findPreference(params.userId, sessionHash);
    if (!state || !state.renterCategory || !state.consentGranted) {
      return { items: [], requiresOnboarding: true };
    }

    const candidates = await this.repository.getCandidateProperties();
    const items = this.recommendationService.recommend(candidates, state, {
      limit: params.limit || 12,
      broadenFilters: params.broadenFilters,
    });

    await this.auditService.log({
      actorId: params.userId || null,
      action: 'RECOMMENDATION_VIEWED',
      targetType: 'USER_PREFERENCE',
      targetId: state.id,
      after: {
        renterCategory: state.renterCategory,
        returnedCount: items.length,
      },
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
    });

    return { items, requiresOnboarding: false };
  }

  async submitDataDeletionRequest(
    dto: CreateDataDeletionRequestDto,
    context: { userId?: string; ipAddress?: string; userAgent?: string },
  ) {
    await this.rateLimiter.enforceRateLimit(
      'privacy_deletion',
      context.userId || context.ipAddress || 'anon',
      5,
      3600,
    );
    const created = await this.repository.createDeletionRequest(
      context.userId,
      dto.email.trim().toLowerCase(),
      dto.scope,
      dto.reason,
    );

    await this.auditService.log({
      actorId: context.userId || null,
      action: 'DATA_DELETION_REQUESTED',
      targetType: 'DATA_DELETION_REQUEST',
      targetId: created.id,
      after: { referenceNumber: created.referenceNumber, scope: created.scope },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return created;
  }

  async getAdminAnalytics() {
    return this.repository.getAnonymizedAnalytics();
  }

  async getAdminTaxonomy() {
    const [stayReasons, stayDurations, amenities, propertyTypes] = await Promise.all([
      this.repository.listStayReasons(true),
      this.repository.listStayDurations(true),
      this.repository.listAmenities(),
      this.repository.listPropertyTypeConfigs(true),
    ]);
    return { stayReasons, stayDurations, amenities, propertyTypes };
  }

  async updateStayReasonConfig(code: ShortStayReason, dto: UpdateStayReasonConfigDto) {
    return this.repository.updateStayReason(code, dto);
  }

  async updateStayDurationConfig(code: StayDurationPreset, dto: UpdateStayDurationConfigDto) {
    return this.repository.updateStayDuration(code, dto);
  }

  async createAmenity(dto: CreateAmenityDto) {
    return this.repository.createAmenity(dto);
  }

  async updateAmenity(id: string, dto: UpdateAmenityDto) {
    const updated = await this.repository.updateAmenity(id, dto);
    if (!updated) {
      throw new NotFoundException('Amenity not found');
    }
    return updated;
  }

  async updatePropertyTypeConfig(code: PropertyType, dto: UpdatePropertyTypeConfigDto) {
    const updated = await this.repository.updatePropertyTypeConfig(code, dto);
    if (!updated) {
      throw new NotFoundException('Property type configuration not found');
    }
    return updated;
  }

  private formatSessionDto(state: StoredPreferenceState | null, sessionId: string) {
    if (!state) {
      return {
        sessionId,
        primaryIntent: null,
        renterCategory: null,
        genderPreference: null,
        shortStayReason: null,
        customReasonExplanation: null,
        stayDurationPreset: null,
        stayStartDate: null,
        stayEndDate: null,
        stayNights: null,
        consentGranted: false,
        consentGrantedAt: null,
        preferences: null,
        updatedAt: new Date().toISOString(),
      };
    }

    return {
      sessionId,
      primaryIntent: state.primaryIntent || null,
      renterCategory: state.renterCategory || null,
      genderPreference: state.genderPreference || null,
      shortStayReason: state.shortStayReason || null,
      customReasonExplanation: state.customReasonExplanation || null,
      stayDurationPreset: state.stayDurationPreset || null,
      stayStartDate: state.stayStartDate || null,
      stayEndDate: state.stayEndDate || null,
      stayNights: state.stayNights ?? null,
      consentGranted: state.consentGranted,
      consentGrantedAt: state.consentGrantedAt || null,
      preferences: this.repository.toDtoPreferences(state),
      updatedAt: state.updatedAt,
    };
  }
}
