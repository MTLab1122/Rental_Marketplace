import { Module } from '@nestjs/common';
import { CacheManagerService } from './cache-manager.service';
import { DatabaseModule } from '../../database/database.module';

@Module({
  imports: [DatabaseModule],
  providers: [CacheManagerService],
  exports: [CacheManagerService],
})
export class CacheModule {}
