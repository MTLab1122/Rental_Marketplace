import { Module } from '@nestjs/common';
import { DataPlatformController } from './data-platform.controller';
import { DataPlatformService } from './data-platform.service';
import { DatabaseModule } from '../../database/database.module';
import { AuditService } from '../../common/audit/audit.service';

@Module({
  imports: [DatabaseModule],
  controllers: [DataPlatformController],
  providers: [DataPlatformService, AuditService],
  exports: [DataPlatformService],
})
export class DataPlatformModule {}
