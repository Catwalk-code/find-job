import { Module } from "@nestjs/common";
import {
  ResponseController,
  VacancyResponseController,
} from "./response.controller";
import { ResponseService } from "./response.service";
import { ResponseRepository } from "./response.repository";

@Module({
  controllers: [ResponseController, VacancyResponseController],
  providers: [ResponseService, ResponseRepository],
})
export class ResponseModule {}
