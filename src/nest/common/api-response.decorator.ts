import { ApiResponse as NestApiResponse } from "@nestjs/swagger";
import type { ApiResponseOptions } from "@nestjs/swagger";

const errorExamples: Record<number, unknown> = {
  400: { error: "Некорректные данные запроса" },
  401: { error: "Требуется авторизация" },
  403: { error: "Недостаточно прав для этого действия" },
  404: { error: "Ресурс не найден" },
  409: { error: "Конфликт данных" },
  500: { error: "Внутренняя ошибка сервера" },
  503: { error: "Проверка базы данных не прошла" },
};

function successExample(status: number, description: string) {
  const text = description.toLowerCase();

  if (
    text.includes("проверка базы данных") ||
    text.includes("подключение к базе")
  ) {
    return { status: "ok", database: "connected" };
  }
  if (text.includes("удал")) return { ok: true };
  if (text.includes("авторизац") || text.includes("регистрац")) {
    return {
      token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.example",
      user: {
        id: 1,
        email: "user@example.com",
        role: "applicant",
        name: "Иван",
      },
    };
  }

  const isList =
    text.includes("список") ||
    text.includes("списка") ||
    text.includes("отзывы") ||
    text.includes("отклики") ||
    text.includes("текущего соискателя") ||
    text.includes("доступных пользователю");
  if (status === 201 && text.includes("профиль соискателя")) {
    return {
      id: 1,
      userId: 2,
      firstName: "Иван",
      lastName: "Иванов",
      phone: "+79990000000",
    };
  }

  let item: Record<string, unknown> = { id: 1 };

  if (text.includes("ваканси")) {
    item = {
      id: 1,
      companyId: 2,
      title: "Frontend-разработчик",
      description: "Разработка веб-приложения",
      salaryFrom: 100000,
      salaryTo: 150000,
      location: "Москва",
      isRemote: false,
    };
  } else if (text.includes("резюме")) {
    item = {
      id: 1,
      applicantId: 2,
      title: "Frontend-разработчик",
      skills: "TypeScript, React",
      experience: "3 года",
      isPrimary: true,
    };
  } else if (text.includes("компани")) {
    item = {
      id: 1,
      userId: 2,
      name: "Пример компании",
      description: "Описание компании",
      website: "https://example.com",
      address: "Москва",
    };
  } else if (text.includes("отзыв")) {
    item = {
      id: 1,
      companyId: 2,
      authorId: 3,
      userId: 3,
      rating: 5,
      text: "Отличная компания",
      comment: "Отличная компания",
      createdAt: "2026-01-15T10:00:00.000Z",
    };
  } else if (text.includes("отклик") || text.includes("приглашени")) {
    item = {
      id: 1,
      type: "vacancy_application",
      status: "new",
      vacancyId: 2,
      resumeId: 3,
      seekerId: 4,
      companyId: 5,
      createdAt: "2026-01-15T10:00:00.000Z",
    };
  } else if (text.includes("пользовател") || text.includes("профил")) {
    item = {
      id: 1,
      email: "user@example.com",
      role: "applicant",
      name: "Иван",
      createdAt: "2026-01-15T10:00:00.000Z",
    };
  }

  if (isList) return [item];
  return item;
}

export function ApiResponse(options: ApiResponseOptions): MethodDecorator {
  const status = typeof options.status === "number" ? options.status : 200;
  const example =
    status >= 400
      ? (errorExamples[status] ?? { error: "Ошибка запроса" })
      : successExample(status, options.description ?? "");

  if (status >= 400) {
    const explicitExample = "example" in options ? options.example : undefined;
    return NestApiResponse({
      ...options,
      schema: {
        type: "object",
        properties: {
          error: { type: "string", description: "Сообщение об ошибке" },
        },
        required: ["error"],
      },
      example: explicitExample ?? example,
    });
  }

  if ("schema" in options) {
    return NestApiResponse({
      ...options,
      schema: {
        ...options.schema,
        example: options.schema.example ?? example,
      },
    });
  }

  const explicitExample = "example" in options ? options.example : undefined;
  return NestApiResponse({
    ...options,
    example: explicitExample ?? example,
  });
}
