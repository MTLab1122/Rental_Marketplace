import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import {
  ConsentScope,
  GenderAccommodationPreference,
  PrimaryIntent,
  PropertyEligibility,
  PropertyType,
  ShortStayReason,
  StayDurationPreset,
  TenantType,
} from '@rental-peshawar/shared-types';
import { PrismaService } from '../../database/prisma.service';
import {
  ANONYMOUS_SESSION_TTL_DAYS,
  APPROVED_CONSENT_COPY,
  CandidatePropertyRecord,
  DEFAULT_SHORT_STAY_REASONS,
  DEFAULT_STAY_DURATIONS,
  PREFERENCE_RETENTION_DAYS,
  ShortStayReasonDefinition,
  StayDurationDefinition,
} from './onboarding.constants';
import {
  CreateAmenityDto,
  OnboardingPreferencesDto,
  UpdateAmenityDto,
  UpdatePropertyTypeConfigDto,
} from './dto/onboarding.dto';

export interface StoredAmenityRecord {
  id: string;
  name: string;
  code: string;
  category: string;
  icon: string | null;
}

export interface PropertyTypeConfigDefinition {
  code: PropertyType;
  label: string;
  isActive: boolean;
  sortOrder: number;
}

const DEFAULT_PROPERTY_TYPE_CONFIGS: PropertyTypeConfigDefinition[] = [
  { code: PropertyType.SINGLE_ROOM, label: 'Single Room', isActive: true, sortOrder: 1 },
  { code: PropertyType.SHARED_ROOM, label: 'Shared Room', isActive: true, sortOrder: 2 },
  { code: PropertyType.HOSTEL, label: 'Hostel', isActive: true, sortOrder: 3 },
  { code: PropertyType.PORTION, label: 'Portion', isActive: true, sortOrder: 4 },
  { code: PropertyType.APARTMENT, label: 'Apartment', isActive: true, sortOrder: 5 },
  { code: PropertyType.HOUSE, label: 'House', isActive: true, sortOrder: 6 },
  { code: PropertyType.RESIDENTIAL_UNIT, label: 'Residential Unit', isActive: true, sortOrder: 7 },
];

const DEFAULT_AMENITIES_CATALOG: StoredAmenityRecord[] = [
  {
    id: 'amen-wifi',
    name: 'High-Speed Wi-Fi',
    code: 'wifi',
    category: 'Connectivity',
    icon: 'wifi',
  },
  { id: 'amen-solar', name: 'Solar Backup', code: 'solar_backup', category: 'Power', icon: 'sun' },
  {
    id: 'amen-ups',
    name: 'UPS / Generator Backup',
    code: 'ups_backup',
    category: 'Power',
    icon: 'battery',
  },
  { id: 'amen-ac', name: 'Air Conditioning', code: 'ac', category: 'Climate', icon: 'wind' },
  {
    id: 'amen-heater',
    name: 'Gas / Electric Heater',
    code: 'heater',
    category: 'Climate',
    icon: 'flame',
  },
  {
    id: 'amen-parking',
    name: 'Dedicated Parking',
    code: 'parking',
    category: 'Access',
    icon: 'car',
  },
  {
    id: 'amen-security',
    name: '24/7 Security / CCTV',
    code: 'security',
    category: 'Safety',
    icon: 'shield',
  },
  {
    id: 'amen-study',
    name: 'Quiet Study Desk',
    code: 'study_desk',
    category: 'Study',
    icon: 'book',
  },
  {
    id: 'amen-laundry',
    name: 'Laundry Facility',
    code: 'laundry',
    category: 'Utilities',
    icon: 'shirt',
  },
  {
    id: 'amen-kitchen',
    name: 'Kitchen Access',
    code: 'kitchen',
    category: 'Utilities',
    icon: 'utensils',
  },
];

export interface StoredPreferenceState {
  id: string;
  userId?: string | null;
  sessionHash?: string | null;
  primaryIntent?: PrimaryIntent | null;
  renterCategory?: TenantType | null;
  genderPreference?: GenderAccommodationPreference | null;
  shortStayReason?: ShortStayReason | null;
  customReasonExplanation?: string | null;
  stayDurationPreset?: StayDurationPreset | null;
  stayStartDate?: string | null;
  stayEndDate?: string | null;
  stayNights?: number | null;
  preferredLocalities?: string[];
  maxMonthlyRentPkr?: number | null;
  maxNightlyBudgetPkr?: number | null;
  maxTotalStayBudgetPkr?: number | null;
  maxSecurityDepositPkr?: number | null;
  preferredPropertyType?: PropertyType | null;
  minBedrooms?: number | null;
  furnishingPreference?: 'Furnished' | 'Semi-Furnished' | 'Unfurnished' | null;
  requiredAmenities?: string[];
  moveInDate?: string | null;
  maxDistanceKm?: number | null;
  requiresPublicTransport?: boolean | null;
  requiresParking?: boolean | null;
  petPolicyPreference?: string | null;
  requiresAccessibility?: boolean | null;
  occupantsCount?: number | null;
  preferredContactMethod?: 'PHONE' | 'WHATSAPP' | 'IN_APP' | null;
  categoryDetails?: Record<string, string | number | boolean | string[]> | null;
  consentGranted: boolean;
  consentGrantedAt?: string | null;
  expiresAt?: string | null;
  updatedAt: string;
}

