import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Put,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { ApiResponse } from "../common/api-response.decorator";
import { AuthUser, JwtAuthGuard, Roles, RolesGuard } from "../common/auth";
import { CurrentUser } from "../common/decorators";
import { CompanyService } from "./company.service";
import { UpdateCompanyDto } from "./dto/update-company.dto";

@ApiTags("company")
@Controller("company")
export class CompanyController {
  constructor(private service: CompanyService) {}
  @Get()
  @ApiResponse({ status: 200, description: "Список компаний" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  list() {
    return this.service.list();
  }
  @Get(":id")
  @ApiResponse({ status: 200, description: "Компания найдена" })
  @ApiResponse({ status: 404, description: "Компания не найдена" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  get(@Param("id") id: string) {
    return this.service.get(Number(id));
  }
  @Put(":id")
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("company", "admin")
  @ApiResponse({ status: 200, description: "Данные компании обновлены" })
  @ApiResponse({ status: 400, description: "Некорректные данные компании" })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Недостаточно прав для изменения этой компании",
  })
  @ApiResponse({ status: 404, description: "Компания не найдена" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  update(
    @Param("id") id: string,
    @Body() body: UpdateCompanyDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.service.update(Number(id), body, user);
  }
  @Delete(":id")
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  @ApiResponse({ status: 200, description: "Компания удалена" })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Удалять компании может только администратор",
  })
  @ApiResponse({ status: 404, description: "Компания не найдена" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  delete(@Param("id") id: string) {
    return this.service.delete(Number(id));
  }
}
