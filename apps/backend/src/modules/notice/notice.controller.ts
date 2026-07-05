import { Body, Controller, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Public } from "../../common/decorators/public.decorator";
import { NoticeService } from "./notice.service";
import { CalculateNoticeDto } from "./dto/calculate-notice.dto";

@ApiTags("notice-period-calculator")
@Controller("notice-period-calculator")
export class NoticeController {
  constructor(private readonly noticeService: NoticeService) {}

  @Public()
  @Post("calculate")
  calculate(@Body() dto: CalculateNoticeDto) {
    const result = this.noticeService.calculate(dto);
    return { success: true, data: result };
  }
}
