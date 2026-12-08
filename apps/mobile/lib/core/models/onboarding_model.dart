import 'property_model.dart';
import 'user_model.dart';

class OnboardingDraftModel {
  final PrimaryIntent? primaryIntent;
  final TenantType? renterCategory;
  final GenderAccommodationPreference? genderPreference;
  final ShortStayReason? shortStayReason;
  final String customReasonExplanation;
  final StayDurationPreset? stayDurationPreset;
  final String stayStartDate;
  final String stayEndDate;
  final int? stayNights;
  final bool consentGranted;
  final List<String> preferredLocalities;
  final int? maxMonthlyRentPkr;
  final int? maxNightlyBudgetPkr;
  final int? maxTotalStayBudgetPkr;
  final int? maxSecurityDepositPkr;
  final String? preferredPropertyType;
  final int? minBedrooms;
  final String? furnishingPreference;
  final List<String> requiredAmenities;
  final String? moveInDate;
  final double? maxDistanceKm;
  final bool requiresPublicTransport;
  final bool requiresParking;
  final String? petPolicyPreference;
  final bool requiresAccessibility;
  final int? occupantsCount;
  final String? preferredContactMethod;
  final Map<String, dynamic> categoryDetails;

  const OnboardingDraftModel({
    this.primaryIntent,
    this.renterCategory,
    this.genderPreference,
    this.shortStayReason,
    this.customReasonExplanation = '',
    this.stayDurationPreset,
    this.stayStartDate = '',
    this.stayEndDate = '',
    this.stayNights,
    this.consentGranted = false,
    this.preferredLocalities = const [],
    this.maxMonthlyRentPkr,
    this.maxNightlyBudgetPkr,
    this.maxTotalStayBudgetPkr,
    this.maxSecurityDepositPkr,
    this.preferredPropertyType,
    this.minBedrooms,
    this.furnishingPreference,
    this.requiredAmenities = const [],
    this.moveInDate,
    this.maxDistanceKm,
    this.requiresPublicTransport = false,
    this.requiresParking = false,
    this.petPolicyPreference,
    this.requiresAccessibility = false,
    this.occupantsCount,
    this.preferredContactMethod,
    this.categoryDetails = const {},
  });

  bool get hasCompletedIntent {
    if (primaryIntent == PrimaryIntent.landlord) return true;
    if (primaryIntent != PrimaryIntent.renter || renterCategory == null) return false;
    if (renterCategory == TenantType.jobHolder && genderPreference == null) return false;
    if (renterCategory == TenantType.shortStay &&
        (shortStayReason == null || stayDurationPreset == null)) {
      return false;
    }
    return true;
  }

  OnboardingDraftModel copyWith({
    PrimaryIntent? primaryIntent,
    TenantType? renterCategory,
    GenderAccommodationPreference? genderPreference,
    ShortStayReason? shortStayReason,
    String? customReasonExplanation,
    StayDurationPreset? stayDurationPreset,
    String? stayStartDate,
    String? stayEndDate,
    int? stayNights,
    bool? consentGranted,
    List<String>? preferredLocalities,
    int? maxMonthlyRentPkr,
    int? maxNightlyBudgetPkr,
    int? maxTotalStayBudgetPkr,
    int? maxSecurityDepositPkr,
    String? preferredPropertyType,
    int? minBedrooms,
    String? furnishingPreference,
    List<String>? requiredAmenities,
    String? moveInDate,
    double? maxDistanceKm,
    bool? requiresPublicTransport,
    bool? requiresParking,
    String? petPolicyPreference,
    bool? requiresAccessibility,
    int? occupantsCount,
    String? preferredContactMethod,
    Map<String, dynamic>? categoryDetails,
  }) {
    return OnboardingDraftModel(
      primaryIntent: primaryIntent ?? this.primaryIntent,
      renterCategory: renterCategory ?? this.renterCategory,
      genderPreference: genderPreference ?? this.genderPreference,
      shortStayReason: shortStayReason ?? this.shortStayReason,
      customReasonExplanation: customReasonExplanation ?? this.customReasonExplanation,
      stayDurationPreset: stayDurationPreset ?? this.stayDurationPreset,
      stayStartDate: stayStartDate ?? this.stayStartDate,
      stayEndDate: stayEndDate ?? this.stayEndDate,
      stayNights: stayNights ?? this.stayNights,
      consentGranted: consentGranted ?? this.consentGranted,
      preferredLocalities: preferredLocalities ?? this.preferredLocalities,
      maxMonthlyRentPkr: maxMonthlyRentPkr ?? this.maxMonthlyRentPkr,
      maxNightlyBudgetPkr: maxNightlyBudgetPkr ?? this.maxNightlyBudgetPkr,
      maxTotalStayBudgetPkr: maxTotalStayBudgetPkr ?? this.maxTotalStayBudgetPkr,
      maxSecurityDepositPkr: maxSecurityDepositPkr ?? this.maxSecurityDepositPkr,
      preferredPropertyType: preferredPropertyType ?? this.preferredPropertyType,
      minBedrooms: minBedrooms ?? this.minBedrooms,
      furnishingPreference: furnishingPreference ?? this.furnishingPreference,
      requiredAmenities: requiredAmenities ?? this.requiredAmenities,
      moveInDate: moveInDate ?? this.moveInDate,
      maxDistanceKm: maxDistanceKm ?? this.maxDistanceKm,
      requiresPublicTransport: requiresPublicTransport ?? this.requiresPublicTransport,
      requiresParking: requiresParking ?? this.requiresParking,
      petPolicyPreference: petPolicyPreference ?? this.petPolicyPreference,
      requiresAccessibility: requiresAccessibility ?? this.requiresAccessibility,
      occupantsCount: occupantsCount ?? this.occupantsCount,
      preferredContactMethod: preferredContactMethod ?? this.preferredContactMethod,
      categoryDetails: categoryDetails ?? this.categoryDetails,
    );
  }
}

