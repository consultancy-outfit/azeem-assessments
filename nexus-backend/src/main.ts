import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const httpAdapter = app.getHttpAdapter();
  app.enableCors({
    origin: [
      process.env.FRONTEND_URL ?? 'http://localhost:3000',
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      'http://localhost:3001',
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true, forbidUnknownValues: false }),
  );
  app.useGlobalFilters(new GlobalExceptionFilter());
  app.useGlobalInterceptors(new LoggingInterceptor(), new TransformInterceptor());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('NexusAI API')
    .setDescription('Interactive API documentation for the NexusAI backend.')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, swaggerDocument, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  httpAdapter.get('/api', (_req: unknown, res: { json: (body: unknown) => void }) => {
    res.json({
      status: 'ok',
      message: 'NexusAI backend is running.',
      apiVersion: 'v1',
      docsHint: 'Use /api/v1/* endpoints.',
      health: '/api/v1/health',
      docs: '/api/docs',
    });
  });
  httpAdapter.get('/', (_req: unknown, res: { json: (body: unknown) => void }) => {
    res.json({
      status: 'ok',
      message: 'NexusAI backend root',
      health: '/api/v1/health',
      api: '/api/v1',
      docs: '/api/docs',
    });
  });
  await app.listen(process.env.PORT ?? 3001);
}
bootstrap();
