import { Module } from "@nestjs/common";
import { ResumeConversionController } from "./resume-conversion.controller";
import { ResumeConversionService } from "./resume-conversion.service";

@Module({
  controllers: [ResumeConversionController],
  providers: [ResumeConversionService],
})
export class ResumeConversionModule {}
