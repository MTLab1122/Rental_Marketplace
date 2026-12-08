import { Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { NotificationController } from './notification.controller';
import { DeviceController } from './device.controller';
import { DatabaseModule } from '../../database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [NotificationController, DeviceController],
  providers: [NotificationService],
  exports: [NotificationService],
})
export class NotificationModule {}