export interface StoredHistoryEntry {
  id: string;
  preferenceId?: string | null;
  userId?: string | null;
  sessionHash?: string | null;
  changeType: string;
  summary: Record<string, unknown>;
  createdAt: string;
}

export interface StoredConsentEntry {
  id: string;
  userId?: string | null;
  sessionHash?: string | null;
  scope: ConsentScope;
  granted: boolean;
  policyText: string;
  grantedAt?: string | null;
  withdrawnAt?: string | null;
}

export interface StoredDeletionRequest {
  id: string;
  userId?: string | null;
  referenceNumber: string;
  requesterEmail: string;
  scope: string;
  reason?: string | null;
  status: string;
  createdAt: string;
}

@Injectable()
export class OnboardingRepository {
  // In-memory store used strictly when DB is unavailable in local dev
  private readonly memPrefs = new Map<string, StoredPreferenceState>();
  private readonly memHistory: StoredHistoryEntry[] = [];
  private readonly memConsents = new Map<string, StoredConsentEntry>();
  private readonly memDeletionRequests: StoredDeletionRequest[] = [];
  private readonly memReasons = new Map<string, ShortStayReasonDefinition>(
    DEFAULT_SHORT_STAY_REASONS.map((r) => [r.code, { ...r }]),
  );
  private readonly memDurations = new Map<string, StayDurationDefinition>(
    DEFAULT_STAY_DURATIONS.map((d) => [d.code, { ...d }]),
  );
  private readonly memAmenities = new Map<string, StoredAmenityRecord>(
    DEFAULT_AMENITIES_CATALOG.map((a) => [a.id, { ...a }]),
  );
  private readonly memPropertyTypes = new Map<string, PropertyTypeConfigDefinition>(
    DEFAULT_PROPERTY_TYPE_CONFIGS.map((p) => [p.code, { ...p }]),
  );

  constructor(private readonly prisma: PrismaService) {}

  hashSessionId(sessionId: string): string {
    return crypto.createHash('sha256').update(sessionId).digest('hex');
  }

  private getMemKey(userId?: string, sessionHash?: string): string {
    return userId ? `user:${userId}` : `sess:${sessionHash}`;
  }

  private isExpired(state: StoredPreferenceState): boolean {
    if (!state.expiresAt) return false;
    return Date.parse(state.expiresAt) <= Date.now();
  }

  private computeExpiry(userId?: string): Date {
    const days = userId ? PREFERENCE_RETENTION_DAYS : ANONYMOUS_SESSION_TTL_DAYS;
    return new Date(Date.now() + days * 86400000);
  }

  private canUsePrisma(): boolean {
    return this.prisma.isDbConnected();
  }

  async findPreference(
    userId?: string,
    sessionHash?: string,
  ): Promise<StoredPreferenceState | null> {
    if (!userId && !sessionHash) return null;

    if (this.canUsePrisma()) {
      const record = await this.prisma.userPreference.findFirst({
        where: userId ? { userId } : { sessionHash },
      });
      if (!record) return null;
      if (record.expiresAt && record.expiresAt.getTime() <= Date.now()) {
        return null;
      }
      return this.mapPrismaPreference(record);
    }

    const key = this.getMemKey(userId, sessionHash);
    const found =
      this.memPrefs.get(key) ||
      (sessionHash ? this.memPrefs.get(`sess:${sessionHash}`) : undefined);
    if (!found || this.isExpired(found)) {
      return null;
    }
    return found;
  }

