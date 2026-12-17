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
import { ResumeService } from "./resume.service";
import { CreateResumeDto } from "./dto/create-resume.dto";
import { UpdateResumeDto } from "./dto/update-resume.dto";

@ApiTags("resume")
@Controller("resume")
export class ResumeController {
  constructor(private service: ResumeService) {}
  @Get()
  @ApiResponse({ status: 200, description: "Список резюме" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  list() {
    return this.service.list();
  }
  @Get("my")
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("applicant")
  @ApiResponse({ status: 200, description: "Резюме текущего соискателя" })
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
  @Get(":id")
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("applicant", "admin")
  @ApiResponse({ status: 200, description: "Резюме найдено" })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Недостаточно прав для просмотра этого резюме",
  })
  @ApiResponse({ status: 404, description: "Резюме не найдено" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  get(@Param("id") id: string, @CurrentUser() user: AuthUser) {
    return this.service.get(Number(id), user);
  }
  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("applicant")
  @ApiResponse({ status: 201, description: "Резюме создано" })
  @ApiResponse({
    status: 400,
    description: "Некорректные данные или не заполнены обязательные поля",
  })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Создавать резюме может только соискатель",
  })
  @ApiResponse({ status: 404, description: "Профиль соискателя не найден" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  create(@Body() body: CreateResumeDto, @CurrentUser() user: AuthUser) {
    return this.service.create(body, user);
  }
  @Put(":id")
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("applicant")
  @ApiResponse({ status: 200, description: "Резюме обновлено" })
  @ApiResponse({ status: 400, description: "Некорректные данные резюме" })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Изменять можно только собственное резюме",
  })
  @ApiResponse({ status: 404, description: "Резюме не найдено" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  update(
    @Param("id") id: string,
    @Body() body: UpdateResumeDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.service.update(Number(id), body, user);
  }
  @Delete(":id")
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("applicant", "admin")
  @ApiResponse({ status: 200, description: "Резюме удалено" })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Недостаточно прав для удаления этого резюме",
  })
  @ApiResponse({ status: 404, description: "Резюме не найдено" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  delete(@Param("id") id: string, @CurrentUser() user: AuthUser) {
    return this.service.delete(Number(id), user);
  }
}
