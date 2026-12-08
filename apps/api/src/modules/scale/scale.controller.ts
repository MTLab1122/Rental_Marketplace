import { Controller, Get, Post, Patch, Body, Param, Query, Req, UseGuards } from '@nestjs/common';
import { ReliabilityService } from './reliability.service';
import { ExperimentationService } from './experimentation.service';
import { SubmitFeedbackDto, UserRole } from '@rental-peshawar/shared-types';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller()
export class ScaleController {
  constructor(
    private readonly reliabilityService: ReliabilityService,
    private readonly experimentationService: ExperimentationService,
  ) {}

  /**
   * Returns all 11 SLOs and calculated error budget summary (Admin only).
   */
  @Get('reliability/slos')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  getReliabilitySlos() {
    return this.reliabilityService.getReliabilityOverview();
  }

  /**
   * Checks current feature release freeze status (Admin only).
   */
  @Get('reliability/feature-freeze')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  getFeatureFreezeStatus() {
    return this.reliabilityService.isFeatureFreezeActive();
  }

  /**
   * Simulates error budget consumption for non-production chaos/staging tests (Admin only).
   */
  @Post('reliability/error-budget/simulate')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  simulateErrorBudget(@Body() body: { consumptionPercent: number | null }) {
    return this.reliabilityService.simulateErrorBudget(body.consumptionPercent);
  }

  /**
   * Submits user feedback (CSAT / bug / feature request) from Web or Mobile.
   */
  @Post('feedback')
  submitFeedback(@Body() body: SubmitFeedbackDto, @Req() req: any) {
    const userId = req.user?.sub || req.user?.id || 'anonymous';
    return this.reliabilityService.recordFeedback(body, userId);
  }

  /**
   * Returns customer feedback overview, CSAT score, and NPS distribution (Admin only).
   */
  @Get('feedback')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  getFeedbackSummary() {
    return this.reliabilityService.getFeedbackSummary();
  }

  /**
   * Evaluates active feature flags and experiments for the client context.
   */
  @Get('experiments/flags')
  evaluateFlags(
    @Query('userId') userId?: string,
    @Query('role') role?: any,
    @Query('locality') locality?: string,
    @Query('platform') platform?: any,
  ) {
    return this.experimentationService.evaluateFlags({
      userId,
      role,
      locality,
      platform,
    });
  }

  /**
   * Lists all experiments with guardrail settings for Admin portal.
   */
  @Get('experiments')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  listExperiments() {
    return this.experimentationService.listExperiments();
  }

  /**
   * Toggles an experiment enabled or paused (Admin only).
   */
  @Patch('experiments/:key/toggle')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  toggleExperiment(@Param('key') key: string, @Body('enabled') enabled: boolean) {
    return this.experimentationService.toggleExperiment(key, enabled);
  }

  /**
   * Emergency Kill-Switch: Instantly trips the circuit breaker on an experiment (Admin only).
   */
  @Post('experiments/:key/kill')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  emergencyKillExperiment(@Param('key') key: string, @Body('reason') reason: string) {
    return this.experimentationService.emergencyKill(
      key,
      reason || 'Emergency kill triggered by Administrator',
    );
  }

  /**
   * Updates experiment rollout percentage (0-100%, Admin only).
   */
  @Patch('experiments/:key/rollout')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  updateRollout(@Param('key') key: string, @Body('percentage') percentage: number) {
    return this.experimentationService.updateRollout(key, percentage);
  }
}
