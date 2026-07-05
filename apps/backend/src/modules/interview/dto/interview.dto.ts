import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsString, Max, Min } from "class-validator";

export class StartInterviewDto {
  @ApiProperty({ example: "frontend" })
  @IsString()
  category!: string;

  @ApiProperty({ example: 5 })
  @IsInt()
  @Min(1)
  @Max(30)
  questionCount!: number;
}

export class SubmitAnswerDto {
  @ApiProperty()
  @IsString()
  sessionId!: string;

  @ApiProperty()
  @IsString()
  questionId!: string;

  @ApiProperty()
  @IsString()
  answerText!: string;
}
