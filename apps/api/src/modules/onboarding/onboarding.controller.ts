import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { TokenService } from '../auth/token.service';
import { OnboardingService } from './onboarding.service';
import {
  CreateDataDeletionRequestDto,
  OnboardingConsentDto,
  OnboardingIntentDto,
  OnboardingPreferencesDto,
} from './dto/onboarding.dto';

const ONBOARDING_COOKIE = 'onboarding_sid';

@ApiTags('Onboarding & Personalization')
@Controller()
export class OnboardingController {
  constructor(
    private readonly onboardingService: OnboardingService,
    private readonly tokenService: TokenService,
  ) {}

  private extractUserId(req: Request): string | undefined {
    const authHeader = req.headers.authorization;
    let token: string | undefined;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7).trim();
    } else if (req.cookies && req.cookies['accessToken']) {
      token = req.cookies['accessToken'];
    }
    if (!token) return undefined;
    try {
      const payload = this.tokenService.verifyAccessToken(token);
      return payload.sub;
    } catch {
      return undefined;
    }
  }

  private resolveSessionId(req: Request, res?: Response): string {
    const fromCookie = req.cookies?.[ONBOARDING_COOKIE] as string | undefined;
    const fromHeader = req.headers['x-onboarding-session'] as string | undefined;
    const sessionId = this.onboardingService.ensureSessionId(fromCookie || fromHeader);

    if (res && fromCookie !== sessionId) {
      res.cookie(ONBOARDING_COOKIE, sessionId, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env['NODE_ENV'] === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: '/',
      });
    }
    return sessionId;
  }

  @Get('onboarding/config')
  @ApiOperation({
    summary: 'Get active stay reasons, duration presets, localities, and consent copy',
  })
  async getConfig() {
    return this.onboardingService.getPublicConfig();
  }

  @Get('onboarding/session')
  @ApiOperation({ summary: 'Get current server-side onboarding state' })
  async getSession(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const userId = this.extractUserId(req);
    const sessionId = this.resolveSessionId(req, res);
    return this.onboardingService.getSessionState(userId, sessionId);
  }

  @Post('onboarding/intent')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Save primary intent, renter category, gender accommodation, stay reason, and duration',
  })
  async saveIntent(
    @Body() dto: OnboardingIntentDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const userId = this.extractUserId(req);
    const sessionId = this.resolveSessionId(req, res);
    return this.onboardingService.saveIntent(dto, {
      userId,
      sessionId,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  @Put('onboarding/preferences')
  @ApiOperation({
    summary: 'Save or update personalized renter preferences after explicit consent',
  })
  async savePreferences(
    @Body() dto: OnboardingPreferencesDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const userId = this.extractUserId(req);
    const sessionId = this.resolveSessionId(req, res);
    return this.onboardingService.savePreferences(dto, {
      userId,
      sessionId,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  @Delete('onboarding/preferences')
  @ApiOperation({ summary: 'Reset and delete stored onboarding preference data' })
  async deletePreferences(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const userId = this.extractUserId(req);
    const sessionId = this.resolveSessionId(req, res);
    return this.onboardingService.deletePreferences({
      userId,
      sessionId,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  @Get('onboarding/preferences/export')
  @ApiOperation({ summary: 'Export stored preferences and preference change history' })
  async exportPreferences(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const userId = this.extractUserId(req);
    const sessionId = this.resolveSessionId(req, res);
    return this.onboardingService.exportPreferences({
      userId,
      sessionId,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  @Get('onboarding/preferences/history')
  @ApiOperation({ summary: 'View preference history for current user or session' })
  async getPreferenceHistory(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const userId = this.extractUserId(req);
    const sessionId = this.resolveSessionId(req, res);
    return this.onboardingService.getPreferenceHistory(userId, sessionId);
  }

  @Post('onboarding/consent')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Grant or withdraw preference consent' })
  async saveConsent(
    @Body() dto: OnboardingConsentDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const userId = this.extractUserId(req);
    const sessionId = this.resolveSessionId(req, res);
    return this.onboardingService.updateConsent(dto, {
      userId,
      sessionId,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  @Get('onboarding/recommendations')
  @ApiOperation({
    summary: 'Get transparent, strictly segregated explainable rental recommendations',
  })
  async getRecommendations(
    @Req() req: Request,
    @Query('limit') limit?: string,
    @Query('broadenFilters') broadenFilters?: string,
  ) {
    const userId = this.extractUserId(req);
    const sessionId =
      (req.cookies?.[ONBOARDING_COOKIE] as string | undefined) ||
      (req.headers['x-onboarding-session'] as string | undefined);
    return this.onboardingService.getRecommendations({
      userId,
      sessionId,
      limit: limit ? parseInt(limit, 10) : 12,
      broadenFilters: broadenFilters === 'true',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  @Post('privacy/deletion-requests')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Submit a verifiable data deletion request' })
  async submitDeletionRequest(@Body() dto: CreateDataDeletionRequestDto, @Req() req: Request) {
    const userId = this.extractUserId(req);
    return this.onboardingService.submitDataDeletionRequest(dto, {
      userId,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }
}
