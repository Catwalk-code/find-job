import { ApiResponse as NestApiResponse } from "@nestjs/swagger";
import type { ApiResponseOptions } from "@nestjs/swagger";

function errorExample(status: number, description: string) {
  const text = description.toLowerCase();

  if (status === 400) {
    if (text.includes("email")) {
      return {
        error:
          "Поле email должно содержать корректный адрес электронной почты.",
        field: ["email"],
      };
    }
    if (text.includes("статус")) {
      return { error: "Недопустимый статус", field: ["status"] };
    }
    if (text.includes("профиля")) {
      return {
        error: "Поле имя должно содержать не более 128 символов.",
        field: ["firstName"],
      };
    }
    if (text.includes("профиль компании")) {
      return { error: "Профиль компании не найден" };
    }
    if (text.includes("оценк")) {
      return {
        error: "Значение поля оценка должно быть не меньше 1.",
        field: ["rating"],
      };
    }
    if (text.includes("комментар")) {
      return {
        error: "Поле комментарий не должно быть пустым.",
        field: ["comment"],
      };
    }
    if (text.includes("обязатель")) {
      return { error: "Заполните обязательные поля" };
    }
    if (text.includes("приглаш")) {
      return { error: "Укажите резюме", field: ["resumeId"] };
    }
    if (text.includes("отклик")) {
      return { error: "Укажите вакансию", field: ["vacancyId"] };
    }
    if (text.includes("компани")) {
      return { error: "Поле название не должно быть пустым.", field: ["name"] };
    }
    if (text.includes("ваканси")) {
      return {
        error: "Поле название не должно быть пустым.",
        field: ["title"],
      };
    }
    if (text.includes("резюме")) {
      return text.includes("обязатель")
        ? { error: "Заполните обязательные поля" }
        : { error: "Поле название должно быть строкой.", field: ["title"] };
    }
    return { error: "Некорректные данные" };
  }

  if (status === 401) {
    return {
      error: text.includes("неверный email")
        ? "Неверный email или пароль"
        : "Требуется авторизация",
    };
  }

  if (status === 403) {
    if (text.includes("компани") && text.includes("измен")) {
      return { error: "Можно изменять только свою компанию" };
    }
    if (text.includes("ваканси") && text.includes("измен")) {
      return { error: "Можно изменять только свои вакансии" };
    }
    if (text.includes("ваканси") && text.includes("удал")) {
      return { error: "Можно удалять только свои вакансии" };
    }
    if (text.includes("резюме") && text.includes("измен")) {
      return { error: "Можно изменять только свои резюме" };
    }
    if (text.includes("резюме") && text.includes("удал")) {
      return { error: "Можно удалять только свои резюме" };
    }
    if (text.includes("отзыв") && text.includes("измен")) {
      return { error: "Можно изменять только свои отзывы" };
    }
    if (text.includes("отзыв") && text.includes("удал")) {
      return { error: "Можно удалять только свои отзывы" };
    }
    if (text.includes("профил") && text.includes("измен")) {
      return { error: "Можно изменять только свой профиль" };
    }
    if (text.includes("резюме") && text.includes("просмотр")) {
      return { error: "Доступ запрещён" };
    }
    if (text.includes("отклик") && text.includes("измен")) {
      return {
        error: "Можно управлять только откликами на свои вакансии",
      };
    }
    if (text.includes("приглаш")) {
      return { error: "Приглашать могут только компании" };
    }
    return { error: "Недостаточно прав для этого действия" };
  }

  if (status === 404) {
    if (text.includes("отзыв")) return { error: "Отзыв не найден" };
    if (text.includes("отклик")) return { error: "Отклик не найден" };
    if (text.includes("соискател")) {
      return { error: "Профиль соискателя не найден" };
    }
    if (text.includes("резюме")) return { error: "Резюме не найдено" };
    if (text.includes("ваканси")) {
      return {
        error: text.includes("недоступ")
          ? "Вакансия недоступна"
          : "Вакансия не найдена",
      };
    }
    if (text.includes("компани")) {
      return {
        error: text.includes("профил")
          ? "Профиль компании не найден"
          : "Компания не найдена",
      };
    }
    return { error: "Пользователь не найден" };
  }

  if (status === 409) {
    if (text.includes("отзыв")) {
      return { error: "Вы уже оставляли отзыв об этой компании" };
    }
    if (text.includes("приглаш")) {
      return { error: "Вы уже приглашали этого кандидата" };
    }
    if (text.includes("отклик")) {
      return { error: "Вы уже откликались на эту вакансию" };
    }
    return { error: "Email уже занят" };
  }

  if (status === 503) {
    return { error: "Проверка базы данных не прошла" };
  }
  return { error: "Внутренняя ошибка сервера" };
}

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
      ? errorExample(status, options.description ?? "")
      : successExample(status, options.description ?? "");

  if (status >= 400) {
    const explicitExample = "example" in options ? options.example : undefined;
    const responseExample = explicitExample ?? example;
    return NestApiResponse({
      ...options,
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
      example:
        typeof responseExample === "object" &&
        responseExample !== null &&
        !Array.isArray(responseExample)
          ? { field: null, ...responseExample }
          : responseExample,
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