  async upsertPreference(
    userId: string | undefined,
    sessionHash: string | undefined,
    patch: Partial<StoredPreferenceState>,
    changeType: string,
    auditSummary: Record<string, unknown>,
  ): Promise<StoredPreferenceState> {
    const expiresAt = this.computeExpiry(userId);
    const nowIso = new Date().toISOString();

    if (this.canUsePrisma()) {
      const existing = await this.prisma.userPreference.findFirst({
        where: userId ? { userId } : { sessionHash },
      });

      const data: any = {
        ...(userId !== undefined && { userId }),
        ...(sessionHash !== undefined && !existing?.sessionHash && { sessionHash }),
        ...(patch.primaryIntent !== undefined && { primaryIntent: patch.primaryIntent }),
        ...(patch.renterCategory !== undefined && { renterCategory: patch.renterCategory }),
        ...(patch.genderPreference !== undefined && { genderPreference: patch.genderPreference }),
        ...(patch.shortStayReason !== undefined && { shortStayReason: patch.shortStayReason }),
        ...(patch.customReasonExplanation !== undefined && {
          customReasonExplanation: patch.customReasonExplanation,
        }),
        ...(patch.stayDurationPreset !== undefined && {
          stayDurationPreset: patch.stayDurationPreset,
        }),
        ...(patch.stayStartDate !== undefined && {
          stayStartDate: patch.stayStartDate
            ? new Date(`${patch.stayStartDate}T00:00:00.000Z`)
            : null,
        }),
        ...(patch.stayEndDate !== undefined && {
          stayEndDate: patch.stayEndDate ? new Date(`${patch.stayEndDate}T00:00:00.000Z`) : null,
        }),
        ...(patch.stayNights !== undefined && { stayNights: patch.stayNights }),
        ...(patch.preferredLocalities !== undefined && {
          preferredLocalities: patch.preferredLocalities,
        }),
        ...(patch.maxMonthlyRentPkr !== undefined && {
          maxMonthlyRentPkr: patch.maxMonthlyRentPkr,
        }),
        ...(patch.maxNightlyBudgetPkr !== undefined && {
          maxNightlyBudgetPkr: patch.maxNightlyBudgetPkr,
        }),
        ...(patch.maxTotalStayBudgetPkr !== undefined && {
          maxTotalStayBudgetPkr: patch.maxTotalStayBudgetPkr,
        }),
        ...(patch.maxSecurityDepositPkr !== undefined && {
          maxSecurityDepositPkr: patch.maxSecurityDepositPkr,
        }),
        ...(patch.preferredPropertyType !== undefined && {
          preferredPropertyType: patch.preferredPropertyType,
        }),
        ...(patch.minBedrooms !== undefined && { minBedrooms: patch.minBedrooms }),
        ...(patch.furnishingPreference !== undefined && {
          furnishingPreference: patch.furnishingPreference,
        }),
        ...(patch.requiredAmenities !== undefined && {
          requiredAmenities: patch.requiredAmenities,
        }),
        ...(patch.moveInDate !== undefined && {
          moveInDate: patch.moveInDate ? new Date(`${patch.moveInDate}T00:00:00.000Z`) : null,
        }),
        ...(patch.maxDistanceKm !== undefined && { maxDistanceKm: patch.maxDistanceKm }),
        ...(patch.requiresPublicTransport !== undefined && {
          requiresPublicTransport: patch.requiresPublicTransport,
        }),
        ...(patch.requiresParking !== undefined && { requiresParking: patch.requiresParking }),
        ...(patch.petPolicyPreference !== undefined && {
          petPolicyPreference: patch.petPolicyPreference,
        }),
        ...(patch.requiresAccessibility !== undefined && {
          requiresAccessibility: patch.requiresAccessibility,
        }),
        ...(patch.occupantsCount !== undefined && { occupantsCount: patch.occupantsCount }),
        ...(patch.preferredContactMethod !== undefined && {
          preferredContactMethod: patch.preferredContactMethod,
        }),
        ...(patch.categoryDetails !== undefined && { categoryDetails: patch.categoryDetails }),
        ...(patch.consentGranted !== undefined && { consentGranted: patch.consentGranted }),
        ...(patch.consentGrantedAt !== undefined && {
          consentGrantedAt: patch.consentGrantedAt ? new Date(patch.consentGrantedAt) : null,
        }),
        expiresAt,
      };

      const saved = existing
        ? await this.prisma.userPreference.update({ where: { id: existing.id }, data })
        : await this.prisma.userPreference.create({ data });

      await this.prisma.preferenceHistory.create({
        data: {
          preferenceId: saved.id,
          userId: userId || undefined,
          sessionHash: sessionHash || undefined,
          changeType,
          summary: auditSummary as any,
        },
      });

      if (userId && patch.renterCategory) {
        await this.prisma.tenantProfile.updateMany({
          where: { userId },
          data: {
            tenantType: patch.renterCategory as any,
            ...(patch.genderPreference && { preferredGenderPolicy: patch.genderPreference as any }),
            ...(patch.shortStayReason && { stayPurpose: patch.shortStayReason as any }),
            ...(patch.stayDurationPreset && {
              stayDurationPreset: patch.stayDurationPreset as any,
            }),
          },
        });
      }

      return this.mapPrismaPreference(saved);
    }

    const key = this.getMemKey(userId, sessionHash);
    const existing = this.memPrefs.get(key) || {
      id: crypto.randomUUID(),
      userId: userId || null,
      sessionHash: sessionHash || null,
      consentGranted: false,
      updatedAt: nowIso,
    };

    const next: StoredPreferenceState = {
      ...existing,
      ...patch,
      userId: userId ?? existing.userId ?? null,
      sessionHash: sessionHash ?? existing.sessionHash ?? null,
      expiresAt: expiresAt.toISOString(),
      updatedAt: nowIso,
    };
    this.memPrefs.set(key, next);
    if (sessionHash) {
      this.memPrefs.set(`sess:${sessionHash}`, next);
    }

    this.memHistory.unshift({
      id: crypto.randomUUID(),
      preferenceId: next.id,
      userId: userId || null,
      sessionHash: sessionHash || null,
      changeType,
      summary: auditSummary,
      createdAt: nowIso,
    });

    return next;
  }

