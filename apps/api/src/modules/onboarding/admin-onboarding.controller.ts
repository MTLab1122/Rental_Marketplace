import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import {
  PropertyType,
  ShortStayReason,
  StayDurationPreset,
  UserRole,
} from '@rental-peshawar/shared-types';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { OnboardingService } from './onboarding.service';
import {
  CreateAmenityDto,
  UpdateAmenityDto,
  UpdatePropertyTypeConfigDto,
  UpdateStayDurationConfigDto,
  UpdateStayReasonConfigDto,
} from './dto/onboarding.dto';

@Controller('admin/onboarding')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.MODERATOR)
export class AdminOnboardingController {
  constructor(private readonly onboardingService: OnboardingService) {}

  @Get('analytics')
  async getAnalytics() {
    return this.onboardingService.getAdminAnalytics();
  }

  @Get('taxonomy')
  async getTaxonomy() {
    return this.onboardingService.getAdminTaxonomy();
  }

  @Patch('taxonomy/stay-reasons/:code')
  async updateStayReason(
    @Param('code') code: ShortStayReason,
    @Body() dto: UpdateStayReasonConfigDto,
  ) {
    return this.onboardingService.updateStayReasonConfig(code, dto);
  }

  @Patch('taxonomy/stay-durations/:code')
  async updateStayDuration(
    @Param('code') code: StayDurationPreset,
    @Body() dto: UpdateStayDurationConfigDto,
  ) {
    return this.onboardingService.updateStayDurationConfig(code, dto);
  }

  @Post('taxonomy/amenities')
  async createAmenity(@Body() dto: CreateAmenityDto) {
    return this.onboardingService.createAmenity(dto);
  }

  @Patch('taxonomy/amenities/:id')
  async updateAmenity(@Param('id') id: string, @Body() dto: UpdateAmenityDto) {
    return this.onboardingService.updateAmenity(id, dto);
  }

  @Patch('taxonomy/property-types/:code')
  async updatePropertyType(
    @Param('code') code: PropertyType,
    @Body() dto: UpdatePropertyTypeConfigDto,
  ) {
    return this.onboardingService.updatePropertyTypeConfig(code, dto);
  }
}
