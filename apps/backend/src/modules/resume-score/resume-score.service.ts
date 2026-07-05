import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { AiService } from "../ai/ai.service";
import { CreditsService } from "../credits/credits.service";
import { buildResumeFeedbackPrompt } from "@repo/ai-prompts";
import { CREDIT_COSTS } from "@repo/constants";
import { FeatureKey } from "@repo/types";
import { evaluateResumeRules, computeScore, type ResumeCheckInput } from "./resume-rule-engine";
import type { ScoreResumeDto } from "./dto/score-resume.dto";

/**
 * Resume Score feature. Flow per doc:
 * Upload Resume -> Resume Parser -> Rule Engine -> AI Feedback (opsional) -> Score
 *
 * Rule Engine ALWAYS runs and is sufficient on its own for scoring.
 * AI is invoked ONLY when the user explicitly requests feedback (requestAiFeedback=true),
 * and only after credits are confirmed available.
 */
@Injectable()
export class ResumeScoreService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AiService,
    private readonly creditsService: CreditsService,
  ) {}

  async score(userId: string, dto: ScoreResumeDto) {
    const ruleInput: ResumeCheckInput = {
      pageCount: dto.pageCount,
      hasPhone: dto.hasPhone,
      hasEmail: dto.hasEmail,
      hasProjects: dto.hasProjects,
      hasAchievements: dto.hasAchievements,
      skillsCount: dto.skillsCount,
      isAtsFriendlyFormat: dto.isAtsFriendlyFormat,
    };

    // Step 1: Rule Engine (always, no AI, no cost)
    const violations = evaluateResumeRules(ruleInput);
    const score = computeScore(violations);

    let aiFeedback: string | null = null;
    let usedAi = false;

    // Step 2: AI feedback — opt-in only, costs credits
    if (dto.requestAiFeedback && dto.resumeText) {
      const cost = CREDIT_COSTS.RESUME_IMPROVEMENT;
      await this.creditsService.spend(userId, cost, FeatureKey.RESUME_SCORE);

      try {
        const prompt = buildResumeFeedbackPrompt({
          resumeText: dto.resumeText,
          ruleViolations: violations,
        });
        const result = await this.aiService.complete({ prompt });
        aiFeedback = result.text;
        usedAi = true;
      } catch (error) {
        // Refund credits if AI call failed after we already charged.
        await this.creditsService.refund(userId, cost, FeatureKey.RESUME_SCORE);
        throw error;
      }
    }

    const record = await this.prisma.resumeScore.create({
      data: {
        userId,
        resumeId: dto.resumeId,
        score,
        ruleViolations: violations as any,
        aiFeedback,
        usedAi,
      },
    });

    return record;
  }

  async history(userId: string) {
    return this.prisma.resumeScore.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  }
}
