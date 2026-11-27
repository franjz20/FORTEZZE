import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);
  const logger = new Logger('Bootstrap');

  //Detras del proxy del hosting (Railway, Render, Fly...) hay que confiar en
  //el primer salto; si no, el limitador ve a todos los visitantes como una sola IP. 
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );
  app.enableCors({
    origin: (config.get<string>('CORS_ORIGIN') || 'http://localhost:5173')
      .split(',')
      .map((o) => o.trim()),
    credentials: true,
  });

  const port = config.get<number>('PORT') || 4000;
  await app.listen(port);
  logger.log(`API escuchando en http://localhost:${port}/api`);
}

bootstrap();
