import { Body, Controller, Get, Post, Put } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { ApiBody, DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { describe, expect, it } from "vitest";
import { ApiResponse } from "./api-response.decorator";
import { groupStatusCodeResponses } from "./group-status-code-responses";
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
  @ApiResponse({ status: 200, description: "Компания найдена" })
  @ApiResponse({ status: 403, description: "Недостаточно прав" })
  @ApiResponse({ status: 404, description: "Компания не найдена" })
  @ApiResponse({ status: 406, description: "Неподдерживаемый формат ответа" })
  @ApiResponse({ status: 500, description: "Внутренняя ошибка сервера" })
  @ApiResponse({ status: 503, description: "Сервис недоступен" })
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
    const document = groupStatusCodeResponses(
      SwaggerModule.createDocument(app, new DocumentBuilder().build()),
    );
    await app.close();

    expect(document.paths["/examples"]?.get?.responses["200"]).toBeUndefined();
    expect(document.paths["/examples"]?.get?.responses["2XX"]).toMatchObject({
      content: {
        "application/json": {
          examples: {
            "200": {
              value: [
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
        },
      },
    });
    expect(document.paths["/examples"]?.post?.responses["400"]).toBeUndefined();
    expect(document.paths["/examples"]?.post?.responses["4XX"]).toMatchObject({
      content: {
        "application/json": {
          examples: {
            "400": {
              value: { error: "Некорректные данные", field: null },
            },
          },
          schema: {
            type: "object",
            properties: {
              error: { type: "string", description: "Сообщение об ошибке" },
              field: {
                type: "array",
                nullable: true,
                description: "Некорректно заполненные поля запроса",
                items: { type: "string" },
              },
            },
            required: ["error", "field"],
          },
        },
      },
    });
    expect(document.paths["/auth/login"]?.post?.responses["4XX"]).toMatchObject(
      {
        content: {
          "application/json": {
            examples: {
              "401": {
                value: { error: "Неверный email или пароль", field: null },
              },
            },
          },
        },
      },
    );
    expect(
      document.paths["/auth/register"]?.post?.responses["4XX"],
    ).toMatchObject({
      content: {
        "application/json": {
          examples: {
            "400": {
              value: {
                error:
                  "Поле email должно содержать корректный адрес электронной почты.",
                field: ["email"],
              },
            },
          },
        },
      },
    });
    expect(
      document.paths["/auth/register"]?.post?.responses["4XX"],
    ).toMatchObject({
      content: {
        "application/json": {
          examples: {
            "409": { value: { error: "Email уже занят", field: null } },
          },
        },
      },
    });
    const companyErrors =
      document.paths["/examples/company"]?.get?.responses["4XX"];
    expect(companyErrors).toMatchObject({
      content: {
        "application/json": {
          examples: {
            "403": {
              value: {
                error: "Недостаточно прав для этого действия",
                field: null,
              },
            },
            "404": {
              value: { error: "Компания не найдена", field: null },
            },
            "406": {
              value: { error: "Внутренняя ошибка сервера", field: null },
            },
          },
        },
      },
    });
    expect(
      document.paths["/examples/company"]?.get?.responses,
    ).not.toHaveProperty("403");
    expect(
      document.paths["/examples/company"]?.get?.responses,
    ).not.toHaveProperty("406");
    expect(
      document.paths["/examples/company"]?.get?.responses,
    ).not.toHaveProperty("200");
    expect(
      document.paths["/examples/company"]?.get?.responses,
    ).not.toHaveProperty("500");
    expect(
      document.paths["/examples/company"]?.get?.responses,
    ).not.toHaveProperty("503");
    expect(
      document.paths["/examples/company"]?.get?.responses["2XX"],
    ).toMatchObject({
      content: {
        "application/json": {
          examples: {
            "200": {
              value: {
                id: 1,
                userId: 2,
                name: "Пример компании",
                description: "Описание компании",
              },
            },
          },
        },
      },
    });
    expect(
      document.paths["/examples/company"]?.get?.responses["5XX"],
    ).toMatchObject({
      content: {
        "application/json": {
          examples: {
            "500": {
              value: { error: "Внутренняя ошибка сервера", field: null },
            },
            "503": {
              value: { error: "Проверка базы данных не прошла", field: null },
            },
          },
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
