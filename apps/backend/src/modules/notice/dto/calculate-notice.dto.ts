import { ApiProperty } from "@nestjs/swagger";
import { IsDateString, IsInt, Max, Min } from "class-validator";

export class CalculateNoticeDto {
  @ApiProperty({ example: "2026-07-10" })
  @IsDateString()
  resignationDate!: string;

  @ApiProperty({ example: 30 })
  @IsInt()
  @Min(0)
  @Max(180)
  noticePeriodDays!: number;
}
