import { ApiProperty } from "@nestjs/swagger";
import { IsIn, IsString } from "class-validator";

export class UpdateResponseDto {
  @ApiProperty({
    enum: ["viewed", "interview", "rejected", "hired", "withdrawn"],
  })
  @IsString()
  @IsIn(["viewed", "interview", "rejected", "hired", "withdrawn"])
  status!: "viewed" | "interview" | "rejected" | "hired" | "withdrawn";
}
