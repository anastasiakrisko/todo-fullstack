import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { Env } from '../config/env';

// Єдине підключення до бази даних для всього застосунку.
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor(config: ConfigService<Env, true>) {
    const connectionString = config.get('DATABASE_URL', { infer: true });
    super({ adapter: new PrismaPg({ connectionString }) });
  }

  async onModuleInit() {
    try {
      // Простий запит, щоб одразу дізнатися, чи доступна база.
      await this.$queryRaw`SELECT 1`;
    } catch (error) {
      throw new Error(
        'Немає зв’язку з базою даних. Запустіть її (docker compose up -d) і перевірте DATABASE_URL у .env',
        { cause: error },
      );
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
