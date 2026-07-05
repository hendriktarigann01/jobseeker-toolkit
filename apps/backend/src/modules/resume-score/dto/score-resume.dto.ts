import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsInt, IsOptional, Min } from "class-validator";

export class ScoreResumeDto {
  @ApiProperty()
  @IsInt()
  @Min(1)
  pageCount!: number;

  @ApiProperty()
  @IsBoolean()
  hasPhone!: boolean;

  @ApiProperty()
  @IsBoolean()
  hasEmail!: boolean;

  @ApiProperty()
  @IsBoolean()
  hasProjects!: boolean;

  @ApiProperty()
  @IsBoolean()
  hasAchievements!: boolean;

  @ApiProperty()
  @IsInt()
  @Min(0)
  skillsCount!: number;

  @ApiProperty()
  @IsBoolean()
  isAtsFriendlyFormat!: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  resumeId?: string;

  /** Raw resume text — only needed if requestAiFeedback is true. */
  @ApiProperty({ required: false })
  @IsOptional()
  resumeText?: string;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  requestAiFeedback?: boolean;
}
