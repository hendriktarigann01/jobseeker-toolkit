import { Body, Controller, Get, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, RequestUser } from "../../common/decorators/current-user.decorator";
import { CoverLetterService } from "./cover-letter.service";
import { GenerateCoverLetterDto } from "./dto/generate-cover-letter.dto";

@ApiTags("cover-letter")
@ApiBearerAuth()
@Controller("cover-letters")
export class CoverLetterController {
  constructor(private readonly coverLetterService: CoverLetterService) {}

  @Post("generate")
  async generate(@CurrentUser() user: RequestUser, @Body() dto: GenerateCoverLetterDto) {
    // NOTE: tier lookup simplified — wire to UsersService in full implementation.
    const result = await this.coverLetterService.generate(user.id, "FREE" as any, dto);
    return { success: true, data: result };
  }

  @Get("history")
  async history(@CurrentUser() user: RequestUser) {
    const result = await this.coverLetterService.history(user.id);
    return { success: true, data: result };
  }
}