  async deletePreferences(userId?: string, sessionHash?: string): Promise<void> {
    if (!userId && !sessionHash) return;

    if (this.canUsePrisma()) {
      const existing = await this.prisma.userPreference.findFirst({
        where: userId ? { userId } : { sessionHash },
      });
      if (existing) {
        await this.prisma.preferenceHistory.create({
          data: {
            preferenceId: existing.id,
            userId: userId || undefined,
            sessionHash: sessionHash || undefined,
            changeType: 'PREFERENCE_DELETED',
            summary: { deletedAt: new Date().toISOString() },
          },
        });
        await this.prisma.userPreference.delete({ where: { id: existing.id } });
      }
      return;
    }

    if (userId) this.memPrefs.delete(`user:${userId}`);
    if (sessionHash) this.memPrefs.delete(`sess:${sessionHash}`);
    this.memHistory.unshift({
      id: crypto.randomUUID(),
      userId: userId || null,
      sessionHash: sessionHash || null,
      changeType: 'PREFERENCE_DELETED',
      summary: { deletedAt: new Date().toISOString() },
      createdAt: new Date().toISOString(),
    });
  }

  async listHistory(userId?: string, sessionHash?: string): Promise<StoredHistoryEntry[]> {
    if (!userId && !sessionHash) return [];

    if (this.canUsePrisma()) {
      const rows = await this.prisma.preferenceHistory.findMany({
        where: userId ? { userId } : { sessionHash },
        orderBy: { createdAt: 'desc' },
        take: 50,
      });
      return rows.map((r) => ({
        id: r.id,
        preferenceId: r.preferenceId,
        userId: r.userId,
        sessionHash: r.sessionHash,
        changeType: r.changeType,
        summary: (r.summary as Record<string, unknown>) || {},
        createdAt: r.createdAt.toISOString(),
      }));
    }

    return this.memHistory
      .filter((h) => (userId ? h.userId === userId : h.sessionHash === sessionHash))
      .slice(0, 50);
  }

  async saveConsent(
    userId: string | undefined,
    sessionHash: string | undefined,
    scope: ConsentScope,
    granted: boolean,
    policyText?: string,
  ): Promise<StoredConsentEntry> {
    const resolvedPolicy = policyText || APPROVED_CONSENT_COPY;
    const now = new Date();

    if (this.canUsePrisma()) {
      const existing = await this.prisma.userConsent.findFirst({
        where: { ...(userId ? { userId } : { sessionHash }), scope: scope as any },
      });
      const row = existing
        ? await this.prisma.userConsent.update({
            where: { id: existing.id },
            data: {
              granted,
              policyText: resolvedPolicy,
              grantedAt: granted ? now : existing.grantedAt,
              withdrawnAt: granted ? null : now,
            },
          })
        : await this.prisma.userConsent.create({
            data: {
              userId: userId || undefined,
              sessionHash: sessionHash || undefined,
              scope: scope as any,
              granted,
              policyText: resolvedPolicy,
              grantedAt: granted ? now : null,
              withdrawnAt: granted ? null : now,
            },
          });

      return {
        id: row.id,
        userId: row.userId,
        sessionHash: row.sessionHash,
        scope,
        granted: row.granted,
        policyText: row.policyText,
        grantedAt: row.grantedAt?.toISOString() || null,
        withdrawnAt: row.withdrawnAt?.toISOString() || null,
      };
    }

    const key = `${this.getMemKey(userId, sessionHash)}:${scope}`;
    const prev = this.memConsents.get(key);
    const entry: StoredConsentEntry = {
      id: prev?.id || crypto.randomUUID(),
      userId: userId || null,
      sessionHash: sessionHash || null,
      scope,
      granted,
      policyText: resolvedPolicy,
      grantedAt: granted ? now.toISOString() : prev?.grantedAt || null,
      withdrawnAt: granted ? null : now.toISOString(),
    };
    this.memConsents.set(key, entry);
    return entry;
  }