class ExplainableRecommendationModel {
  final PropertyModel property;
  final List<String> reasons;

  const ExplainableRecommendationModel({
    required this.property,
    required this.reasons,
  });

  factory ExplainableRecommendationModel.fromJson(Map<String, dynamic> json) {
    final reasonsRaw = json['reasons'] as List<dynamic>?;
    final parsedReasons = reasonsRaw != null
        ? reasonsRaw.map((e) => e.toString()).where((e) => e.isNotEmpty).toList()
        : <String>[];
    if (parsedReasons.isEmpty && json['reasonLabel'] is String) {
      final fallback = (json['reasonLabel'] as String).trim();
      if (fallback.isNotEmpty) parsedReasons.add(fallback);
    }
    return ExplainableRecommendationModel(
      property: PropertyModel.fromJson(json['property'] as Map<String, dynamic>),
      reasons: parsedReasons,
    );
  }
}

class OnboardingValidationHelper {
  static final RegExp _abusivePattern = RegExp(
    r'\b(fuck|shit|bitch|asshole|bastard|idiot|stupid|spam|asdf|qwerty|test123|none|n/a|na)\b',
    caseSensitive: false,
  );
  static final RegExp _meaningfulTextPattern = RegExp(r'[a-zA-Z\u0600-\u06FF]{3,}');

  static String? validateStayReason(
    ShortStayReason? reason,
    String customExplanation,
  ) {
    if (reason == null) return 'Select your stay reason.';
    if (reason == ShortStayReason.otherValidReason) {
      final trimmed = customExplanation.trim();
      if (trimmed.isEmpty) {
        return 'Enter a brief explanation for your stay in Peshawar.';
      }
      if (trimmed.length < 10) {
        return 'Explanation must be at least 10 characters.';
      }
      if (trimmed.length > 300) {
        return 'Explanation cannot exceed 300 characters.';
      }
      if (!_meaningfulTextPattern.hasMatch(trimmed) ||
          _abusivePattern.hasMatch(trimmed) ||
          trimmed.contains('http://') ||
          trimmed.contains('https://')) {
        return 'Enter a respectful, clear, valid stay reason.';
      }
    }
    return null;
  }

  static String? validateCustomStayDates({
    required DateTime today,
    required DateTime? startDate,
    required DateTime? endDate,
    int? nights,
  }) {
    if (startDate == null) return 'Enter your check-in date.';
    if (endDate == null) return 'Enter your check-out date.';
    final normalizedToday = DateTime(today.year, today.month, today.day);
    final normalizedStart = DateTime(startDate.year, startDate.month, startDate.day);
    final normalizedEnd = DateTime(endDate.year, endDate.month, endDate.day);

    if (normalizedStart.isBefore(normalizedToday)) {
      return 'Start date must be today or later.';
    }
    final computedNights = normalizedEnd.difference(normalizedStart).inDays;
    if (computedNights <= 0) {
      return 'End date must be after start date.';
    }
    if (computedNights > 90) {
      return 'Short stays cannot exceed 90 nights.';
    }
    if (nights != null && nights != computedNights) {
      return 'Number of nights must match the selected dates ($computedNights nights).';
    }
    return null;
  }
}
