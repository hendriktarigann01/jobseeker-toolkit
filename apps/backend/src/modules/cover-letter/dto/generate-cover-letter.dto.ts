import { ApiProperty } from "@nestjs/swagger";
import { IsIn, IsOptional, IsString, MinLength } from "class-validator";

export class GenerateCoverLetterDto {
  @ApiProperty()
  @IsString()
  resumeId!: string;

  @ApiProperty()
  @IsString()
  jobTitle!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  company?: string;

  @ApiProperty()
  @IsString()
  @MinLength(20)
  jobDescriptionText!: string;

  @ApiProperty({ enum: ["formal", "friendly", "confident"], default: "formal" })
  @IsIn(["formal", "friendly", "confident"])
  tone: "formal" | "friendly" | "confident" = "formal";
}
