import { Module } from '@nestjs/common';
import { InquiryService } from './inquiry.service';
import { InquiryController, LandlordInquiryController } from './inquiry.controller';
import { DatabaseModule } from '../../database/database.module';
import { NotificationModule } from '../notification/notification.module';
import { ConversationModule } from '../conversation/conversation.module';
import { AuditService } from '../../common/audit/audit.service';
import { RateLimiterService } from '../../common/guards/rate-limiter.service';

@Module({
  imports: [DatabaseModule, NotificationModule, ConversationModule],
  controllers: [InquiryController, LandlordInquiryController],
  providers: [InquiryService, AuditService, RateLimiterService],
  exports: [InquiryService],
})
export class InquiryModule {}
