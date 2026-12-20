import { ArgumentsHost } from "@nestjs/common";
import { describe, expect, it, vi } from "vitest";
import { CreateUserDto } from "../user/dto/create-user.dto";
import { validationExceptionFactory } from "./validation-exception.factory";
import { HttpExceptionFilter } from "./http-exception.filter";
import { MongoLoggerService } from "./mongo-logger.service";
import { validate } from "class-validator";

describe("HttpExceptionFilter", () => {
  it("returns the invalid fields with validation errors", async () => {
    const errors = await validate(
      Object.assign(new CreateUserDto(), { email: "invalid" }),
    );
    const exception = validationExceptionFactory(errors);
    const response = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    const host = {
      switchToHttp: () => ({
        getResponse: () => response,
        getRequest: () => ({ method: "POST", url: "/users" }),
      }),
    } as unknown as ArgumentsHost;
    const logger = {
      write: vi.fn().mockResolvedValue(undefined),
    } as unknown as MongoLoggerService;

    new HttpExceptionFilter(logger).catch(exception, host);

    expect(response.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: expect.stringContaining("Поле email"),
        field: ["email", "password", "role"],
      }),
    );
  });
});
