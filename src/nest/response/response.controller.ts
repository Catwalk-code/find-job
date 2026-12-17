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
import { AuthUser, JwtAuthGuard, Roles, RolesGuard } from "../common/auth";
import { CurrentUser } from "../common/decorators";
import { ResponseService } from "./response.service";
import { CreateResponseDto } from "./dto/create-response.dto";
import { UpdateResponseDto } from "./dto/update-response.dto";

@ApiTags("response")
@Controller("applications")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ResponseController {
  constructor(private service: ResponseService) {}
  @Post()
  @UseGuards(RolesGuard)
  @Roles("applicant", "company")
  @ApiResponse({ status: 201, description: "Отклик или приглашение создано" })
  @ApiResponse({
    status: 400,
    description: "Некорректные данные отклика или приглашения",
  })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Недостаточно прав для создания этого отклика или приглашения",
  })
  @ApiResponse({
    status: 404,
    description: "Не найден профиль, вакансия или резюме",
  })
  @ApiResponse({
    status: 409,
    description: "Отклик или приглашение уже существует",
  })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  create(@Body() body: CreateResponseDto, @CurrentUser() user: AuthUser) {
    return body.type === "resume_invite"
      ? this.service.invite(body, user)
      : this.service.create(body, user);
  }
  @Get("my")
  @UseGuards(RolesGuard)
  @Roles("applicant")
  @ApiResponse({ status: 200, description: "Отклики текущего соискателя" })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({ status: 403, description: "Метод доступен только соискателю" })
  @ApiResponse({ status: 404, description: "Профиль соискателя не найден" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  my(@CurrentUser() user: AuthUser) {
    return this.service.my(user);
  }
  @Get()
  @UseGuards(RolesGuard)
  @Roles("applicant", "company", "admin")
  @ApiResponse({
    status: 200,
    description: "Список откликов и приглашений, доступных пользователю",
  })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Недостаточно прав для просмотра откликов",
  })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  list(@CurrentUser() user: AuthUser) {
    return this.service.list(user);
  }
  @Put(":id")
  @ApiResponse({ status: 200, description: "Статус отклика обновлён" })
  @ApiResponse({
    status: 400,
    description: "Недопустимый статус для текущей роли пользователя",
  })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Недостаточно прав для изменения этого отклика",
  })
  @ApiResponse({ status: 404, description: "Отклик не найден" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  update(
    @Param("id") id: string,
    @Body() body: UpdateResponseDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.service.update(Number(id), body, user);
  }
  @Delete(":id")
  @UseGuards(RolesGuard)
  @Roles("admin")
  @ApiResponse({ status: 200, description: "Отклик удалён" })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Удалять отклики может только администратор",
  })
  @ApiResponse({ status: 404, description: "Отклик не найден" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  delete(@Param("id") id: string) {
    return this.service.delete(Number(id));
  }
}

@ApiTags("response")
@Controller("response")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class VacancyResponseController {
  constructor(private service: ResponseService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles("applicant")
  @ApiResponse({ status: 201, description: "Отклик на вакансию создан" })
  @ApiResponse({ status: 400, description: "Некорректные данные отклика" })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Создавать отклики может только соискатель",
  })
  @ApiResponse({
    status: 404,
    description: "Не найден профиль соискателя, вакансия или резюме",
  })
  @ApiResponse({
    status: 409,
    description: "Соискатель уже откликался на эту вакансию",
  })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  create(@Body() body: CreateResponseDto, @CurrentUser() user: AuthUser) {
    return this.service.create(body, user);
  }

  @Get("my")
  @UseGuards(RolesGuard)
  @Roles("applicant")
  @ApiResponse({ status: 200, description: "Отклики текущего соискателя" })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({ status: 403, description: "Метод доступен только соискателю" })
  @ApiResponse({ status: 404, description: "Профиль соискателя не найден" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  my(@CurrentUser() user: AuthUser) {
    return this.service.my(user);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles("company", "admin")
  @ApiResponse({ status: 200, description: "Отклики на вакансии компании" })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description:
      "Просматривать эти отклики может только компания или администратор",
  })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  list(@CurrentUser() user: AuthUser) {
    return this.service.listResponses(user);
  }

  @Put(":id")
  @ApiResponse({ status: 200, description: "Статус отклика обновлён" })
  @ApiResponse({
    status: 400,
    description: "Недопустимый статус для текущей роли пользователя",
  })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Недостаточно прав для изменения этого отклика",
  })
  @ApiResponse({ status: 404, description: "Отклик не найден" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  update(
    @Param("id") id: string,
    @Body() body: UpdateResponseDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.service.update(Number(id), body, user);
  }

  @Delete(":id")
  @UseGuards(RolesGuard)
  @Roles("admin")
  @ApiResponse({ status: 200, description: "Отклик удалён" })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Удалять отклики может только администратор",
  })
  @ApiResponse({ status: 404, description: "Отклик не найден" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  delete(@Param("id") id: string) {
    return this.service.delete(Number(id));
  }
}
