import { Module } from "@nestjs/common";
import { ResumeScoreController } from "./resume-score.controller";
import { ResumeScoreService } from "./resume-score.service";

@Module({
  controllers: [ResumeScoreController],
  providers: [ResumeScoreService],
})
export class ResumeScoreModule {}
