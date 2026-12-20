import { Body, Controller, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { ApiResponse } from "../common/api-response.decorator";
import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";

@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(private service: AuthService) {}

  @Post("register")
  @ApiResponse({
    status: 201,
    description:
      "Регистрация прошла успешно, создан пользователь и выдан токен",
  })
  @ApiResponse({
    status: 400,
    description: "Некорректные данные регистрации",
    example: {
      error: "Поле email должно содержать корректный адрес электронной почты.",
      field: ["email"],
    },
  })
  @ApiResponse({
    status: 409,
    description: "Пользователь с таким email уже существует",
  })
  @ApiResponse({
    status: 500,
    description: "Ошибка сервера, базы данных или отправки письма",
  })
  register(@Body() body: RegisterDto) {
    return this.service.register(body);
  }

  @Post("login")
  @ApiResponse({
    status: 201,
    description: "Авторизация прошла успешно, выдан токен",
  })
  @ApiResponse({
    status: 400,
    description: "Некорректный формат email или пароля",
    example: {
      error: "Поле email должно содержать корректный адрес электронной почты.",
      field: ["email"],
    },
  })
  @ApiResponse({
    status: 401,
    description: "Неверный email или пароль",
    example: { error: "Неверный email или пароль", field: null },
  })
  @ApiResponse({ status: 500, description: "Внутренняя ошибка сервера" })
  login(@Body() body: LoginDto) {
    return this.service.login(body);
  }
}
