import { Body, Controller, Get, Post, Put } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { ApiBody, DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { describe, expect, it } from "vitest";
import { ApiResponse } from "./api-response.decorator";
import { AuthController } from "../auth/auth.controller";
import { AuthService } from "../auth/auth.service";
import { CreateVacancyDto } from "../vacancy/dto/create-vacancy.dto";
import { UpdateVacancyDto } from "../vacancy/dto/update-vacancy.dto";

@Controller("examples")
class ExampleController {
  @Get()
  @ApiResponse({ status: 200, description: "Список вакансий" })
  list() {
    return [];
  }

  @Post()
  @ApiResponse({ status: 400, description: "Некорректные данные" })
  create() {
    return { id: 1 };
  }

  @Get("company")
  @ApiResponse({ status: 404, description: "Компания не найдена" })
  getCompany() {
    return { id: 1 };
  }
}

@Controller("vacancies")
class VacancySchemaController {
  @Post()
  @ApiBody({ type: CreateVacancyDto })
  create(@Body() body: CreateVacancyDto) {
    return body;
  }

  @Put(":id")
  @ApiBody({ type: UpdateVacancyDto })
  update(@Body() body: UpdateVacancyDto) {
    return body;
  }
}

describe("ApiResponse", () => {
  it("adds example response bodies to the generated Swagger document", async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [ExampleController, VacancySchemaController, AuthController],
      providers: [{ provide: AuthService, useValue: {} }],
    }).compile();
    const app = moduleRef.createNestApplication();
    const document = SwaggerModule.createDocument(
      app,
      new DocumentBuilder().build(),
    );
    await app.close();

    expect(document.paths["/examples"]?.get?.responses["200"]).toMatchObject({
      content: {
        "application/json": {
          example: [
            {
              id: 1,
              companyId: 2,
              title: "Frontend-разработчик",
              description: "Разработка веб-приложения",
              salaryFrom: 100000,
              salaryTo: 150000,
              location: "Москва",
              isRemote: false,
            },
          ],
        },
      },
    });
    expect(document.paths["/examples"]?.post?.responses["400"]).toMatchObject({
      content: {
        "application/json": {
          example: { error: "Некорректные данные" },
          schema: {
            type: "object",
            properties: {
              error: { type: "string", description: "Сообщение об ошибке" },
            },
            required: ["error"],
          },
        },
      },
    });
    expect(document.paths["/auth/login"]?.post?.responses["401"]).toMatchObject(
      {
        content: {
          "application/json": {
            example: { error: "Неверный email или пароль" },
          },
        },
      },
    );
    expect(
      document.paths["/auth/register"]?.post?.responses["400"],
    ).toMatchObject({
      content: {
        "application/json": {
          example: {
            error:
              "Поле email должно содержать корректный адрес электронной почты.",
          },
        },
      },
    });
    expect(
      document.paths["/auth/register"]?.post?.responses["409"],
    ).toMatchObject({
      content: {
        "application/json": {
          example: { error: "Email уже занят" },
        },
      },
    });
    expect(
      document.paths["/examples/company"]?.get?.responses["404"],
    ).toMatchObject({
      content: {
        "application/json": {
          example: { error: "Компания не найдена" },
        },
      },
    });
    expect(document.components?.schemas?.CreateVacancyDto).toMatchObject({
      properties: {
        salaryFrom: {
          type: "number",
          description:
            "Нижняя граница зарплаты. Если salaryTo не задана, указывает точную зарплату.",
        },
        salaryTo: {
          type: "number",
          description:
            "Верхняя граница зарплатного диапазона. Для точной зарплаты не передавайте это поле.",
        },
      },
    });
    expect(document.components?.schemas?.CreateVacancyDto).not.toHaveProperty(
      "properties.salary",
    );
    expect(document.components?.schemas?.UpdateVacancyDto).toMatchObject({
      properties: {
        salaryFrom: {
          type: "number",
          description:
            "Нижняя граница зарплаты. Если salaryTo не задана, указывает точную зарплату.",
        },
        salaryTo: {
          type: "number",
          description:
            "Верхняя граница зарплатного диапазона. Для точной зарплаты не передавайте это поле.",
        },
      },
    });
    expect(document.components?.schemas?.UpdateVacancyDto).not.toHaveProperty(
      "properties.salary",
    );
  });
});
