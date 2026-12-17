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
import { VacancyService } from "./vacancy.service";
import { CreateVacancyDto } from "./dto/create-vacancy.dto";
import { UpdateVacancyDto } from "./dto/update-vacancy.dto";

@ApiTags("vacancy")
@Controller(["vacancies"])
export class VacancyController {
  constructor(private service: VacancyService) {}
  @Get()
  @ApiResponse({ status: 200, description: "Список активных вакансий" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  list() {
    return this.service.list();
  }
  @Get(":id")
  @ApiResponse({ status: 200, description: "Вакансия найдена" })
  @ApiResponse({ status: 404, description: "Вакансия не найдена" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  get(@Param("id") id: string) {
    return this.service.get(Number(id));
  }
  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("company")
  @ApiResponse({ status: 201, description: "Вакансия создана" })
  @ApiResponse({
    status: 400,
    description: "Некорректные данные или профиль компании не найден",
  })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Создавать вакансии может только компания",
  })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  create(@Body() body: CreateVacancyDto, @CurrentUser() user: AuthUser) {
    return this.service.create(body, user);
  }
  @Put(":id")
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("company", "admin")
  @ApiResponse({ status: 200, description: "Вакансия обновлена" })
  @ApiResponse({ status: 400, description: "Некорректные данные вакансии" })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Недостаточно прав для изменения этой вакансии",
  })
  @ApiResponse({ status: 404, description: "Вакансия не найдена" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  update(
    @Param("id") id: string,
    @Body() body: UpdateVacancyDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.service.update(Number(id), body, user);
  }
  @Delete(":id")
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("company", "admin")
  @ApiResponse({ status: 200, description: "Вакансия удалена" })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Недостаточно прав для удаления этой вакансии",
  })
  @ApiResponse({ status: 404, description: "Вакансия не найдена" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  delete(@Param("id") id: string, @CurrentUser() user: AuthUser) {
    return this.service.delete(Number(id), user);
  }
}
