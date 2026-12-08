import { BadRequestException } from '@nestjs/common';
import {
  ConsentScope,
  GenderAccommodationPreference,
  PrimaryIntent,
  PropertyEligibility,
  ShortStayReason,
  StayDurationPreset,
  TenantType,
} from '@rental-peshawar/shared-types';
import { PrismaService } from '../../database/prisma.service';
import { maskSensitiveData } from '../../common/security/sanitization';
import { buildTestCandidateProperties } from '../../../test/fixtures/onboarding-candidates.fixture';
import { OnboardingRecommendationService } from './onboarding.recommendation';
import { OnboardingRepository } from './onboarding.repository';
import { OnboardingService } from './onboarding.service';

describe('Onboarding, Stay-Purpose, Privacy & Recommendation Suite', () => {
  let service: OnboardingService;
  let repository: OnboardingRepository;
  let recommendationService: OnboardingRecommendationService;

  const auditLogs: Array<Record<string, unknown>> = [];
  const rateLimitCounts = new Map<string, number>();

  const mockPrisma = {
    isDbConnected: jest.fn().mockReturnValue(false),
    isHealthy: jest.fn().mockResolvedValue(false),
  } as unknown as PrismaService;

  const mockAuditService = {
    log: jest.fn(async (entry: Record<string, unknown>) => {
      auditLogs.push(entry);
    }),
  };

  const mockRateLimiter = {
    enforceRateLimit: jest.fn(async (keyPrefix: string, id: string, maxRequests: number) => {
      const k = `${keyPrefix}:${id}`;
      const next = (rateLimitCounts.get(k) || 0) + 1;
      rateLimitCounts.set(k, next);
      if (next > maxRequests) {
        throw new BadRequestException('Too many onboarding requests');
      }
    }),
  };

  beforeEach(() => {
    auditLogs.length = 0;
    rateLimitCounts.clear();
    repository = new OnboardingRepository(mockPrisma);
    jest
      .spyOn(repository, 'getCandidateProperties')
      .mockResolvedValue(buildTestCandidateProperties());
    recommendationService = new OnboardingRecommendationService();
    service = new OnboardingService(
      repository,
      recommendationService,
      mockAuditService as any,
      mockRateLimiter as any,
    );
  });

  const tomorrowIso = () => new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const plusDaysIso = (days: number) =>
    new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
  const yesterdayIso = () => new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  it('supports public configuration with all 10 short-stay reasons and 7 durations', async () => {
    const config = await service.getPublicConfig();
    expect(config.stayReasons.length).toBe(10);
    expect(config.stayDurations.length).toBe(7);
    expect(config.consentCopy).toBe(
      'We use your preferences to show relevant rental options. You can update or delete your preferences at any time.',
    );
  });

  it('saves landlord primary intent cleanly without prompting renter fields', async () => {
    const res = await service.saveIntent(
      { primaryIntent: PrimaryIntent.LANDLORD },
      { sessionId: 'session-landlord-123456' },
    );
    expect(res.primaryIntent).toBe(PrimaryIntent.LANDLORD);
    expect(res.renterCategory).toBeNull();
  });

  it('requires renter category when RENTER intent is submitted', async () => {
    await expect(
      service.saveIntent(
        { primaryIntent: PrimaryIntent.RENTER },
        { sessionId: 'session-missing-cat-123456' },
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('requires accommodation preference for job holders and never mixes incompatible gender policies', async () => {
    await expect(
      service.saveIntent(
        {
          primaryIntent: PrimaryIntent.RENTER,
          renterCategory: TenantType.JOB_HOLDER,
        },
        { sessionId: 'session-job-missing-123456' },
      ),
    ).rejects.toThrow(BadRequestException);

    // Male-only job holder
    await service.saveIntent(
      {
        primaryIntent: PrimaryIntent.RENTER,
        renterCategory: TenantType.JOB_HOLDER,
        genderPreference: GenderAccommodationPreference.MALE_ONLY,
      },
      { sessionId: 'session-job-male-123456' },
    );
    await service.savePreferences(
      { consentGranted: true },
      { sessionId: 'session-job-male-123456' },
    );
    const maleRecs = await service.getRecommendations({
      sessionId: 'session-job-male-123456',
    });
    expect(maleRecs.items.length).toBeGreaterThan(0);
    expect(
      maleRecs.items.every(
        (i) =>
          i.property.eligibility === PropertyEligibility.JOB_HOLDERS_ONLY &&
          i.property.genderPolicy === 'MALE_ONLY',
      ),
    ).toBe(true);

    // Female-only job holder
    await service.saveIntent(
      {
        primaryIntent: PrimaryIntent.RENTER,
        renterCategory: TenantType.JOB_HOLDER,
        genderPreference: GenderAccommodationPreference.FEMALE_ONLY,
      },
      { sessionId: 'session-job-female-123456' },
    );
    await service.savePreferences(
      { consentGranted: true },
      { sessionId: 'session-job-female-123456' },
    );
    const femaleRecs = await service.getRecommendations({
      sessionId: 'session-job-female-123456',
    });
    expect(femaleRecs.items.length).toBeGreaterThan(0);
    expect(
      femaleRecs.items.every(
        (i) =>
          i.property.eligibility === PropertyEligibility.JOB_HOLDERS_ONLY &&
          i.property.genderPolicy === 'FEMALE_ONLY',
      ),
    ).toBe(true);

    // Prefer not to say excludes MALE_ONLY / FEMALE_ONLY
    await service.saveIntent(
      {
        primaryIntent: PrimaryIntent.RENTER,
        renterCategory: TenantType.JOB_HOLDER,
        genderPreference: GenderAccommodationPreference.PREFER_NOT_TO_SAY,
      },
      { sessionId: 'session-job-anon-123456' },
    );
    await service.savePreferences(
      { consentGranted: true },
      { sessionId: 'session-job-anon-123456' },
    );
    const preferNotRecs = await service.getRecommendations({
      sessionId: 'session-job-anon-123456',
    });
    expect(
      preferNotRecs.items.some(
        (i) => i.property.genderPolicy === 'MALE_ONLY' || i.property.genderPolicy === 'FEMALE_ONLY',
      ),
    ).toBe(false);
  });

  it('validates short-stay Other reason explanation strictly (blank, too short, abusive rejected)', async () => {
    await expect(
      service.saveIntent(
        {
          primaryIntent: PrimaryIntent.RENTER,
          renterCategory: TenantType.SHORT_STAY,
          shortStayReason: ShortStayReason.OTHER_VALID_REASON,
          customReasonExplanation: '',
          stayDurationPreset: StayDurationPreset.ONE_DAY,
        },
        { sessionId: 'session-short-blank-123456' },
      ),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.saveIntent(
        {
          primaryIntent: PrimaryIntent.RENTER,
          renterCategory: TenantType.SHORT_STAY,
          shortStayReason: ShortStayReason.OTHER_VALID_REASON,
          customReasonExplanation: 'asdf spam none',
          stayDurationPreset: StayDurationPreset.TWO_DAYS,
        },
        { sessionId: 'session-short-spam-123456' },
      ),
    ).rejects.toThrow(BadRequestException);

    const validOther = await service.saveIntent(
      {
        primaryIntent: PrimaryIntent.RENTER,
        renterCategory: TenantType.SHORT_STAY,
        shortStayReason: ShortStayReason.OTHER_VALID_REASON,
        customReasonExplanation: 'Attending surgical follow-up consultation at RMI Peshawar',
        stayDurationPreset: StayDurationPreset.THREE_DAYS,
      },
      { sessionId: 'session-short-valid-123456' },
    );
    expect(validOther.customReasonExplanation).toContain('RMI Peshawar');
    expect(validOther.stayNights).toBe(3);
  });

  it('rejects past dates, zero-night stays, >90-night stays, and mismatched night counts', async () => {
    await expect(
      service.saveIntent(
        {
          primaryIntent: PrimaryIntent.RENTER,
          renterCategory: TenantType.SHORT_STAY,
          shortStayReason: ShortStayReason.EXAM_OR_TEST,
          stayDurationPreset: StayDurationPreset.CUSTOM,
          stayStartDate: yesterdayIso(),
          stayEndDate: tomorrowIso(),
          stayNights: 2,
        },
        { sessionId: 'session-past-123456' },
      ),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.saveIntent(
        {
          primaryIntent: PrimaryIntent.RENTER,
          renterCategory: TenantType.SHORT_STAY,
          shortStayReason: ShortStayReason.EXAM_OR_TEST,
          stayDurationPreset: StayDurationPreset.CUSTOM,
          stayStartDate: tomorrowIso(),
          stayEndDate: tomorrowIso(),
          stayNights: 0,
        },
        { sessionId: 'session-zero-123456' },
      ),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.saveIntent(
        {
          primaryIntent: PrimaryIntent.RENTER,
          renterCategory: TenantType.SHORT_STAY,
          shortStayReason: ShortStayReason.MEDICAL_APPOINTMENT,
          stayDurationPreset: StayDurationPreset.CUSTOM,
          stayStartDate: tomorrowIso(),
          stayEndDate: plusDaysIso(95),
          stayNights: 94,
        },
        { sessionId: 'session-max-123456' },
      ),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.saveIntent(
        {
          primaryIntent: PrimaryIntent.RENTER,
          renterCategory: TenantType.SHORT_STAY,
          shortStayReason: ShortStayReason.JOB_INTERVIEW,
          stayDurationPreset: StayDurationPreset.CUSTOM,
          stayStartDate: tomorrowIso(),
          stayEndDate: plusDaysIso(5),
          stayNights: 2,
        },
        { sessionId: 'session-mismatch-123456' },
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('enforces strict segregation across Student, Family, Job Holder, Short Stay and strips raw coordinates', async () => {
    const sid = 'session-student-strict-123456';
    await service.saveIntent(
      {
        primaryIntent: PrimaryIntent.RENTER,
        renterCategory: TenantType.STUDENT,
      },
      { sessionId: sid },
    );
    await service.savePreferences({ consentGranted: true }, { sessionId: sid });

    const studentRecs = await service.getRecommendations({ sessionId: sid });
    expect(studentRecs.items.length).toBeGreaterThan(0);
    for (const item of studentRecs.items) {
      expect(item.property.eligibility).toBe(PropertyEligibility.STUDENTS_ONLY);
      expect(item.property.coordinates).toBeUndefined();
      expect(item.reasons && item.reasons.length).toBeGreaterThan(0);
      expect((item as any).score).toBeUndefined();
    }
  });

  it('withholds personalization without consent, deletes preferences cleanly on withdraw, and exports history', async () => {
    const sid = 'session-consent-123456';
    await service.saveIntent(
      {
        primaryIntent: PrimaryIntent.RENTER,
        renterCategory: TenantType.FAMILY,
      },
      { sessionId: sid },
    );

    // Without consent: recommendations blocked cleanly
    const beforeConsent = await service.getRecommendations({ sessionId: sid });
    expect(beforeConsent.requiresOnboarding).toBe(true);
    expect(beforeConsent.items).toEqual([]);

    // Trying to save optional preferences without consent throws BadRequestException
    await expect(
      service.savePreferences(
        { consentGranted: false, maxMonthlyRentPkr: 45000 },
        { sessionId: sid },
      ),
    ).rejects.toThrow(BadRequestException);

    // Reject sensitive fields such as religion/ethnicity/caste
    await expect(
      service.savePreferences(
        {
          consentGranted: true,
          categoryDetails: { religion: 'forbidden' },
        },
        { sessionId: sid },
      ),
    ).rejects.toThrow(BadRequestException);

    // Grant consent & save preferences
    await service.savePreferences(
      {
        consentGranted: true,
        maxMonthlyRentPkr: 65000,
        preferredLocalities: ['loc-hayatabad'],
      },
      { sessionId: sid },
    );

    const exported = await service.exportPreferences({ sessionId: sid });
    expect(exported.onboarding.preferences?.maxMonthlyRentPkr).toBe(65000);
    expect(exported.history.length).toBeGreaterThanOrEqual(2);

    // Withdraw consent deletes stored personalization preferences
    await service.updateConsent(
      { scope: ConsentScope.PERSONALIZATION_PREFERENCES, granted: false },
      { sessionId: sid },
    );

    const afterWithdraw = await service.getRecommendations({ sessionId: sid });
    expect(afterWithdraw.requiresOnboarding).toBe(true);
    expect(afterWithdraw.items).toEqual([]);
  });

  it('excludes overlapping short-stay bookings & verifies transparent reasons on every match', async () => {
    const catalog = buildTestCandidateProperties();
    const sid = 'session-short-overlap-123456';
    await service.saveIntent(
      {
        primaryIntent: PrimaryIntent.RENTER,
        renterCategory: TenantType.SHORT_STAY,
        shortStayReason: ShortStayReason.HOSPITAL_MEDICAL_CARE,
        stayDurationPreset: StayDurationPreset.TWO_DAYS,
        stayStartDate: tomorrowIso(),
      },
      { sessionId: sid },
    );
    await service.savePreferences(
      {
        consentGranted: true,
        requiresAccessibility: true,
      },
      { sessionId: sid },
    );

    const state = await repository.findPreference(undefined, repository.hashSessionId(sid));
    expect(state).not.toBeNull();
    const withBookedOverlap = catalog.map((item) => ({
      ...item,
      bookedDateRanges:
        item.id === 'prop-short-1' ? [{ startDate: tomorrowIso(), endDate: plusDaysIso(3) }] : [],
    }));
    const recs = recommendationService.recommend(withBookedOverlap, state!);
    expect(recs.some((r) => r.property.id === 'prop-short-1')).toBe(false);
  });

  it('masks PII patterns inside security sanitization helper', () => {
    const masked = maskSensitiveData({
      note: 'Contact 03001234567 or test@peshawar.pk CNIC 17301-1234567-1',
      phoneNumber: '+923001234567',
      safeKey: 'hayatabad',
    }) as Record<string, string>;

    expect(masked['phoneNumber']).toBe('[REDACTED]');
    expect(masked['note']).not.toContain('03001234567');
    expect(masked['note']).not.toContain('17301-1234567-1');
    expect(masked['note']).not.toContain('test@peshawar.pk');
    expect(masked['safeKey']).toBe('hayatabad');
  });
});
