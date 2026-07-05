import { Global, Module } from "@nestjs/common";
import { CreditsController } from "./credits.controller";
import { CreditsService } from "./credits.service";

/**
 * Global because almost every AI-invoking feature module needs to spend/refund credits.
 */
@Global()
@Module({
  controllers: [CreditsController],
  providers: [CreditsService],
  exports: [CreditsService],
})
export class CreditsModule {}
