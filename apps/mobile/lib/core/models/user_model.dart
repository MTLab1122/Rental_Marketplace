enum UserRole {
  tenant,
  landlord,
  admin,
  superAdmin,
}

enum PrimaryIntent {
  landlord,
  renter,
}

enum TenantType {
  student,
  family,
  jobHolder,
  shortStay,
}

extension TenantTypeExt on TenantType {
  String get apiValue {
    switch (this) {
      case TenantType.student:
        return 'STUDENT';
      case TenantType.family:
        return 'FAMILY';
      case TenantType.jobHolder:
        return 'JOB_HOLDER';
      case TenantType.shortStay:
        return 'SHORT_STAY';
    }
  }

  String get label {
    switch (this) {
      case TenantType.student:
        return 'Student';
      case TenantType.family:
        return 'Family';
      case TenantType.jobHolder:
        return 'Job holder or working professional';
      case TenantType.shortStay:
        return 'Short stay';
    }
  }

  static TenantType? fromApiValue(String? raw) {
    switch (raw) {
      case 'STUDENT':
        return TenantType.student;
      case 'FAMILY':
        return TenantType.family;
      case 'JOB_HOLDER':
        return TenantType.jobHolder;
      case 'SHORT_STAY':
        return TenantType.shortStay;
      default:
        return null;
    }
  }
}

enum GenderAccommodationPreference {
  maleOnly,
  femaleOnly,
  mixed,
  preferNotToSay,
}

extension GenderAccommodationPreferenceExt on GenderAccommodationPreference {
  String get apiValue {
    switch (this) {
      case GenderAccommodationPreference.maleOnly:
        return 'MALE_ONLY';
      case GenderAccommodationPreference.femaleOnly:
        return 'FEMALE_ONLY';
      case GenderAccommodationPreference.mixed:
        return 'MIXED';
      case GenderAccommodationPreference.preferNotToSay:
        return 'PREFER_NOT_TO_SAY';
    }
  }

  String get label {
    switch (this) {
      case GenderAccommodationPreference.maleOnly:
        return 'Male-only accommodation';
      case GenderAccommodationPreference.femaleOnly:
        return 'Female-only accommodation';
      case GenderAccommodationPreference.mixed:
        return 'Mixed or shared accommodation';
      case GenderAccommodationPreference.preferNotToSay:
        return 'Prefer not to say';
    }
  }

  static GenderAccommodationPreference? fromApiValue(String? raw) {
    switch (raw) {
      case 'MALE_ONLY':
        return GenderAccommodationPreference.maleOnly;
      case 'FEMALE_ONLY':
        return GenderAccommodationPreference.femaleOnly;
      case 'MIXED':
        return GenderAccommodationPreference.mixed;
      case 'PREFER_NOT_TO_SAY':
        return GenderAccommodationPreference.preferNotToSay;
      default:
        return null;
    }
  }
}

enum ShortStayReason {
  hospitalMedicalCare,
  medicalAppointment,
  academicEvent,
  examOrTest,
  weddingFamilyEvent,
  businessOfficialVisit,
  jobInterview,
  conferenceTraining,
  tourismFamilyVisit,
  otherValidReason,
}

extension ShortStayReasonExt on ShortStayReason {
  String get apiValue {
    switch (this) {
      case ShortStayReason.hospitalMedicalCare:
        return 'HOSPITAL_MEDICAL_CARE';
      case ShortStayReason.medicalAppointment:
        return 'MEDICAL_APPOINTMENT';
      case ShortStayReason.academicEvent:
        return 'ACADEMIC_EVENT';
      case ShortStayReason.examOrTest:
        return 'EXAM_OR_TEST';
      case ShortStayReason.weddingFamilyEvent:
        return 'WEDDING_FAMILY_EVENT';
      case ShortStayReason.businessOfficialVisit:
        return 'BUSINESS_OFFICIAL_VISIT';
      case ShortStayReason.jobInterview:
        return 'JOB_INTERVIEW';
      case ShortStayReason.conferenceTraining:
        return 'CONFERENCE_TRAINING';
      case ShortStayReason.tourismFamilyVisit:
        return 'TOURISM_FAMILY_VISIT';
      case ShortStayReason.otherValidReason:
        return 'OTHER_VALID_REASON';
    }
  }

