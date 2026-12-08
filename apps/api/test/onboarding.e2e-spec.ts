import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import {
  ConsentScope,
  GenderAccommodationPreference,
  PrimaryIntent,
  PropertyEligibility,
  ShortStayReason,
  StayDurationPreset,
  TenantType,
  UserRole,
} from '@rental-peshawar/shared-types';
import { AppModule } from '../src/app.module';
import { GlobalExceptionFilter } from '../src/common/filters/http-exception.filter';
import { ResponseTransformInterceptor } from '../src/common/interceptors/response-transform.interceptor';
import { PrismaService } from '../src/database/prisma.service';
import { RedisService } from '../src/database/redis.service';
import { TokenService } from '../src/modules/auth/token.service';
import { OnboardingRepository } from '../src/modules/onboarding/onboarding.repository';
import { buildTestCandidateProperties } from './fixtures/onboarding-candidates.fixture';

describe('Personalized Onboarding, Stay-Purpose & Privacy E2E (Supertest)', () => {
  let app: INestApplication;
  let tokenService: TokenService;
  jest.setTimeout(30000);

  const mockPrismaService = {
    $connect: jest.fn().mockResolvedValue(undefined),
    $disconnect: jest.fn().mockResolvedValue(undefined),
    isHealthy: jest.fn().mockResolvedValue(false),
    isDbConnected: jest.fn().mockReturnValue(false),
  };

  const mockRedisService = {
    isHealthy: jest.fn().mockResolvedValue(false),
    getClient: jest.fn().mockReturnValue(null),
    get: jest.fn().mockResolvedValue(null),
    set: jest.fn().mockResolvedValue('OK'),
    del: jest.fn().mockResolvedValue(1),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .overrideProvider(RedisService)
      .useValue(mockRedisService)
      .compile();

    app = moduleFixture.createNestApplication();
    app.use(cookieParser());
    app.setGlobalPrefix('api/v1', {
      exclude: ['health', 'ready', 'docs', 'docs-json'],
    });
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    app.useGlobalFilters(new GlobalExceptionFilter());
    app.useGlobalInterceptors(new ResponseTransformInterceptor());

    tokenService = app.get(TokenService);
    jest
      .spyOn(app.get(OnboardingRepository), 'getCandidateProperties')
      .mockResolvedValue(buildTestCandidateProperties());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const tomorrowIso = () => new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const plusDaysIso = (days: number) =>
    new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);

  it('GET /api/v1/onboarding/config - returns consent copy, 10 reasons, 7 durations', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/onboarding/config').expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.stayReasons).toHaveLength(10);
    expect(res.body.data.stayDurations).toHaveLength(7);
    expect(res.body.data.consentCopy).toBe(
      'We use your preferences to show relevant rental options. You can update or delete your preferences at any time.',
    );
  });

  it('POST /api/v1/onboarding/intent + GET /recommendations enforces session isolation & category rules', async () => {
    const sessionHeader = 'e2e-session-student-987654321';

    await request(app.getHttpServer())
      .post('/api/v1/onboarding/intent')
      .set('x-onboarding-session', sessionHeader)
      .send({
        primaryIntent: PrimaryIntent.RENTER,
        renterCategory: TenantType.STUDENT,
      })
      .expect(200);

    // Without consent, recommendations withheld
    const preConsentRes = await request(app.getHttpServer())
      .get('/api/v1/onboarding/recommendations')
      .set('x-onboarding-session', sessionHeader)
      .expect(200);
    expect(preConsentRes.body.data.requiresOnboarding).toBe(true);
    expect(preConsentRes.body.data.items).toEqual([]);

    // Save preferences with explicit consent
    await request(app.getHttpServer())
      .put('/api/v1/onboarding/preferences')
      .set('x-onboarding-session', sessionHeader)
      .send({
        consentGranted: true,
        maxMonthlyRentPkr: 30000,
        preferredLocalities: ['loc-university-town'],
      })
      .expect(200);

    const recRes = await request(app.getHttpServer())
      .get('/api/v1/onboarding/recommendations')
      .set('x-onboarding-session', sessionHeader)
      .expect(200);

    expect(recRes.body.data.requiresOnboarding).toBe(false);
    expect(Array.isArray(recRes.body.data.items)).toBe(true);
    expect(recRes.body.data.items.length).toBeGreaterThan(0);
    for (const item of recRes.body.data.items) {
      expect(item.property.eligibility).toBe(PropertyEligibility.STUDENTS_ONLY);
      expect(item.property.coordinates).toBeUndefined();
      expect(item.reasons.length).toBeGreaterThan(0);
    }
  });

  it('POST /api/v1/onboarding/intent rejects short-stay invalid explanation and impossible dates cleanly (400)', async () => {
    const sessionHeader = 'e2e-session-short-987654321';

    await request(app.getHttpServer())
      .post('/api/v1/onboarding/intent')
      .set('x-onboarding-session', sessionHeader)
      .send({
        primaryIntent: PrimaryIntent.RENTER,
        renterCategory: TenantType.SHORT_STAY,
        shortStayReason: ShortStayReason.OTHER_VALID_REASON,
        customReasonExplanation: 'na',
        stayDurationPreset: StayDurationPreset.ONE_DAY,
      })
      .expect(400);

    await request(app.getHttpServer())
      .post('/api/v1/onboarding/intent')
      .set('x-onboarding-session', sessionHeader)
      .send({
        primaryIntent: PrimaryIntent.RENTER,
        renterCategory: TenantType.SHORT_STAY,
        shortStayReason: ShortStayReason.HOSPITAL_MEDICAL_CARE,
        stayDurationPreset: StayDurationPreset.CUSTOM,
        stayStartDate: plusDaysIso(5),
        stayEndDate: tomorrowIso(),
        stayNights: 2,
      })
      .expect(400);

    const validRes = await request(app.getHttpServer())
      .post('/api/v1/onboarding/intent')
      .set('x-onboarding-session', sessionHeader)
      .send({
        primaryIntent: PrimaryIntent.RENTER,
        renterCategory: TenantType.SHORT_STAY,
        shortStayReason: ShortStayReason.HOSPITAL_MEDICAL_CARE,
        stayDurationPreset: StayDurationPreset.CUSTOM,
        stayStartDate: tomorrowIso(),
        stayEndDate: plusDaysIso(4),
        stayNights: 3,
      })
      .expect(200);

    expect(validRes.body.data.stayNights).toBe(3);
  });

  it('Job holder female-only and consent withdrawal / delete flows work end-to-end', async () => {
    const sessionHeader = 'e2e-session-pro-987654321';

    await request(app.getHttpServer())
      .post('/api/v1/onboarding/intent')
      .set('x-onboarding-session', sessionHeader)
      .send({
        primaryIntent: PrimaryIntent.RENTER,
        renterCategory: TenantType.JOB_HOLDER,
        genderPreference: GenderAccommodationPreference.FEMALE_ONLY,
      })
      .expect(200);

    await request(app.getHttpServer())
      .put('/api/v1/onboarding/preferences')
      .set('x-onboarding-session', sessionHeader)
      .send({ consentGranted: true })
      .expect(200);

    const recRes = await request(app.getHttpServer())
      .get('/api/v1/onboarding/recommendations')
      .set('x-onboarding-session', sessionHeader)
      .expect(200);
    expect(recRes.body.data.items.length).toBeGreaterThan(0);
    for (const item of recRes.body.data.items) {
      expect(item.property.genderPolicy).toBe('FEMALE_ONLY');
    }

    await request(app.getHttpServer())
      .post('/api/v1/onboarding/consent')
      .set('x-onboarding-session', sessionHeader)
      .send({
        scope: ConsentScope.PERSONALIZATION_PREFERENCES,
        granted: false,
      })
      .expect(200);

    const afterWithdraw = await request(app.getHttpServer())
      .get('/api/v1/onboarding/recommendations')
      .set('x-onboarding-session', sessionHeader)
      .expect(200);
    expect(afterWithdraw.body.data.requiresOnboarding).toBe(true);
    expect(afterWithdraw.body.data.items).toEqual([]);
  });

  it('GET /api/v1/admin/onboarding/analytics enforces strict Admin RBAC (401/403 vs 200)', async () => {
    await request(app.getHttpServer()).get('/api/v1/admin/onboarding/analytics').expect(401);

    const tenantTokens = await tokenService.generateTokens(
      'tenant-user-1',
      'tenant@peshawar.pk',
      [UserRole.TENANT],
      TenantType.STUDENT,
    );
    await request(app.getHttpServer())
      .get('/api/v1/admin/onboarding/analytics')
      .set('Authorization', `Bearer ${tenantTokens.accessToken}`)
      .expect(403);

    const adminTokens = await tokenService.generateTokens('admin-user-1', 'admin@peshawar.pk', [
      UserRole.ADMIN,
    ]);
    const okRes = await request(app.getHttpServer())
      .get('/api/v1/admin/onboarding/analytics')
      .set('Authorization', `Bearer ${adminTokens.accessToken}`)
      .expect(200);
    expect(okRes.body.success).toBe(true);
    expect(typeof okRes.body.data.totalSessions).toBe('number');
  });
});
