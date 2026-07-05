import { ApiProperty } from "@nestjs/swagger";
import { IsString } from "class-validator";

export class ConvertResumeDto {
  @ApiProperty({ description: "URL of the uploaded PDF in storage (R2/S3)" })
  @IsString()
  sourceFileUrl!: string;

  @ApiProperty({ description: "Raw text already extracted from the PDF (via pdf-parse)" })
  @IsString()
  extractedText!: string;
}