  async createDeletionRequest(
    userId: string | undefined,
    email: string,
    scope: string,
    reason?: string,
  ): Promise<StoredDeletionRequest> {
    const referenceNumber = `DEL-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

    if (this.canUsePrisma()) {
      const row = await this.prisma.dataDeletionRequest.create({
        data: {
          userId: userId || undefined,
          referenceNumber,
          requesterEmail: email,
          scope,
          reason: reason || undefined,
          status: 'SUBMITTED',
        },
      });
      return {
        id: row.id,
        userId: row.userId,
        referenceNumber: row.referenceNumber,
        requesterEmail: row.requesterEmail,
        scope: row.scope,
        reason: row.reason,
        status: row.status,
        createdAt: row.createdAt.toISOString(),
      };
    }

    const created: StoredDeletionRequest = {
      id: crypto.randomUUID(),
      userId: userId || null,
      referenceNumber,
      requesterEmail: email,
      scope,
      reason: reason || null,
      status: 'SUBMITTED',
      createdAt: new Date().toISOString(),
    };
    this.memDeletionRequests.unshift(created);
    return created;
  }

  async listStayReasons(includeInactive = false): Promise<ShortStayReasonDefinition[]> {
    if (this.canUsePrisma()) {
      const rows = await this.prisma.shortStayReasonConfig.findMany({
        where: includeInactive ? undefined : { isActive: true },
        orderBy: { sortOrder: 'asc' },
      });
      if (rows.length > 0) {
        return rows.map((r) => ({
          code: r.code as unknown as ShortStayReason,
          label: r.label,
          description: r.description || '',
          requiresExplanation: r.requiresExplanation,
          isActive: r.isActive,
          sortOrder: r.sortOrder,
        }));
      }
    }
    return Array.from(this.memReasons.values())
      .filter((r) => includeInactive || r.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async updateStayReason(
    code: ShortStayReason,
    patch: Partial<ShortStayReasonDefinition>,
  ): Promise<ShortStayReasonDefinition | null> {
    if (this.canUsePrisma()) {
      const existing = await this.prisma.shortStayReasonConfig.findUnique({
        where: { code: code as any },
      });
      if (existing) {
        const updated = await this.prisma.shortStayReasonConfig.update({
          where: { code: code as any },
          data: {
            ...(patch.label !== undefined && { label: patch.label }),
            ...(patch.description !== undefined && { description: patch.description }),
            ...(patch.isActive !== undefined && { isActive: patch.isActive }),
          },
        });
        return {
          code: updated.code as unknown as ShortStayReason,
          label: updated.label,
          description: updated.description || '',
          requiresExplanation: updated.requiresExplanation,
          isActive: updated.isActive,
          sortOrder: updated.sortOrder,
        };
      }
    }
    const current = this.memReasons.get(code);
    if (!current) return null;
    const updated = { ...current, ...patch };
    this.memReasons.set(code, updated);
    return updated;
  }

  async listStayDurations(includeInactive = false): Promise<StayDurationDefinition[]> {
    if (this.canUsePrisma()) {
      const rows = await this.prisma.stayDurationConfig.findMany({
        where: includeInactive ? undefined : { isActive: true },
        orderBy: { sortOrder: 'asc' },
      });
      if (rows.length > 0) {
        return rows.map((d) => ({
          code: d.code as unknown as StayDurationPreset,
          label: d.label,
          minNights: d.minNights ?? 1,
          maxNights: d.maxNights ?? 90,
          isCustom: d.isCustom,
          isActive: d.isActive,
          sortOrder: d.sortOrder,
        }));
      }
    }
    return Array.from(this.memDurations.values())
      .filter((d) => includeInactive || d.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async updateStayDuration(
    code: StayDurationPreset,
    patch: Partial<StayDurationDefinition>,
  ): Promise<StayDurationDefinition | null> {
    if (this.canUsePrisma()) {
      const existing = await this.prisma.stayDurationConfig.findUnique({
        where: { code: code as any },
      });
      if (existing) {
        const updated = await this.prisma.stayDurationConfig.update({
          where: { code: code as any },
          data: {
            ...(patch.label !== undefined && { label: patch.label }),
            ...(patch.isActive !== undefined && { isActive: patch.isActive }),
          },
        });
        return {
          code: updated.code as unknown as StayDurationPreset,
          label: updated.label,
          minNights: updated.minNights ?? 1,
          maxNights: updated.maxNights ?? 90,
          isCustom: updated.isCustom,
          isActive: updated.isActive,
          sortOrder: updated.sortOrder,
        };
      }
    }
    const current = this.memDurations.get(code);
    if (!current) return null;
    const updated = { ...current, ...patch };
    this.memDurations.set(code, updated);
    return updated;
  }

  async listAmenities(): Promise<StoredAmenityRecord[]> {
    if (this.canUsePrisma()) {
      const rows = await this.prisma.amenity.findMany({
        orderBy: [{ category: 'asc' }, { name: 'asc' }],
      });
      if (rows.length > 0) {
        return rows.map((row) => ({
          id: row.id,
          name: row.name,
          code: row.code,
          category: row.category,
          icon: row.icon ?? null,
        }));
      }
    }
    return Array.from(this.memAmenities.values()).sort(
      (a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name),
    );
  }

  async createAmenity(dto: CreateAmenityDto): Promise<StoredAmenityRecord> {
    const normalizedCode = dto.code
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, '_');
    if (this.canUsePrisma()) {
      const created = await this.prisma.amenity.create({
        data: {
          name: dto.name.trim(),
          code: normalizedCode,
          category: dto.category.trim(),
          icon: dto.icon?.trim() || null,
        },
      });
      return {
        id: created.id,
        name: created.name,
        code: created.code,
        category: created.category,
        icon: created.icon ?? null,
      };
    }

    const record: StoredAmenityRecord = {
      id: `amen-${crypto.randomUUID().slice(0, 8)}`,
      name: dto.name.trim(),
      code: normalizedCode,
      category: dto.category.trim(),
      icon: dto.icon?.trim() || null,
    };
    this.memAmenities.set(record.id, record);
    return record;
  }

  async updateAmenity(id: string, dto: UpdateAmenityDto): Promise<StoredAmenityRecord | null> {
    if (this.canUsePrisma()) {
      const existing = await this.prisma.amenity.findUnique({ where: { id } });
      if (!existing) return null;
      const updated = await this.prisma.amenity.update({
        where: { id },
        data: {
          ...(dto.name !== undefined && { name: dto.name.trim() }),
          ...(dto.category !== undefined && { category: dto.category.trim() }),
          ...(dto.icon !== undefined && { icon: dto.icon.trim() || null }),
        },
      });
      return {
        id: updated.id,
        name: updated.name,
        code: updated.code,
        category: updated.category,
        icon: updated.icon ?? null,
      };
    }

    const current = this.memAmenities.get(id);
    if (!current) return null;
    const updated: StoredAmenityRecord = {
      ...current,
      ...(dto.name !== undefined && { name: dto.name.trim() }),
      ...(dto.category !== undefined && { category: dto.category.trim() }),
      ...(dto.icon !== undefined && { icon: dto.icon.trim() || null }),
    };
    this.memAmenities.set(id, updated);
    return updated;
  }

  async listPropertyTypeConfigs(includeInactive = false): Promise<PropertyTypeConfigDefinition[]> {
    let configs = Array.from(this.memPropertyTypes.values());

    if (this.canUsePrisma()) {
      const setting = await this.prisma.systemSetting.findUnique({
        where: { key: 'onboarding.property_types' },
      });
      if (setting && Array.isArray(setting.value)) {
        const persisted = setting.value as unknown as PropertyTypeConfigDefinition[];
        if (persisted.length > 0) {
          configs = persisted;
        }
      }
    }

    return configs
      .filter((item) => includeInactive || item.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async updatePropertyTypeConfig(
    code: PropertyType,
    dto: UpdatePropertyTypeConfigDto,
  ): Promise<PropertyTypeConfigDefinition | null> {
    const existingList = await this.listPropertyTypeConfigs(true);
    const target = existingList.find((item) => item.code === code);
    if (!target) return null;

    const updatedItem: PropertyTypeConfigDefinition = {
      ...target,
      ...(dto.label !== undefined && { label: dto.label.trim() }),
      ...(dto.isActive !== undefined && { isActive: dto.isActive }),
    };

    const nextList = existingList.map((item) => (item.code === code ? updatedItem : item));
    this.memPropertyTypes.set(code, updatedItem);

    if (this.canUsePrisma()) {
      await this.prisma.systemSetting.upsert({
        where: { key: 'onboarding.property_types' },
        update: {
          value: nextList as unknown as any,
          description: 'Property type taxonomy visibility and labels',
        },
        create: {
          key: 'onboarding.property_types',
          value: nextList as unknown as any,
          description: 'Property type taxonomy visibility and labels',
        },
      });
    }

    return updatedItem;
  }

  async getCandidateProperties(): Promise<CandidatePropertyRecord[]> {
    if (this.canUsePrisma()) {
      const props = await this.prisma.property.findMany({
        where: {
          status: 'APPROVED',
          isAvailable: true,
          deletedAt: null,
          locality: { isActive: true, deletedAt: null },
        },
        include: {
          locality: true,
          images: { where: { moderationStatus: 'APPROVED' }, orderBy: { sortOrder: 'asc' } },
          amenities: { include: { amenity: true } },
          landlord: { select: { id: true, fullName: true, isVerified: true } },
          reviews: { where: { status: 'APPROVED' }, select: { overallRating: true } },
          bookings: {
            where: { status: { in: ['REQUESTED', 'CONFIRMED', 'ACTIVE'] as any } },
            select: { startDate: true, endDate: true },
          },
        },
        take: 100,
      });

      const reportCounts = await this.prisma.report.groupBy({
        by: ['targetId'],
        where: { status: 'OPEN', targetType: 'PROPERTY' },
        _count: { id: true },
      });
      const reportMap = new Map<string, number>();
      for (const r of reportCounts) {
        if (r.targetId) {
          const countVal = typeof r._count === 'object' && r._count ? (r._count.id ?? 0) : 0;
          reportMap.set(r.targetId, countVal);
        }
      }

      return props.map((p) => {
        const ratings = p.reviews.map((rev) => rev.overallRating);
        const avg = ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : null;
        return {
          id: p.id,
          title: p.title,
          slug: p.slug,
          description: p.description,
          eligibility: p.eligibility as unknown as PropertyEligibility,
          propertyType: p.propertyType as unknown as PropertyType,
          status: p.status,
          monthlyRentPkr: Number(p.monthlyRentPkr),
          dailyRentPkr: p.dailyRentPkr ? Number(p.dailyRentPkr) : null,
          weeklyRentPkr: p.weeklyRentPkr ? Number(p.weeklyRentPkr) : null,
          securityDepositPkr: Number(p.securityDepositPkr),
          bedrooms: p.bedrooms,
          bathrooms: p.bathrooms,
          areaSqFt: p.areaSqFt ? Number(p.areaSqFt) : null,
          furnishing: p.furnishing,
          genderPolicy: p.genderPolicy as any,
          supportsShortStay: p.supportsShortStay,
          minStayDays: p.minStayDays,
          maxStayDays: p.maxStayDays,
          allowedStayReasons: Array.isArray(p.allowedStayReasons)
            ? (p.allowedStayReasons as string[])
            : undefined,
          maxOccupancy: p.maxOccupancy,
          isAccessible: p.isAccessible,
          petPolicy: p.petPolicy,
          parkingAvailable: p.parkingAvailable,
          hasWorkspace: p.hasWorkspace,
          hasKitchen: p.hasKitchen,
          hasLaundry: p.hasLaundry,
          hasWifi: p.hasWifi,
          hasMess: p.hasMess,
          separateEntrance: p.separateEntrance,
          studyFriendly: p.studyFriendly,
          familyFriendly: p.familyFriendly,
          publicTransportNearby: p.publicTransportNearby,
          addressNote: p.addressNote,
          isAvailable: p.isAvailable,
          isFeatured: p.isFeatured,
          createdAt: p.createdAt,
          locality: {
            id: p.locality.id,
            name: p.locality.name,
            slug: p.locality.slug,
            postalCode: p.locality.postalCode,
            isActive: p.locality.isActive,
          },
          amenities: p.amenities.map((a) => ({
            id: a.amenity.id,
            name: a.amenity.name,
            code: a.amenity.code,
            category: a.amenity.category,
          })),
          images: p.images.map((i) => ({
            id: i.id,
            url: i.url,
            caption: i.caption,
            isPrimary: i.isPrimary,
            sortOrder: i.sortOrder,
          })),
          landlord: {
            id: p.landlord.id,
            name: p.landlord.fullName,
            isVerified: p.landlord.isVerified,
          },
          reviewStats: { averageRating: avg, totalReviews: ratings.length },
          activeReportCount: reportMap.get(p.id) || 0,
          bookedDateRanges: p.bookings.map((b) => ({
            startDate: b.startDate.toISOString().slice(0, 10),
            endDate: b.endDate.toISOString().slice(0, 10),
          })),
        };
      });
    }

    return [];
  }

  async getAnonymizedAnalytics() {
    let allPrefs: StoredPreferenceState[] = [];
    if (this.canUsePrisma()) {
      const rows = await this.prisma.userPreference.findMany();
      allPrefs = rows.map((r) => this.mapPrismaPreference(r));
    } else {
      const seen = new Set<string>();
      for (const val of this.memPrefs.values()) {
        if (!seen.has(val.id)) {
          seen.add(val.id);
          allPrefs.push(val);
        }
      }
    }

    const intentCounts: Record<string, number> = {};
    const categoryDistribution: Record<string, number> = {};
    const stayPurposeDistribution: Record<string, number> = {};
    const stayDurationDistribution: Record<string, number> = {};
    const shortStayReasonDistribution: Record<string, number> = {};
    const genderPreferenceDistribution: Record<string, number> = {};
    const localityCounts: Record<string, number> = {};
    const budgetDistribution: Record<string, number> = {
      under_15k: 0,
      '15k_30k': 0,
      '30k_60k': 0,
      above_60k: 0,
    };
    const propertyTypeDemand: Record<string, number> = {};
    const amenityDemand: Record<string, number> = {};
    let accessibilityDemandCount = 0;

    for (const p of allPrefs) {
      if (p.primaryIntent) intentCounts[p.primaryIntent] = (intentCounts[p.primaryIntent] || 0) + 1;
      if (p.renterCategory) {
        categoryDistribution[p.renterCategory] = (categoryDistribution[p.renterCategory] || 0) + 1;
      }
      if (p.shortStayReason) {
        stayPurposeDistribution[p.shortStayReason] =
          (stayPurposeDistribution[p.shortStayReason] || 0) + 1;
        shortStayReasonDistribution[p.shortStayReason] =
          (shortStayReasonDistribution[p.shortStayReason] || 0) + 1;
      }
      if (p.stayDurationPreset) {
        stayDurationDistribution[p.stayDurationPreset] =
          (stayDurationDistribution[p.stayDurationPreset] || 0) + 1;
      }
      if (p.genderPreference) {
        genderPreferenceDistribution[p.genderPreference] =
          (genderPreferenceDistribution[p.genderPreference] || 0) + 1;
      }
      for (const loc of p.preferredLocalities || []) {
        localityCounts[loc] = (localityCounts[loc] || 0) + 1;
      }
      if (p.maxMonthlyRentPkr) {
        if (p.maxMonthlyRentPkr < 15000) budgetDistribution['under_15k']!++;
        else if (p.maxMonthlyRentPkr <= 30000) budgetDistribution['15k_30k']!++;
        else if (p.maxMonthlyRentPkr <= 60000) budgetDistribution['30k_60k']!++;
        else budgetDistribution['above_60k']!++;
      }
      if (p.preferredPropertyType) {
        propertyTypeDemand[p.preferredPropertyType] =
          (propertyTypeDemand[p.preferredPropertyType] || 0) + 1;
      }
      for (const am of p.requiredAmenities || []) {
        amenityDemand[am] = (amenityDemand[am] || 0) + 1;
      }
      if (p.requiresAccessibility) accessibilityDemandCount++;
    }

    let recommendationViewsCount = 0;
    let recommendationClicksCount = 0;
    let searchQueriesCount = 0;
    let inquiriesCount = 0;

    if (this.canUsePrisma()) {
      [recommendationViewsCount, recommendationClicksCount, searchQueriesCount, inquiriesCount] =
        await Promise.all([
          this.prisma.recommendationEvent.count({ where: { action: 'SERVED' } }),
          this.prisma.recommendationEvent.count({ where: { action: 'CLICKED' } }),
          this.prisma.searchQueryLog.count(),
          this.prisma.inquiry.count(),
        ]);
    }

    return {
      totalSessions: allPrefs.length,
      intentCounts,
      categoryDistribution,
      stayPurposeDistribution,
      stayDurationDistribution,
      shortStayReasonDistribution,
      genderPreferenceDistribution,
      localityDemand: Object.entries(localityCounts).map(([localityId, count]) => ({
        localityId,
        name: localityId,
        count,
      })),
      budgetDistribution,
      propertyTypeDemand,
      amenityDemand,
      accessibilityDemandCount,
      recommendationViewsCount,
      recommendationClicksCount,
      searchQueriesCount,
      inquiriesCount,
    };
  }

  private mapPrismaPreference(record: any): StoredPreferenceState {
    return {
      id: record.id,
      userId: record.userId,
      sessionHash: record.sessionHash,
      primaryIntent: record.primaryIntent,
      renterCategory: record.renterCategory,
      genderPreference: record.genderPreference,
      shortStayReason: record.shortStayReason,
      customReasonExplanation: record.customReasonExplanation,
      stayDurationPreset: record.stayDurationPreset,
      stayStartDate: record.stayStartDate ? record.stayStartDate.toISOString().slice(0, 10) : null,
      stayEndDate: record.stayEndDate ? record.stayEndDate.toISOString().slice(0, 10) : null,
      stayNights: record.stayNights,
      preferredLocalities: Array.isArray(record.preferredLocalities)
        ? record.preferredLocalities
        : [],
      maxMonthlyRentPkr: record.maxMonthlyRentPkr ? Number(record.maxMonthlyRentPkr) : null,
      maxNightlyBudgetPkr: record.maxNightlyBudgetPkr ? Number(record.maxNightlyBudgetPkr) : null,
      maxTotalStayBudgetPkr: record.maxTotalStayBudgetPkr
        ? Number(record.maxTotalStayBudgetPkr)
        : null,
      maxSecurityDepositPkr: record.maxSecurityDepositPkr
        ? Number(record.maxSecurityDepositPkr)
        : null,
      preferredPropertyType: record.preferredPropertyType,
      minBedrooms: record.minBedrooms,
      furnishingPreference: record.furnishingPreference,
      requiredAmenities: Array.isArray(record.requiredAmenities) ? record.requiredAmenities : [],
      moveInDate: record.moveInDate ? record.moveInDate.toISOString().slice(0, 10) : null,
      maxDistanceKm: record.maxDistanceKm ? Number(record.maxDistanceKm) : null,
      requiresPublicTransport: record.requiresPublicTransport,
      requiresParking: record.requiresParking,
      petPolicyPreference: record.petPolicyPreference,
      requiresAccessibility: record.requiresAccessibility,
      occupantsCount: record.occupantsCount,
      preferredContactMethod: record.preferredContactMethod,
      categoryDetails: record.categoryDetails || null,
      consentGranted: Boolean(record.consentGranted),
      consentGrantedAt: record.consentGrantedAt ? record.consentGrantedAt.toISOString() : null,
      expiresAt: record.expiresAt ? record.expiresAt.toISOString() : null,
      updatedAt: record.updatedAt.toISOString(),
    };
  }

  toDtoPreferences(state: StoredPreferenceState | null): OnboardingPreferencesDto | null {
    if (!state) return null;
    return {
      consentGranted: state.consentGranted,
      preferredLocalities: state.preferredLocalities || [],
      maxMonthlyRentPkr: state.maxMonthlyRentPkr ?? undefined,
      maxNightlyBudgetPkr: state.maxNightlyBudgetPkr ?? undefined,
      maxTotalStayBudgetPkr: state.maxTotalStayBudgetPkr ?? undefined,
      maxSecurityDepositPkr: state.maxSecurityDepositPkr ?? undefined,
      preferredPropertyType: state.preferredPropertyType ?? undefined,
      minBedrooms: state.minBedrooms ?? undefined,
      furnishingPreference: state.furnishingPreference ?? undefined,
      requiredAmenities: state.requiredAmenities || [],
      moveInDate: state.moveInDate ?? undefined,
      maxDistanceKm: state.maxDistanceKm ?? undefined,
      requiresPublicTransport: state.requiresPublicTransport ?? undefined,
      requiresParking: state.requiresParking ?? undefined,
      petPolicyPreference: state.petPolicyPreference ?? undefined,
      requiresAccessibility: state.requiresAccessibility ?? undefined,
      occupantsCount: state.occupantsCount ?? undefined,
      preferredContactMethod: state.preferredContactMethod ?? undefined,
      categoryDetails: state.categoryDetails ?? undefined,
    };
  }
}
