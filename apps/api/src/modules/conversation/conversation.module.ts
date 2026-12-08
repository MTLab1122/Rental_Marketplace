import { Module } from '@nestjs/common';
import { ConversationService } from './conversation.service';
import { ConversationController } from './conversation.controller';
import { ConversationGateway } from './conversation.gateway';
import { DatabaseModule } from '../../database/database.module';
import { NotificationModule } from '../notification/notification.module';
import { AuditService } from '../../common/audit/audit.service';
import { RateLimiterService } from '../../common/guards/rate-limiter.service';

@Module({
  imports: [DatabaseModule, NotificationModule],
  controllers: [ConversationController],
  providers: [ConversationService, ConversationGateway, AuditService, RateLimiterService],
  exports: [ConversationService, ConversationGateway],
})
export class ConversationModule {}
