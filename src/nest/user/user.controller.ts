import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { ApiResponse } from "../common/api-response.decorator";
import { CurrentUser } from "../common/decorators";
import { JwtAuthGuard, Roles, RolesGuard, AuthUser } from "../common/auth";
import { UserService } from "./user.service";
import { ApplicantProfileDto } from "./dto/applicant-profile.dto";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";

@ApiTags("user")
@Controller("user")
export class UserController {
  constructor(private service: UserService) {}

  @Get("profile")
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiResponse({ status: 200, description: "Профиль текущего пользователя" })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({ status: 404, description: "Профиль пользователя не найден" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  profile(@CurrentUser() user: AuthUser) {
    return this.service.profile(user);
  }

  @Post("applicant-profile")
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("applicant")
  @ApiResponse({
    status: 201,
    description: "Профиль соискателя создан или возвращён существующий",
  })
  @ApiResponse({
    status: 400,
    description: "Некорректные данные профиля",
    example: {
      error: "Поле имя должно содержать не более 128 символов.",
      field: ["firstName"],
    },
  })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({ status: 403, description: "Метод доступен только соискателю" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  applicantProfile(
    @CurrentUser() user: AuthUser,
    @Body() body: ApplicantProfileDto,
  ) {
    return this.service.createApplicantProfile(user, body);
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  @ApiResponse({ status: 200, description: "Список пользователей" })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Метод доступен только администратору",
  })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  list() {
    return this.service.list();
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  @ApiResponse({ status: 201, description: "Пользователь создан" })
  @ApiResponse({
    status: 400,
    description: "Некорректные данные пользователя",
    example: {
      error: "Поле email должно содержать корректный адрес электронной почты.",
      field: ["email"],
    },
  })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Создавать пользователей может только администратор",
  })
  @ApiResponse({
    status: 409,
    description: "Пользователь с таким email уже существует",
  })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  create(@Body() body: CreateUserDto) {
    return this.service.create(body);
  }

  @Get(":id")
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  @ApiResponse({ status: 200, description: "Пользователь найден" })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Метод доступен только администратору",
  })
  @ApiResponse({ status: 404, description: "Пользователь не найден" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  get(@Param("id") id: string) {
    return this.service.get(Number(id));
  }

  @Put(":id")
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiResponse({ status: 200, description: "Профиль пользователя обновлён" })
  @ApiResponse({
    status: 400,
    description: "Некорректные данные пользователя",
    example: {
      error: "Поле email должно содержать корректный адрес электронной почты.",
      field: ["email"],
    },
  })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Можно изменять только собственный профиль",
  })
  @ApiResponse({ status: 404, description: "Пользователь не найден" })
  @ApiResponse({
    status: 409,
    description: "Пользователь с таким email уже существует",
  })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  update(
    @Param("id") id: string,
    @Body() body: UpdateUserDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.service.update(Number(id), body, user);
  }

  @Delete(":id")
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  @ApiResponse({ status: 200, description: "Пользователь удалён" })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Удалять пользователей может только администратор",
  })
  @ApiResponse({ status: 404, description: "Пользователь не найден" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  delete(@Param("id") id: string) {
    return this.service.delete(Number(id));
  }
}
