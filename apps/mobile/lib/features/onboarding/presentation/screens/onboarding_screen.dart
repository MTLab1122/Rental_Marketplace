import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/models/onboarding_model.dart';
import '../../../../core/models/user_model.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../auth/application/providers/auth_provider.dart';
import '../../application/providers/onboarding_provider.dart';

class OnboardingScreen extends ConsumerStatefulWidget {
  const OnboardingScreen({super.key});

  @override
  ConsumerState<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends ConsumerState<OnboardingScreen> {
  // Logical onboarding steps:
  // 0: Welcome choice (Landlord vs Renter)
  // 1: Renter category (Student, Family, Job Holder, Short Stay)
  // 2: Job holder accommodation type
  // 3: Short stay reason
  // 4: Short stay duration & custom dates
  // 5: Consent & progressive preferences / review
  int _step = 0;

  PrimaryIntent? _primaryIntent;
  TenantType? _renterCategory;
  GenderAccommodationPreference? _genderPref;
  ShortStayReason? _shortStayReason;
  final TextEditingController _customReasonCtrl = TextEditingController();
  StayDurationPreset? _durationPreset;
  DateTime? _startDate;
  DateTime? _endDate;
  int? _customNights;
  bool _consentGranted = false;
  final TextEditingController _budgetCtrl = TextEditingController();
  final TextEditingController _localitiesCtrl = TextEditingController();
  String? _validationError;

  @override
  void dispose() {
    _customReasonCtrl.dispose();
    _budgetCtrl.dispose();
    _localitiesCtrl.dispose();
    super.dispose();
  }

  Future<void> _selectLandlordIntent() async {
    await ref.read(onboardingProvider.notifier).submitIntent(
          primaryIntent: PrimaryIntent.landlord,
        );
    final storage = ref.read(secureStorageProvider);
    await storage.setOnboardingCompleted(true);
    if (mounted) context.go('/landlord');
  }

  Future<void> _selectCategory(TenantType category) async {
    setState(() {
      _primaryIntent = PrimaryIntent.renter;
      _renterCategory = category;
      _validationError = null;
    });

    await ref.read(authProvider.notifier).switchTenantType(category);

    if (category == TenantType.jobHolder) {
      setState(() => _step = 2);
      return;
    }
    if (category == TenantType.shortStay) {
      setState(() => _step = 3);
      return;
    }

    await ref.read(onboardingProvider.notifier).submitIntent(
          primaryIntent: PrimaryIntent.renter,
          renterCategory: category,
        );
    setState(() => _step = 5);
  }

  Future<void> _submitGenderPreference(GenderAccommodationPreference pref) async {
    setState(() {
      _genderPref = pref;
      _validationError = null;
    });
    await ref.read(onboardingProvider.notifier).submitIntent(
          primaryIntent: PrimaryIntent.renter,
          renterCategory: TenantType.jobHolder,
          genderPreference: pref,
        );
    setState(() => _step = 5);
  }

  void _advanceFromReason() {
    final err = OnboardingValidationHelper.validateStayReason(
      _shortStayReason,
      _customReasonCtrl.text,
    );
    if (err != null) {
      setState(() => _validationError = err);
      return;
    }
    setState(() {
      _validationError = null;
      _step = 4;
    });
  }

  Future<void> _advanceFromDuration() async {
    if (_durationPreset == null) {
      setState(() => _validationError = 'Select how long you need to stay.');
      return;
    }

    final today = DateTime.now();
    DateTime start = _startDate ?? today;
    DateTime end;
    int nights;

    if (_durationPreset == StayDurationPreset.custom) {
      final dateErr = OnboardingValidationHelper.validateCustomStayDates(
        today: today,
        startDate: _startDate,
        endDate: _endDate,
        nights: _customNights,
      );
      if (dateErr != null) {
        setState(() => _validationError = dateErr);
        return;
      }
      start = _startDate!;
      end = _endDate!;
      nights = end.difference(start).inDays;
    } else {
      nights = _durationPreset!.presetNights ?? 1;
      end = start.add(Duration(days: nights));
    }

    setState(() => _validationError = null);

    await ref.read(onboardingProvider.notifier).submitIntent(
          primaryIntent: PrimaryIntent.renter,
          renterCategory: TenantType.shortStay,
          shortStayReason: _shortStayReason,
          customReasonExplanation: _shortStayReason == ShortStayReason.otherValidReason
              ? _customReasonCtrl.text.trim()
              : null,
          stayDurationPreset: _durationPreset,
          stayStartDate: start.toIso8601String().substring(0, 10),
          stayEndDate: end.toIso8601String().substring(0, 10),
          stayNights: nights,
        );

    setState(() => _step = 5);
  }

  Future<void> _finishOnboarding({bool skipOptional = false}) async {
    if (!skipOptional && !_consentGranted) {
      setState(() {
        _validationError =
            'Please accept the consent notice to personalize recommendations, or tap Skip.';
      });
      return;
    }

    final notifier = ref.read(onboardingProvider.notifier);
    if (_consentGranted) {
      final budget = int.tryParse(_budgetCtrl.text.trim());
      notifier.updateDraft(
        ref.read(onboardingProvider).draft.copyWith(
              consentGranted: true,
              maxMonthlyRentPkr:
                  _renterCategory != TenantType.shortStay ? budget : null,
              maxNightlyBudgetPkr:
                  _renterCategory == TenantType.shortStay ? budget : null,
            ),
      );
      await notifier.savePreferencesAndLoadRecommendations();
    }

    final storage = ref.read(secureStorageProvider);
    await storage.setOnboardingCompleted(true);
    if (mounted) context.go('/');
  }

  @override
  Widget build(BuildContext context) {
    final onboardingState = ref.watch(onboardingProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('RentPeshawar Onboarding'),
        leading: _step > 0
            ? IconButton(
                icon: const Icon(Icons.arrow_back),
                onPressed: () {
                  setState(() {
                    _validationError = null;
                    if (_step == 2 || _step == 3) {
                      _step = 1;
                    } else if (_step == 4) {
                      _step = 3;
                    } else if (_step == 5) {
                      if (_renterCategory == TenantType.jobHolder) {
                        _step = 2;
                      } else if (_renterCategory == TenantType.shortStay) {
                        _step = 4;
                      } else {
                        _step = 1;
                      }
                    } else {
                      _step = 0;
                    }
                  });
                },
              )
            : null,
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              if (_validationError != null)
                Container(
                  padding: const EdgeInsets.all(12),
                  margin: const EdgeInsets.only(bottom: 16),
                  decoration: BoxDecoration(
                    color: Colors.red.shade50,
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: Colors.red.shade300),
                  ),
                  child: Text(
                    _validationError!,
                    style: TextStyle(color: Colors.red.shade900, fontWeight: FontWeight.w600),
                  ),
                ),

              if (_step == 0) _buildWelcomeStep(),
              if (_step == 1) _buildCategoryStep(),
              if (_step == 2) _buildGenderStep(),
              if (_step == 3) _buildShortStayReasonStep(),
              if (_step == 4) _buildShortStayDurationStep(),
              if (_step == 5) _buildPreferencesConsentStep(onboardingState),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildWelcomeStep() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const Text(
          'Find the right place for your stay in Peshawar',
          style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: AppTheme.textDark),
        ),
        const SizedBox(height: 8),
        const Text(
          'Choose whether you are listing a property or looking for student, family, professional, or short-stay accommodation.',
          style: TextStyle(fontSize: 14, color: AppTheme.textMuted, height: 1.5),
        ),
        const SizedBox(height: 24),
        ElevatedButton(
          onPressed: () {
            setState(() {
              _primaryIntent = PrimaryIntent.renter;
              _step = 1;
            });
          },
          style: ElevatedButton.styleFrom(
            backgroundColor: const Color(0xFF0F766E),
            foregroundColor: Colors.white,
            padding: const EdgeInsets.symmetric(vertical: 16),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
          ),
          child: const Text('I am looking for a place to stay'),
        ),
        const SizedBox(height: 12),
        OutlinedButton(
          onPressed: _selectLandlordIntent,
          style: OutlinedButton.styleFrom(
            padding: const EdgeInsets.symmetric(vertical: 16),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
          ),
          child: const Text('I am a landlord'),
        ),
      ],
    );
  }

  Widget _buildCategoryStep() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const Text(
          'Select your stay category',
          style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 8),
        const Text(
          'Only properties matching your selected category will appear.',
          style: TextStyle(color: AppTheme.textMuted),
        ),
        const SizedBox(height: 16),
        ...TenantType.values.map(
          (cat) => Card(
            margin: const EdgeInsets.only(bottom: 12),
            child: ListTile(
              title: Text(cat.label, style: const TextStyle(fontWeight: FontWeight.bold)),
              trailing: const Icon(Icons.chevron_right),
              onTap: () => _selectCategory(cat),
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildGenderStep() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const Text(
          'Which accommodation type do you need?',
          style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 8),
        const Text(
          'Used strictly for residence eligibility rules. Never inferred from your name or account profile.',
          style: TextStyle(color: AppTheme.textMuted),
        ),
        const SizedBox(height: 16),
        ...GenderAccommodationPreference.values.map(
          (pref) => Card(
            margin: const EdgeInsets.only(bottom: 12),
            child: ListTile(
              title: Text(pref.label, style: const TextStyle(fontWeight: FontWeight.bold)),
              selected: _genderPref == pref,
              onTap: () => _submitGenderPreference(pref),
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildShortStayReasonStep() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const Text(
          'What is the reason for your stay in Peshawar?',
          style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 12),
        ...ShortStayReason.values.map(
          (reason) => RadioListTile<ShortStayReason>(
            title: Text(reason.label),
            value: reason,
            groupValue: _shortStayReason,
            onChanged: (val) => setState(() => _shortStayReason = val),
          ),
        ),
        if (_shortStayReason == ShortStayReason.otherValidReason)
          Padding(
            padding: const EdgeInsets.only(top: 12),
            child: TextField(
              controller: _customReasonCtrl,
              maxLength: 300,
              maxLines: 3,
              decoration: const InputDecoration(
                labelText: 'Explain your stay reason (required)',
                border: OutlineInputBorder(),
              ),
            ),
          ),
        const SizedBox(height: 16),
        ElevatedButton(
          onPressed: _advanceFromReason,
          style: ElevatedButton.styleFrom(
            backgroundColor: const Color(0xFF0F766E),
            foregroundColor: Colors.white,
            padding: const EdgeInsets.symmetric(vertical: 14),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
          ),
          child: const Text('Continue to stay duration'),
        ),
      ],
    );
  }

  Widget _buildShortStayDurationStep() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const Text(
          'How long do you need to stay?',
          style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 12),
        ...StayDurationPreset.values.map(
          (preset) => RadioListTile<StayDurationPreset>(
            title: Text(preset.label),
            value: preset,
            groupValue: _durationPreset,
            onChanged: (val) => setState(() => _durationPreset = val),
          ),
        ),
        if (_durationPreset == StayDurationPreset.custom) ...[
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: OutlinedButton(
                  onPressed: () async {
                    final picked = await showDatePicker(
                      context: context,
                      firstDate: DateTime.now(),
                      lastDate: DateTime.now().add(const Duration(days: 365)),
                      initialDate: _startDate ?? DateTime.now(),
                    );
                    if (picked != null) setState(() => _startDate = picked);
                  },
                  child: Text(
                    _startDate == null
                        ? 'Start Date'
                        : _startDate!.toIso8601String().substring(0, 10),
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: OutlinedButton(
                  onPressed: () async {
                    final picked = await showDatePicker(
                      context: context,
                      firstDate: _startDate ?? DateTime.now(),
                      lastDate: DateTime.now().add(const Duration(days: 365)),
                      initialDate: _endDate ?? (_startDate ?? DateTime.now()).add(const Duration(days: 1)),
                    );
                    if (picked != null) {
                      setState(() {
                        _endDate = picked;
                        if (_startDate != null) {
                          _customNights = picked.difference(_startDate!).inDays;
                        }
                      });
                    }
                  },
                  child: Text(
                    _endDate == null
                        ? 'End Date'
                        : _endDate!.toIso8601String().substring(0, 10),
                  ),
                ),
              ),
            ],
          ),
          if (_customNights != null)
            Padding(
              padding: const EdgeInsets.only(top: 8),
              child: Text('Computed stay length: $_customNights nights'),
            ),
        ],
        const SizedBox(height: 16),
        ElevatedButton(
          onPressed: _advanceFromDuration,
          style: ElevatedButton.styleFrom(
            backgroundColor: const Color(0xFF0F766E),
            foregroundColor: Colors.white,
            padding: const EdgeInsets.symmetric(vertical: 14),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
          ),
          child: const Text('Continue to preferences'),
        ),
      ],
    );
  }

  Widget _buildPreferencesConsentStep(OnboardingState onboardingState) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const Text(
          'Optional personalized preferences',
          style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 10),
        CheckboxListTile(
          value: _consentGranted,
          onChanged: (v) => setState(() => _consentGranted = v ?? false),
          title: const Text('Personalize my Peshawar rental matches'),
          subtitle: const Text(
            'We use your preferences to show relevant rental options. You can update or delete your preferences at any time.',
          ),
        ),
        const SizedBox(height: 12),
        TextField(
          controller: _budgetCtrl,
          keyboardType: TextInputType.number,
          decoration: InputDecoration(
            labelText: _renterCategory == TenantType.shortStay
                ? 'Optional max budget per night (PKR)'
                : 'Optional max monthly rent (PKR)',
            border: const OutlineInputBorder(),
          ),
        ),
        const SizedBox(height: 16),
        ElevatedButton(
          onPressed: onboardingState.isLoading ? null : () => _finishOnboarding(skipOptional: false),
          style: ElevatedButton.styleFrom(
            backgroundColor: const Color(0xFF0F766E),
            foregroundColor: Colors.white,
            padding: const EdgeInsets.symmetric(vertical: 14),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
          ),
          child: const Text('Save preferences and continue'),
        ),
        const SizedBox(height: 10),
        TextButton(
          onPressed: () => _finishOnboarding(skipOptional: true),
          child: const Text('Skip optional preferences'),
        ),
      ],
    );
  }
}
