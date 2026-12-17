import { Controller, Get, Post } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { describe, expect, it } from "vitest";
import { ApiResponse } from "./api-response.decorator";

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
}

describe("ApiResponse", () => {
  it("adds example response bodies to the generated Swagger document", async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [ExampleController],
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
              salary: 100000,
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
          example: { error: "Некорректные данные запроса" },
        },
      },
    });
  });
});
