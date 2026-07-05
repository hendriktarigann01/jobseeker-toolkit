import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_FILTER, APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { backendEnvSchema } from "@repo/config";

import { PrismaModule } from "./prisma/prisma.module";
import { AllExceptionsFilter } from "./common/filters/all-exceptions.filter";
import { JwtAuthGuard } from "./common/guards/jwt-auth.guard";

import { HealthModule } from "./health/health.module";
import { AiModule } from "./modules/ai/ai.module";
import { CreditsModule } from "./modules/credits/credits.module";
import { StorageModule } from "./modules/storage/storage.module";
import { ActivityLogModule } from "./modules/activity-log/activity-log.module";
import { AuthModule } from "./modules/auth/auth.module";
import { UsersModule } from "./modules/users/users.module";
import { ResumeModule } from "./modules/resume/resume.module";
import { ResumeScoreModule } from "./modules/resume-score/resume-score.module";
import { CoverLetterModule } from "./modules/cover-letter/cover-letter.module";
import { ResumeConversionModule } from "./modules/resume-conversion/resume-conversion.module";
import { InterviewModule } from "./modules/interview/interview.module";
import { SalaryModule } from "./modules/salary/salary.module";
import { NoticeModule } from "./modules/notice/notice.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: (config) => backendEnvSchema.parse(config),
    }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),

    // Global infrastructure
    PrismaModule,
    AiModule,
    CreditsModule,
    StorageModule,
    ActivityLogModule,

    // Cross-cutting
    HealthModule,
    AuthModule,
    UsersModule,

    // Feature modules — ordered per doc's feature numbering
    ResumeModule, // 1. ATS Resume Builder
    ResumeScoreModule, // 2. Resume Score
    CoverLetterModule, // 3. Cover Letter AI
    ResumeConversionModule, // 4. Canva Resume -> ATS
    InterviewModule, // 5. Interview Simulator
    SalaryModule, // 6. Salary Calculator
    NoticeModule, // 7. Notice Period Calculator
  ],
  providers: [
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
