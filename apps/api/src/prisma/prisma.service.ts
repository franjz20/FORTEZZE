import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('Conectado a PostgreSQL');
    } catch {
      // No tumbar el proceso: /health y /config siguen respondiendo.
      this.logger.error('No se pudo conectar a PostgreSQL. Los endpoints con DB fallaran hasta que este disponible.');
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
