import { ApiProperty } from "@nestjs/swagger";
import { IsIn, IsInt, IsNumber, IsPositive, IsString, Min, Max } from "class-validator";

export class CalculateSalaryDto {
  @ApiProperty({ example: 10_000_000 })
  @IsNumber()
  @IsPositive()
  grossSalary!: number;

  @ApiProperty({ example: "DKI Jakarta" })
  @IsString()
  region!: string;

  @ApiProperty({ enum: ["single", "married"] })
  @IsIn(["single", "married"])
  maritalStatus!: "single" | "married";

  @ApiProperty({ example: 0, required: false })
  @IsInt()
  @Min(0)
  @Max(10)
  dependents: number = 0;
}
