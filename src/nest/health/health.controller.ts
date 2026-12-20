import { Controller, Get, ServiceUnavailableException } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { ApiResponse } from "../common/api-response.decorator";
import { PrismaService } from "../prisma/prisma.service";

@ApiTags("health")
@Controller("health")
export class HealthController {
  constructor(private prisma: PrismaService) {}
  @Get()
  @ApiResponse({
    status: 200,
    description: "API и подключение к базе данных доступны",
  })
  @ApiResponse({ status: 503, description: "Проверка базы данных не пройдена" })
  async health() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: "ok", database: "connected" };
    } catch (error: any) {
      throw new ServiceUnavailableException({
        error: "Проверка базы данных не прошла",
        field: null,
        database: String(error.message || error),
      });
    }
  }
}
