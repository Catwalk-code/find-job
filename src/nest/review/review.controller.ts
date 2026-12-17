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
import { ReviewService } from "./review.service";
import { CreateReviewDto } from "./dto/create-review.dto";
import { UpdateReviewDto } from "./dto/update-review.dto";

@ApiTags("review")
@Controller("review")
export class ReviewController {
  constructor(private service: ReviewService) {}
  @Get("my")
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("applicant")
  @ApiResponse({ status: 200, description: "Отзывы текущего соискателя" })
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
  @ApiResponse({ status: 200, description: "Список отзывов" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  list() {
    return this.service.list();
  }
  @Get("company/:companyId")
  @ApiResponse({
    status: 200,
    description: "Отзывы компании (пустой список, если отзывов нет)",
  })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  findByCompany(@Param("companyId") companyId: string) {
    return this.service.findByCompany(Number(companyId));
  }
  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("applicant")
  @ApiResponse({ status: 201, description: "Отзыв создан" })
  @ApiResponse({
    status: 400,
    description: "Некорректная оценка или не указан комментарий",
  })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Оставлять отзывы может только соискатель",
  })
  @ApiResponse({
    status: 404,
    description: "Профиль соискателя или компания не найдены",
  })
  @ApiResponse({
    status: 409,
    description: "Соискатель уже оставлял отзыв об этой компании",
  })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  create(@Body() body: CreateReviewDto, @CurrentUser() user: AuthUser) {
    return this.service.create(body, user);
  }
  @Put(":id")
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("applicant", "admin")
  @ApiResponse({ status: 200, description: "Отзыв обновлён" })
  @ApiResponse({
    status: 400,
    description: "Некорректная оценка или комментарий",
  })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Недостаточно прав для изменения этого отзыва",
  })
  @ApiResponse({ status: 404, description: "Отзыв не найден" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  update(
    @Param("id") id: string,
    @Body() body: UpdateReviewDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.service.update(Number(id), body, user);
  }
  @Delete(":id")
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("applicant", "admin")
  @ApiResponse({ status: 200, description: "Отзыв удалён" })
  @ApiResponse({
    status: 401,
    description: "Отсутствует или недействителен токен авторизации",
  })
  @ApiResponse({
    status: 403,
    description: "Недостаточно прав для удаления этого отзыва",
  })
  @ApiResponse({ status: 404, description: "Отзыв не найден" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  delete(@Param("id") id: string, @CurrentUser() user: AuthUser) {
    return this.service.delete(Number(id), user);
  }
}
