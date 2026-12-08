import 'package:flutter_test/flutter_test.dart';
import 'package:rental_peshawar_mobile/core/models/onboarding_model.dart';
import 'package:rental_peshawar_mobile/core/models/user_model.dart';

void main() {
  group('Personalized Onboarding & Short-Stay Validation Tests', () {
    test('Job holder requires accommodation type selection before completion', () {
      const incomplete = OnboardingDraftModel(
        primaryIntent: PrimaryIntent.renter,
        renterCategory: TenantType.jobHolder,
      );
      expect(incomplete.hasCompletedIntent, isFalse);

      final femaleOnly = incomplete.copyWith(
        genderPreference: GenderAccommodationPreference.femaleOnly,
      );
      expect(femaleOnly.hasCompletedIntent, isTrue);

      final preferNot = incomplete.copyWith(
        genderPreference: GenderAccommodationPreference.preferNotToSay,
      );
      expect(preferNot.hasCompletedIntent, isTrue);
    });

    test('Short stay validation rejects blank/abusive Other explanation and bad dates', () {
      expect(
        OnboardingValidationHelper.validateStayReason(
          ShortStayReason.otherValidReason,
          'spam',
        ),
        isNotNull,
      );

      expect(
        OnboardingValidationHelper.validateStayReason(
          ShortStayReason.otherValidReason,
          'Scheduled specialist consultation at Lady Reading Hospital',
        ),
        isNull,
      );

      final today = DateTime(2026, 12, 5);
      expect(
        OnboardingValidationHelper.validateCustomStayDates(
          today: today,
          startDate: DateTime(2026, 12, 4),
          endDate: DateTime(2026, 12, 6),
        ),
        isNotNull,
      );

      expect(
        OnboardingValidationHelper.validateCustomStayDates(
          today: today,
          startDate: DateTime(2026, 12, 6),
          endDate: DateTime(2026, 12, 6),
        ),
        isNotNull,
      );

      expect(
        OnboardingValidationHelper.validateCustomStayDates(
          today: today,
          startDate: DateTime(2026, 12, 6),
          endDate: DateTime(2026, 12, 11),
          nights: 5,
        ),
        isNull,
      );
    });

    test('Explainable recommendation parser preserves human-readable reasons', () {
      final item = ExplainableRecommendationModel.fromJson({
        'property': {
          'id': 'prop-short-1',
          'title': 'Hospital Short Stay Suite',
          'slug': 'hospital-suite',
          'eligibility': 'SHORT_STAY_ONLY',
          'propertyType': 'APARTMENT',
          'monthlyRentPkr': 95000,
          'securityDepositPkr': 5000,
          'bedrooms': 2,
          'bathrooms': 2,
          'localityName': 'Hayatabad',
        },
        'reasons': [
          'Supports short stays',
          'Matches your selected dates',
          'Verified landlord',
        ],
      });

      expect(item.reasons.length, 3);
      expect(item.reasons, contains('Supports short stays'));
    });
  });
}
