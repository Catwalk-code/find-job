import 'reflect-metadata';
import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

const responseDescriptions: Record<string, string> = {
  '200': 'Запрос успешно выполнен',
  '201': 'Ресурс успешно создан',
  '202': 'Запрос принят в обработку',
  '204': 'Запрос успешно выполнен, содержимое отсутствует',
  '400': 'Некорректный запрос',
  '401': 'Требуется аутентификация',
  '403': 'Недостаточно прав для выполнения запроса',
  '404': 'Ресурс не найден',
  '409': 'Конфликт данных',
  '422': 'Не удалось обработать запрос',
  '500': 'Внутренняя ошибка сервера',
  '503': 'Сервис временно недоступен',
};

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: false,
  }));
  app.enableCors({
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  const config = new DocumentBuilder()
    .setTitle('FindJob API')
    .setDescription('REST API для сервиса поиска работы и вакансий')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  for (const pathItem of Object.values(document.paths)) {
    for (const operation of Object.values(pathItem ?? {})) {
      if (!operation || typeof operation !== 'object' || !('responses' in operation)) continue;

      for (const [statusCode, response] of Object.entries(operation.responses)) {
        const description = responseDescriptions[statusCode];
        if (description && response && typeof response === 'object') {
          operation.responses[statusCode] = { ...response, description };
        }
      }
    }
  }
  SwaggerModule.setup('swagger', app, document);

  await app.listen(process.env.API_PORT || 4000);
  console.log(`FindJob NestJS API запущен: http://localhost:${process.env.API_PORT || 4000}`);
  console.log(`Swagger: http://localhost:${process.env.API_PORT || 4000}/swagger`);
}

bootstrap();
