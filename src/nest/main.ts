import "reflect-metadata";
import "dotenv/config";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { ValidationPipe } from "@nestjs/common";
import { AppModule } from "./app.module";
import { groupStatusCodeResponses } from "./common/group-status-code-responses";
import { validationExceptionFactory } from "./common/validation-exception.factory";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: false,
      exceptionFactory: validationExceptionFactory,
    }),
  );
  app.enableCors({
    origin: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  });

  const config = new DocumentBuilder()
    .setTitle("FindJob API")
    .setDescription("REST API для сервиса поиска работы и вакансий")
    .setVersion("1.0")
    .addBearerAuth()
    .build();
  const document = groupStatusCodeResponses(
    SwaggerModule.createDocument(app, config),
  );
  SwaggerModule.setup("swagger", app, document);

  await app.listen(process.env.API_PORT || 4000);
  console.log(
    `FindJob NestJS API запущен: http://localhost:${process.env.API_PORT || 4000}`,
  );
  console.log(
    `Swagger: http://localhost:${process.env.API_PORT || 4000}/swagger`,
  );
}

bootstrap();
