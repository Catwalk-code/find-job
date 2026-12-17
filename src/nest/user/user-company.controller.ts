import { Controller, Get } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { ApiResponse } from "../common/api-response.decorator";
import { UserService } from "./user.service";

@ApiTags("user")
@Controller("users")
export class UserCompanyController {
  constructor(private service: UserService) {}

  @Get()
  @ApiResponse({ status: 200, description: "Список компаний" })
  @ApiResponse({
    status: 500,
    description: "Внутренняя ошибка сервера или базы данных",
  })
  companies() {
    return this.service.companies();
  }
}
