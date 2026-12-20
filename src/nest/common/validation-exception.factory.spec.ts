import { validate } from "class-validator";
import { describe, expect, it } from "vitest";
import { CreateUserDto } from "../user/dto/create-user.dto";
import { validationExceptionFactory } from "./validation-exception.factory";

describe("validationExceptionFactory", () => {
  it("translates class-validator messages to Russian", async () => {
    const dto = Object.assign(new CreateUserDto(), {
      email: "invalid",
      password: "1",
      role: "invalid",
    });
    const errors = await validate(dto);
    const exception = validationExceptionFactory(errors);

    expect(exception.getResponse()).toMatchObject({
      message: expect.arrayContaining([
        "Поле email должно содержать корректный адрес электронной почты.",
        "Поле пароль должно содержать не менее 6 символов.",
        "Поле роль содержит недопустимое значение.",
      ]),
      field: ["email", "password", "role"],
    });
  });
});
