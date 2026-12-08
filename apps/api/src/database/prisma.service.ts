import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  private connected = false;

  constructor() {
    super({
      log:
        process.env['NODE_ENV'] === 'development'
          ? ['query', 'info', 'warn', 'error']
          : ['error', 'warn'],
    });
  }

  async onModuleInit(): Promise<void> {
    try {
      await this.$connect();
      this.connected = true;
      this.logger.log('Prisma connected to PostgreSQL (PostGIS) database successfully.');
    } catch (error) {
      this.connected = false;
      this.logger.warn(`Prisma connection deferred or failed: ${(error as Error).message}`);
    }
  }

  isDbConnected(): boolean {
    return this.connected;
  }

  async onModuleDestroy(): Promise<void> {
    this.connected = false;
    await this.$disconnect();
    this.logger.log('Prisma disconnected.');
  }

  async isHealthy(): Promise<boolean> {
    try {
      await Promise.race([
        this.$queryRaw`SELECT 1`,
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Health check timeout')), 300),
        ),
      ]);
      this.connected = true;
      return true;
    } catch {
      this.connected = false;
      return false;
    }
  }
}
