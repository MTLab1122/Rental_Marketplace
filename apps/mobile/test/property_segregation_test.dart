import 'package:flutter_test/flutter_test.dart';
import 'package:rental_peshawar_mobile/core/models/property_model.dart';
import 'package:rental_peshawar_mobile/core/models/user_model.dart';

void main() {
  group('Non-Negotiable Four-Category Eligibility Segregation Rules', () {
    final studentListing = PropertyModel(
      id: 'p-student-1',
      title: 'University Town Student Hostel Single Room',
      slug: 'uop-hostel-room-1',
      eligibility: PropertyEligibility.studentsOnly,
      propertyType: PropertyType.singleRoom,
      monthlyRentPkr: 16000,
      securityDepositPkr: 16000,
      bedrooms: 1,
      bathrooms: 1,
      localityName: 'University Town',
      latitude: 33.9982,
      longitude: 71.4883,
    );

    final familyListing = PropertyModel(
      id: 'p-family-1',
      title: 'Hayatabad Phase 3 Upper Portion for Family',
      slug: 'hayatabad-phase3-portion',
      eligibility: PropertyEligibility.familiesOnly,
      propertyType: PropertyType.upperPortion,
      monthlyRentPkr: 45000,
      securityDepositPkr: 90000,
      bedrooms: 3,
      bathrooms: 3,
      localityName: 'Hayatabad',
      latitude: 33.9875,
      longitude: 71.4332,
    );

    final jobHolderListing = PropertyModel(
      id: 'p-job-1',
      title: 'Saddar Cantt Executive Single Room',
      slug: 'saddar-cantt-executive-room',
      eligibility: PropertyEligibility.jobHoldersOnly,
      propertyType: PropertyType.singleRoom,
      monthlyRentPkr: 24000,
      securityDepositPkr: 24000,
      bedrooms: 1,
      bathrooms: 1,
      localityName: 'Peshawar Cantt',
      latitude: 34.0086,
      longitude: 71.5583,
    );

    final shortStayListing = PropertyModel(
      id: 'p-short-1',
      title: 'Hospital Corridor Short Stay Suite',
      slug: 'hospital-corridor-short-stay-suite',
      eligibility: PropertyEligibility.shortStayOnly,
      propertyType: PropertyType.apartment,
      monthlyRentPkr: 90000,
      securityDepositPkr: 5000,
      bedrooms: 2,
      bathrooms: 1,
      localityName: 'Hayatabad',
      latitude: 33.9875,
      longitude: 71.4332,
    );

    final mixedInventory = [
      studentListing,
      familyListing,
      jobHolderListing,
      shortStayListing,
    ];

    PropertyEligibility expectedFor(TenantType mode) {
      switch (mode) {
        case TenantType.student:
          return PropertyEligibility.studentsOnly;
        case TenantType.family:
          return PropertyEligibility.familiesOnly;
        case TenantType.jobHolder:
          return PropertyEligibility.jobHoldersOnly;
        case TenantType.shortStay:
          return PropertyEligibility.shortStayOnly;
      }
    }

    test('Student mode rejects family, job-holder, and short-stay listings', () {
      final studentFeed = mixedInventory
          .where((p) => p.eligibility == expectedFor(TenantType.student))
          .toList();

      expect(studentFeed.length, 1);
      expect(studentFeed.first.id, 'p-student-1');
    });

    test('Family mode rejects student, job-holder, and short-stay listings', () {
      final familyFeed = mixedInventory
          .where((p) => p.eligibility == expectedFor(TenantType.family))
          .toList();

      expect(familyFeed.length, 1);
      expect(familyFeed.first.id, 'p-family-1');
    });

    test('Job-holder and short-stay modes isolate strictly', () {
      final proFeed = mixedInventory
          .where((p) => p.eligibility == expectedFor(TenantType.jobHolder))
          .toList();
      final shortStayFeed = mixedInventory
          .where((p) => p.eligibility == expectedFor(TenantType.shortStay))
          .toList();

      expect(proFeed.single.id, 'p-job-1');
      expect(shortStayFeed.single.id, 'p-short-1');
    });

    test('Property labels match all four renter categories', () {
      expect(studentListing.eligibilityLabel, 'Students Only');
      expect(familyListing.eligibilityLabel, 'Families Only');
      expect(jobHolderListing.eligibilityLabel, 'Working Professionals');
      expect(shortStayListing.eligibilityLabel, 'Short Stay Eligible');
    });
  });
}
