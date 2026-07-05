import { Controller, Get } from "@nestjs/common";
import { ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { CurrentUser, RequestUser } from "../../common/decorators/current-user.decorator";
import { CreditsService } from "./credits.service";

@ApiTags("credits")
@ApiBearerAuth()
@Controller("credits")
export class CreditsController {
  constructor(private readonly creditsService: CreditsService) {}

  @Get("balance")
  async getBalance(@CurrentUser() user: RequestUser) {
    const balance = await this.creditsService.getBalance(user.id);
    return { success: true, data: { balance } };
  }
}
