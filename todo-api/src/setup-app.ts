import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ALLOWED_ORIGIN } from './common/cors';

// Спільні налаштування для справжнього запуску (main.ts) і e2e-тестів.
export function setupApp(app: INestApplication) {
  app.enableCors({ origin: ALLOWED_ORIGIN });

  // Префікс /api + версія v1 => адреси виду /api/v1/todos
  app.setGlobalPrefix('api');
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });

  // Перевіряє тіло запиту за правилами з DTO.
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true, // перетворює JSON на об'єкт класу DTO
      whitelist: true, // прибирає поля, яких немає в DTO
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Todo API')
    .setDescription('Натисніть Authorize і введіть API_KEY з файлу .env')
    .setVersion('1.0')
    .addApiKey({ type: 'apiKey', name: 'x-api-key', in: 'header' }, 'api-key')
    .build();

  SwaggerModule.setup('api/docs', app, () =>
    SwaggerModule.createDocument(app, swaggerConfig),
  );
}
