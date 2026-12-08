import { PrismaClient, UserRoleName } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import {
  PESHAWAR_LOCALITIES_CONFIG,
  PESHAWAR_SERVICE_BOUNDARY_POLYGON,
} from '@rental-peshawar/config';

const prisma = new PrismaClient();

async function main() {
  const isProdReferenceOnly =
    process.argv.includes('--production-reference-only') ||
    process.env['NODE_ENV'] === 'production';

  process.stdout.write('Starting Peshawar Rental Marketplace database seeding...\n');
  if (isProdReferenceOnly) {
    process.stdout.write(
      'Operational Reference Seeding Mode Active: strictly operational reference data (Roles, Permissions, Amenities, Initial Peshawar Localities, Service Boundary). Zero fake properties/users/analytics.\n',
    );
  }

  // 1. Roles
  const rolesData = [
    {
      name: UserRoleName.SUPER_ADMIN,
      description: 'Super Administrator with complete system access and security governance',
    },
    {
      name: UserRoleName.ADMIN,
      description:
        'Administrative staff with listing moderation, report handling, and user verification access',
    },
    { name: UserRoleName.LANDLORD, description: 'Verified property owner or real estate manager' },
    {
      name: UserRoleName.TENANT,
      description: 'Registered tenant (Student or Family classification)',
    },
  ];

  const rolesMap = new Map<UserRoleName, string>();

  for (const roleItem of rolesData) {
    const role = await prisma.role.upsert({
      where: { name: roleItem.name },
      update: { description: roleItem.description },
      create: roleItem,
    });
    rolesMap.set(role.name, role.id);
  }
  process.stdout.write('System roles seeded.\n');

  // 2. Granular Permissions
  const permissionsData = [
    // Property Permissions
    {
      code: 'property:create',
      module: 'property',
      description: 'Create new property listings in DRAFT status',
    },
    {
      code: 'property:read_all',
      module: 'property',
      description: 'Read all properties including unapproved',
    },
    {
      code: 'property:update_own',
      module: 'property',
      description: 'Update own property listings',
    },
    {
      code: 'property:update_any',
      module: 'property',
      description: 'Modify any listing regardless of owner',
    },
    {
      code: 'property:delete_own',
      module: 'property',
      description: 'Soft delete own property listings',
    },
    {
      code: 'property:delete_any',
      module: 'property',
      description: 'Soft delete any property listing',
    },
    {
      code: 'property:approve',
      module: 'property',
      description: 'Approve pending property listings for public discovery',
    },
    {
      code: 'property:reject',
      module: 'property',
      description: 'Reject submitted property listings',
    },
    {
      code: 'property:suspend',
      module: 'property',
      description: 'Suspend active public properties',
    },

    // Locality & Geo Permissions
    {
      code: 'locality:manage',
      module: 'locality',
      description: 'Create, update, or archive Peshawar localities',
    },

    // Inquiries & Messaging Permissions
    {
      code: 'inquiry:create',
      module: 'inquiry',
      description: 'Submit rental inquiry for eligible property',
    },
    { code: 'inquiry:read_own', module: 'inquiry', description: 'View own rental inquiries' },
    { code: 'inquiry:respond', module: 'inquiry', description: 'Respond to tenant inquiries' },

    // User Governance & Moderation
    { code: 'user:read_all', module: 'user', description: 'Inspect all platform users' },
    { code: 'user:suspend', module: 'user', description: 'Suspend abusive or fraudulent users' },
    {
      code: 'user:verify',
      module: 'user',
      description: 'Verify landlord CNICs and student ID cards',
    },
    {
      code: 'admin:manage',
      module: 'admin',
      description: 'Manage admin roles and security parameters',
    },
    {
      code: 'audit:read',
      module: 'audit',
      description: 'Access audit logs and compliance history',
    },
  ];

  const permissionIds: { id: string; code: string }[] = [];

  for (const perm of permissionsData) {
    const permission = await prisma.permission.upsert({
      where: { code: perm.code },
      update: { description: perm.description, module: perm.module },
      create: perm,
    });
    permissionIds.push({ id: permission.id, code: permission.code });
  }
  process.stdout.write(`${permissionIds.length} permissions seeded.\n`);

  // Associate Permissions with Roles
  const superAdminRoleId = rolesMap.get(UserRoleName.SUPER_ADMIN)!;
  const adminRoleId = rolesMap.get(UserRoleName.ADMIN)!;
  const landlordRoleId = rolesMap.get(UserRoleName.LANDLORD)!;
  const tenantRoleId = rolesMap.get(UserRoleName.TENANT)!;

  for (const perm of permissionIds) {
    // SUPER_ADMIN has every permission
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: superAdminRoleId, permissionId: perm.id } },
      update: {},
      create: { roleId: superAdminRoleId, permissionId: perm.id },
    });

    // ADMIN has moderation permissions
    if (
      perm.code.startsWith('property:approve') ||
      perm.code.startsWith('property:reject') ||
      perm.code.startsWith('property:suspend') ||
      perm.code.startsWith('property:read_all') ||
      perm.code.startsWith('user:') ||
      perm.code.startsWith('locality:') ||
      perm.code.startsWith('audit:read')
    ) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: adminRoleId, permissionId: perm.id } },
        update: {},
        create: { roleId: adminRoleId, permissionId: perm.id },
      });
    }

    // LANDLORD permissions
    if (
      perm.code === 'property:create' ||
      perm.code === 'property:update_own' ||
      perm.code === 'property:delete_own' ||
      perm.code === 'inquiry:respond'
    ) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: landlordRoleId, permissionId: perm.id } },
        update: {},
        create: { roleId: landlordRoleId, permissionId: perm.id },
      });
    }

    // TENANT permissions
    if (perm.code === 'inquiry:create' || perm.code === 'inquiry:read_own') {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: tenantRoleId, permissionId: perm.id } },
        update: {},
        create: { roleId: tenantRoleId, permissionId: perm.id },
      });
    }
  }

  // 3. Initial Super Admin User (requires explicit environment credentials; zero default passwords)
  const adminEmail = process.env['ADMIN_EMAIL'];
  const adminPassword = process.env['ADMIN_PASSWORD'];
  const adminPhone = process.env['ADMIN_PHONE'] || '+923000000000';

  if (adminEmail && adminPassword && !adminPassword.includes('PeshawarAdmin2026')) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);

    const adminUser = await prisma.user.upsert({
      where: { email: adminEmail },
      update: {
        passwordHash,
        isVerified: true,
        fullName: 'Chief Administrator (Peshawar)',
        phoneNumber: adminPhone,
      },
      create: {
        email: adminEmail,
        phoneNumber: adminPhone,
        passwordHash,
        fullName: 'Chief Administrator (Peshawar)',
        isVerified: true,
        adminProfile: {
          create: {
            department: 'Executive Governance',
            designation: 'Lead Platform Administrator',
            canModerate: true,
          },
        },
      },
    });

    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: adminUser.id, roleId: superAdminRoleId } },
      update: {},
      create: { userId: adminUser.id, roleId: superAdminRoleId },
    });
    process.stdout.write('Super Admin provisioned from explicit environment configuration.\n');
  } else {
    process.stdout.write(
      'Skipping Super Admin account creation (provide explicit ADMIN_EMAIL and ADMIN_PASSWORD env vars to provision).\n',
    );
  }

  // 4. Initial Standard Amenities
  const amenitiesData = [
    { name: 'Backup Generator / UPS', code: 'BACKUP_POWER', category: 'UTILITIES', icon: 'bolt' },
    {
      name: 'High-Speed Internet (Fiber)',
      code: 'HIGH_SPEED_WIFI',
      category: 'UTILITIES',
      icon: 'wifi',
    },
    { name: 'Attached Bathroom', code: 'ATTACHED_BATH', category: 'COMFORT', icon: 'bathtub' },
    {
      name: 'Dedicated Car Parking',
      code: 'CAR_PARKING',
      category: 'FACILITIES',
      icon: 'directions_car',
    },
    { name: '24/7 Security & CCTV', code: 'SECURITY_CCTV', category: 'SECURITY', icon: 'shield' },
    {
      name: 'Continuous Water Supply (Bore)',
      code: 'WATER_BORE',
      category: 'UTILITIES',
      icon: 'water_drop',
    },
    {
      name: 'Furnished (Bed, Wardrobe, Desk)',
      code: 'FURNISHED',
      category: 'FURNISHING',
      icon: 'bed',
    },
    {
      name: 'Separate Kitchen with Gas Line',
      code: 'KITCHEN_GAS',
      category: 'FACILITIES',
      icon: 'kitchen',
    },
    {
      name: 'Air Conditioning / Geyser',
      code: 'CLIMATE_CONTROL',
      category: 'COMFORT',
      icon: 'ac_unit',
    },
    {
      name: 'Solar Energy Inverter',
      code: 'SOLAR_POWER',
      category: 'UTILITIES',
      icon: 'solar_power',
    },
  ];

  for (const amenity of amenitiesData) {
    await prisma.amenity.upsert({
      where: { code: amenity.code },
      update: { name: amenity.name, category: amenity.category, icon: amenity.icon },
      create: amenity,
    });
  }
  process.stdout.write(`${amenitiesData.length} amenities seeded.\n`);

  // 5. Initial 15 Verified Localities in Peshawar
  for (let i = 0; i < PESHAWAR_LOCALITIES_CONFIG.length; i++) {
    const loc = PESHAWAR_LOCALITIES_CONFIG[i]!;
    await prisma.locality.upsert({
      where: { slug: loc.slug },
      update: {
        name: loc.name,
        description: loc.description,
        postalCode: loc.postalCode,
        latitude: loc.centerCoordinates.latitude,
        longitude: loc.centerCoordinates.longitude,
        boundaryGeoJson: {
          type: 'Polygon',
          coordinates: [PESHAWAR_SERVICE_BOUNDARY_POLYGON],
        },
        sortOrder: i + 1,
        isActive: true,
      },
      create: {
        name: loc.name,
        slug: loc.slug,
        description: loc.description,
        postalCode: loc.postalCode,
        latitude: loc.centerCoordinates.latitude,
        longitude: loc.centerCoordinates.longitude,
        boundaryGeoJson: {
          type: 'Polygon',
          coordinates: [PESHAWAR_SERVICE_BOUNDARY_POLYGON],
        },
        sortOrder: i + 1,
        isActive: true,
      },
    });
  }
  process.stdout.write(`${PESHAWAR_LOCALITIES_CONFIG.length} Peshawar localities seeded.\n`);

  // 6. Short-Stay Reason & Duration Policy Configurations
  const shortStayReasons = [
    {
      code: 'HOSPITAL_MEDICAL_CARE',
      label: 'Hospital treatment or medical care',
      description:
        'Inpatient or outpatient medical care at Peshawar hospitals (KTH, HMC, LRH, RMI).',
      requiresExplanation: false,
      sortOrder: 1,
    },
    {
      code: 'MEDICAL_APPOINTMENT',
      label: 'Medical test or appointment',
      description: 'Scheduled diagnostic lab tests or specialist consultations.',
      requiresExplanation: false,
      sortOrder: 2,
    },
    {
      code: 'ACADEMIC_EVENT',
      label: 'University, college, or school event',
      description: 'Convocation, symposium, admission orientation, or academic visit.',
      requiresExplanation: false,
      sortOrder: 3,
    },
    {
      code: 'EXAM_OR_TEST',
      label: 'Exam or test',
      description: 'Entry tests, ETEA, MDCAT, CSS/PMS, or university examinations.',
      requiresExplanation: false,
      sortOrder: 4,
    },
    {
      code: 'WEDDING_FAMILY_EVENT',
      label: 'Wedding or family event',
      description: 'Attending a family wedding or verified family gathering in Peshawar.',
      requiresExplanation: false,
      sortOrder: 5,
    },
    {
      code: 'BUSINESS_OFFICIAL_VISIT',
      label: 'Business work or official visit',
      description: 'Short-term official, government, NGO, or corporate duty.',
      requiresExplanation: false,
      sortOrder: 6,
    },
    {
      code: 'JOB_INTERVIEW',
      label: 'Job interview',
      description: 'Scheduled employment interview or assessment.',
      requiresExplanation: false,
      sortOrder: 7,
    },
    {
      code: 'CONFERENCE_TRAINING',
      label: 'Conference, seminar, or training',
      description: 'Professional workshop, seminar, or technical training.',
      requiresExplanation: false,
      sortOrder: 8,
    },
    {
      code: 'TOURISM_FAMILY_VISIT',
      label: 'Tourism or family visit',
      description: 'Cultural visit or visiting relatives within Peshawar municipal area.',
      requiresExplanation: false,
      sortOrder: 9,
    },
    {
      code: 'OTHER_VALID_REASON',
      label: 'Other valid reason',
      description: 'Specific valid stay purpose explained explicitly.',
      requiresExplanation: true,
      sortOrder: 10,
    },
  ] as const;

  for (const r of shortStayReasons) {
    await prisma.shortStayReasonConfig.upsert({
      where: { code: r.code as any },
      update: {
        label: r.label,
        description: r.description,
        requiresExplanation: r.requiresExplanation,
        sortOrder: r.sortOrder,
        isActive: true,
      },
      create: {
        code: r.code as any,
        label: r.label,
        description: r.description,
        requiresExplanation: r.requiresExplanation,
        sortOrder: r.sortOrder,
        isActive: true,
      },
    });
  }

  const stayDurations = [
    {
      code: 'ONE_DAY',
      label: 'One day',
      minNights: 1,
      maxNights: 1,
      isCustom: false,
      sortOrder: 1,
    },
    {
      code: 'TWO_DAYS',
      label: 'Two days',
      minNights: 2,
      maxNights: 2,
      isCustom: false,
      sortOrder: 2,
    },
    {
      code: 'THREE_DAYS',
      label: 'Three days',
      minNights: 3,
      maxNights: 3,
      isCustom: false,
      sortOrder: 3,
    },
    {
      code: 'ONE_WEEK',
      label: 'One week',
      minNights: 7,
      maxNights: 7,
      isCustom: false,
      sortOrder: 4,
    },
    {
      code: 'TWO_WEEKS',
      label: 'Two weeks',
      minNights: 14,
      maxNights: 14,
      isCustom: false,
      sortOrder: 5,
    },
    {
      code: 'ONE_MONTH',
      label: 'One month',
      minNights: 30,
      maxNights: 30,
      isCustom: false,
      sortOrder: 6,
    },
    {
      code: 'CUSTOM',
      label: 'Custom duration',
      minNights: 1,
      maxNights: 90,
      isCustom: true,
      sortOrder: 7,
    },
  ] as const;

  for (const d of stayDurations) {
    await prisma.stayDurationConfig.upsert({
      where: { code: d.code as any },
      update: {
        label: d.label,
        minNights: d.minNights,
        maxNights: d.maxNights,
        isCustom: d.isCustom,
        sortOrder: d.sortOrder,
        isActive: true,
      },
      create: {
        code: d.code as any,
        label: d.label,
        minNights: d.minNights,
        maxNights: d.maxNights,
        isCustom: d.isCustom,
        sortOrder: d.sortOrder,
        isActive: true,
      },
    });
  }

  process.stdout.write('Seeding successfully completed.\n');
}

main()
  .catch((e) => {
    process.stderr.write(`Seeding error: ${String(e)}\n`);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
