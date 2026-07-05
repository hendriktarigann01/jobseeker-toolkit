import { Body, Controller, Get, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, RequestUser } from "../../common/decorators/current-user.decorator";
import { ResumeScoreService } from "./resume-score.service";
import { ScoreResumeDto } from "./dto/score-resume.dto";

@ApiTags("resume-score")
@ApiBearerAuth()
@Controller("resume-score")
export class ResumeScoreController {
  constructor(private readonly resumeScoreService: ResumeScoreService) {}

  @Post()
  async score(@CurrentUser() user: RequestUser, @Body() dto: ScoreResumeDto) {
    const result = await this.resumeScoreService.score(user.id, dto);
    return { success: true, data: result };
  }

  @Get("history")
  async history(@CurrentUser() user: RequestUser) {
    const result = await this.resumeScoreService.history(user.id);
    return { success: true, data: result };
  }
}
