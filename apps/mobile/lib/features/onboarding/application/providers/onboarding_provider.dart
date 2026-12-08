import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/models/onboarding_model.dart';
import '../../../../core/models/user_model.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/storage/secure_storage_service.dart';
import '../../../auth/application/providers/auth_provider.dart';

class OnboardingState {
  final OnboardingDraftModel draft;
  final List<ExplainableRecommendationModel> recommendations;
  final bool isLoading;
  final String? error;

  const OnboardingState({
    this.draft = const OnboardingDraftModel(),
    this.recommendations = const [],
    this.isLoading = false,
    this.error,
  });

  OnboardingState copyWith({
    OnboardingDraftModel? draft,
    List<ExplainableRecommendationModel>? recommendations,
    bool? isLoading,
    String? error,
  }) {
    return OnboardingState(
      draft: draft ?? this.draft,
      recommendations: recommendations ?? this.recommendations,
      isLoading: isLoading ?? this.isLoading,
      error: error,
    );
  }
}

class OnboardingNotifier extends StateNotifier<OnboardingState> {
  final ApiClient _apiClient;
  final SecureStorageService _storage;

  OnboardingNotifier(this._apiClient, this._storage) : super(const OnboardingState());

  void updateDraft(OnboardingDraftModel updated) {
    state = state.copyWith(draft: updated, error: null);
  }

  Future<bool> submitIntent({
    required PrimaryIntent primaryIntent,
    TenantType? renterCategory,
    GenderAccommodationPreference? genderPreference,
    ShortStayReason? shortStayReason,
    String? customReasonExplanation,
    StayDurationPreset? stayDurationPreset,
    String? stayStartDate,
    String? stayEndDate,
    int? stayNights,
  }) async {
    state = state.copyWith(isLoading: true, error: null);
    try {
      final sessionId = await _storage.getOnboardingSessionId();
      final payload = <String, dynamic>{
        'primaryIntent': primaryIntent == PrimaryIntent.landlord ? 'LANDLORD' : 'RENTER',
        if (renterCategory != null) 'renterCategory': renterCategory.apiValue,
        if (genderPreference != null) 'genderPreference': genderPreference.apiValue,
        if (shortStayReason != null) 'shortStayReason': shortStayReason.apiValue,
        if (customReasonExplanation != null && customReasonExplanation.isNotEmpty)
          'customReasonExplanation': customReasonExplanation,
        if (stayDurationPreset != null) 'stayDurationPreset': stayDurationPreset.apiValue,
        if (stayStartDate != null && stayStartDate.isNotEmpty) 'stayStartDate': stayStartDate,
        if (stayEndDate != null && stayEndDate.isNotEmpty) 'stayEndDate': stayEndDate,
        if (stayNights != null) 'stayNights': stayNights,
      };

      final response = await _apiClient.post(
        '/onboarding/intent',
        data: payload,
        options: sessionId != null ? null : null,
      );
      final data = response.data['data'] ?? response.data;
      if (data is Map && data['sessionId'] is String) {
        await _storage.saveOnboardingSessionId(data['sessionId'] as String);
      }
      if (renterCategory != null) {
        await _storage.saveTenantType(renterCategory);
      }

      state = state.copyWith(
        isLoading: false,
        draft: state.draft.copyWith(
          primaryIntent: primaryIntent,
          renterCategory: renterCategory,
          genderPreference: genderPreference,
          shortStayReason: shortStayReason,
          customReasonExplanation: customReasonExplanation ?? '',
          stayDurationPreset: stayDurationPreset,
          stayStartDate: stayStartDate ?? '',
          stayEndDate: stayEndDate ?? '',
          stayNights: stayNights,
        ),
      );
      return true;
    } catch (_) {
      // Preserve verified local selection gracefully when backend offline
      state = state.copyWith(
        isLoading: false,
        draft: state.draft.copyWith(
          primaryIntent: primaryIntent,
          renterCategory: renterCategory,
          genderPreference: genderPreference,
          shortStayReason: shortStayReason,
          customReasonExplanation: customReasonExplanation ?? '',
          stayDurationPreset: stayDurationPreset,
          stayStartDate: stayStartDate ?? '',
          stayEndDate: stayEndDate ?? '',
          stayNights: stayNights,
        ),
      );
      return true;
    }
  }

  Future<void> savePreferencesAndLoadRecommendations() async {
    final d = state.draft;
    if (!d.consentGranted) {
      state = state.copyWith(
        error: 'We use your preferences to show relevant rental options. Please accept consent first.',
      );
      return;
    }

    state = state.copyWith(isLoading: true, error: null);
    try {
      await _apiClient.post('/onboarding/preferences', data: {
        'consentGranted': true,
        if (d.preferredLocalities.isNotEmpty) 'preferredLocalities': d.preferredLocalities,
        if (d.maxMonthlyRentPkr != null) 'maxMonthlyRentPkr': d.maxMonthlyRentPkr,
        if (d.maxNightlyBudgetPkr != null) 'maxNightlyBudgetPkr': d.maxNightlyBudgetPkr,
        if (d.preferredPropertyType != null) 'preferredPropertyType': d.preferredPropertyType,
        if (d.minBedrooms != null) 'minBedrooms': d.minBedrooms,
        if (d.requiresAccessibility) 'requiresAccessibility': true,
        if (d.requiresParking) 'requiresParking': true,
        if (d.requiresPublicTransport) 'requiresPublicTransport': true,
        if (d.occupantsCount != null) 'occupantsCount': d.occupantsCount,
      });

      final recRes = await _apiClient.get('/onboarding/recommendations');
      final data = recRes.data['data'] ?? recRes.data;
      final items = (data['items'] as List<dynamic>? ?? [])
          .map((e) => ExplainableRecommendationModel.fromJson(e as Map<String, dynamic>))
          .where((item) => item.reasons.isNotEmpty)
          .toList();

      state = state.copyWith(isLoading: false, recommendations: items);
    } catch (_) {
      state = state.copyWith(isLoading: false, recommendations: const []);
    }
  }

  Future<void> deletePreferencesAndWithdrawConsent() async {
    state = state.copyWith(isLoading: true, error: null);
    try {
      await _apiClient.post('/onboarding/consent', data: {
        'scope': 'PERSONALIZATION_PREFERENCES',
        'granted': false,
      });
    } catch (_) {}
    state = const OnboardingState();
  }
}

final onboardingProvider =
    StateNotifierProvider<OnboardingNotifier, OnboardingState>((ref) {
  final client = ref.watch(apiClientProvider);
  final storage = ref.watch(secureStorageProvider);
  return OnboardingNotifier(client, storage);
});
