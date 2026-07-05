import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, RequestUser } from "../../common/decorators/current-user.decorator";
import { InterviewService } from "./interview.service";
import { StartInterviewDto, SubmitAnswerDto } from "./dto/interview.dto";

@ApiTags("interview-simulator")
@ApiBearerAuth()
@Controller("interview")
export class InterviewController {
  constructor(private readonly interviewService: InterviewService) {}

  @Post("start")
  async start(@CurrentUser() user: RequestUser, @Body() dto: StartInterviewDto) {
    const result = await this.interviewService.start(user.id, "FREE" as any, dto);
    return { success: true, data: result };
  }

  @Post("answer")
  async submitAnswer(@CurrentUser() user: RequestUser, @Body() dto: SubmitAnswerDto) {
    const result = await this.interviewService.submitAnswer(user.id, dto);
    return { success: true, data: result };
  }

  @Get(":sessionId")
  async getSession(@CurrentUser() user: RequestUser, @Param("sessionId") sessionId: string) {
    const result = await this.interviewService.getSession(user.id, sessionId);
    return { success: true, data: result };
  }
}