  String get label {
    switch (this) {
      case ShortStayReason.hospitalMedicalCare:
        return 'Hospital treatment or medical care';
      case ShortStayReason.medicalAppointment:
        return 'Medical test or appointment';
      case ShortStayReason.academicEvent:
        return 'University, college, or school event';
      case ShortStayReason.examOrTest:
        return 'Exam or test';
      case ShortStayReason.weddingFamilyEvent:
        return 'Wedding or family event';
      case ShortStayReason.businessOfficialVisit:
        return 'Business work or official visit';
      case ShortStayReason.jobInterview:
        return 'Job interview';
      case ShortStayReason.conferenceTraining:
        return 'Conference, seminar, or training';
      case ShortStayReason.tourismFamilyVisit:
        return 'Tourism or family visit';
      case ShortStayReason.otherValidReason:
        return 'Other valid reason';
    }
  }
}

enum StayDurationPreset {
  oneDay,
  twoDays,
  threeDays,
  oneWeek,
  twoWeeks,
  oneMonth,
  custom,
}

extension StayDurationPresetExt on StayDurationPreset {
  String get apiValue {
    switch (this) {
      case StayDurationPreset.oneDay:
        return 'ONE_DAY';
      case StayDurationPreset.twoDays:
        return 'TWO_DAYS';
      case StayDurationPreset.threeDays:
        return 'THREE_DAYS';
      case StayDurationPreset.oneWeek:
        return 'ONE_WEEK';
      case StayDurationPreset.twoWeeks:
        return 'TWO_WEEKS';
      case StayDurationPreset.oneMonth:
        return 'ONE_MONTH';
      case StayDurationPreset.custom:
        return 'CUSTOM';
    }
  }

  String get label {
    switch (this) {
      case StayDurationPreset.oneDay:
        return 'One day';
      case StayDurationPreset.twoDays:
        return 'Two days';
      case StayDurationPreset.threeDays:
        return 'Three days';
      case StayDurationPreset.oneWeek:
        return 'One week';
      case StayDurationPreset.twoWeeks:
        return 'Two weeks';
      case StayDurationPreset.oneMonth:
        return 'One month';
      case StayDurationPreset.custom:
        return 'Custom duration';
    }
  }

  int? get presetNights {
    switch (this) {
      case StayDurationPreset.oneDay:
        return 1;
      case StayDurationPreset.twoDays:
        return 2;
      case StayDurationPreset.threeDays:
        return 3;
      case StayDurationPreset.oneWeek:
        return 7;
      case StayDurationPreset.twoWeeks:
        return 14;
      case StayDurationPreset.oneMonth:
        return 30;
      case StayDurationPreset.custom:
        return null;
    }
  }
}

class UserModel {
  final String id;
  final String email;
  final String fullName;
  final String phoneNumber;
  final UserRole role;
  final TenantType? tenantType;
  final bool isVerified;
  final String? institutionName;
  final String? businessName;

  UserModel({
    required this.id,
    required this.email,
    required this.fullName,
    required this.phoneNumber,
    required this.role,
    this.tenantType,
    required this.isVerified,
    this.institutionName,
    this.businessName,
  });

  factory UserModel.fromJson(Map<String, dynamic> json) {
    UserRole parseRole(String? r) {
      switch (r) {
        case 'LANDLORD':
          return UserRole.landlord;
        case 'ADMIN':
          return UserRole.admin;
        case 'SUPER_ADMIN':
          return UserRole.superAdmin;
        default:
          return UserRole.tenant;
      }
    }

    return UserModel(
      id: json['id'] as String,
      email: json['email'] as String,
      fullName: json['fullName'] as String,
      phoneNumber: json['phoneNumber'] as String? ?? '',
      role: parseRole(json['role'] as String?),
      tenantType: TenantTypeExt.fromApiValue(json['tenantType'] as String?),
      isVerified: json['isVerified'] as bool? ?? false,
      institutionName: json['institutionName'] as String?,
      businessName: json['businessName'] as String?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'email': email,
      'fullName': fullName,
      'phoneNumber': phoneNumber,
      'role': role.name.toUpperCase(),
      'tenantType': tenantType?.apiValue,
      'isVerified': isVerified,
      'institutionName': institutionName,
      'businessName': businessName,
    };
  }
}
