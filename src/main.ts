import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const corsOriginEnv = process.env.CORS_ORIGIN;
  let corsOptions;
  if (corsOriginEnv) {
    const origins = corsOriginEnv.split(',').map(s => s.trim()).filter(Boolean);
    corsOptions = { origin: origins, credentials: true };
  } else {
    corsOptions = { origin: true, credentials: false };
  }
  app.enableCors(corsOptions);

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  try {
    const config = new DocumentBuilder()
      .setTitle('Prueba Back API')
      .setDescription('API usada en la prueba técnica (contiene validaciones intencionales)')
      .setVersion('1.0')
      .build();

    const document = SwaggerModule.createDocument(app as any, config);
    SwaggerModule.setup('docs', app as any, document);
  } catch (err) {
    console.warn('Swagger setup skipped due to error:', err && (err.message || err));
  }

  await app.listen(process.env.PORT ?? 3000);
}

bootstrap();
