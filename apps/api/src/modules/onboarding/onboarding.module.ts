import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { OnboardingController } from './onboarding.controller';
import { AdminOnboardingController } from './admin-onboarding.controller';
import { OnboardingService } from './onboarding.service';
import { OnboardingRepository } from './onboarding.repository';
import { OnboardingRecommendationService } from './onboarding.recommendation';

@Module({
  imports: [DatabaseModule],
  controllers: [OnboardingController, AdminOnboardingController],
  providers: [OnboardingService, OnboardingRepository, OnboardingRecommendationService],
  exports: [OnboardingService, OnboardingRepository, OnboardingRecommendationService],
})
export class OnboardingModule {}
