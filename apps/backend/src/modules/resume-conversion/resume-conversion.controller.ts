import { Body, Controller, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, RequestUser } from "../../common/decorators/current-user.decorator";
import { ResumeConversionService } from "./resume-conversion.service";
import { ConvertResumeDto } from "./dto/convert-resume.dto";

@ApiTags("resume-conversion")
@ApiBearerAuth()
@Controller("resume-conversion")
export class ResumeConversionController {
  constructor(private readonly resumeConversionService: ResumeConversionService) {}

  @Post()
  async convert(@CurrentUser() user: RequestUser, @Body() dto: ConvertResumeDto) {
    const result = await this.resumeConversionService.convert(
      user.id,
      dto.sourceFileUrl,
      dto.extractedText,
    );
    return { success: true, data: result };
  }
}
