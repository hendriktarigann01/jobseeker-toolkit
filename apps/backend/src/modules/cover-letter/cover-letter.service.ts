import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { AiService } from "../ai/ai.service";
import { CreditsService } from "../credits/credits.service";
import { buildCoverLetterPrompt } from "@repo/ai-prompts";
import { buildAiCacheKey } from "@repo/utils";
import { CREDIT_COSTS, PLAN_LIMITS } from "@repo/constants";
import { FeatureKey, type MembershipTier } from "@repo/types";
import { PlanLimitExceededError } from "@repo/shared";
import type { GenerateCoverLetterDto } from "./dto/generate-cover-letter.dto";

/**
 * Cover Letter AI — highest AI usage feature (per doc: "AI Usage: ✅ Tinggi").
 * Because tokens are expensive:
 * 1. Always check cache first (hash of resume + job description). If unchanged, reuse cached result.
 * 2. Enforce monthly plan limits (Free: 2/month, Premium: 50/month or unlimited).
 * 3. Spend credits only on an actual (non-cached) generation.
 */
@Injectable()
export class CoverLetterService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AiService,
    private readonly creditsService: CreditsService,
  ) {}

  async generate(userId: string, tier: MembershipTier, dto: GenerateCoverLetterDto) {
    const resume = await this.prisma.resume.findFirst({
      where: { id: dto.resumeId, userId },
    });
    if (!resume) throw new NotFoundException("Resume not found.");

    const resumeSummary = JSON.stringify(resume.data);
    const cacheKey = buildAiCacheKey(resumeSummary, dto.jobDescriptionText, dto.tone);

    // Step 1: cache check — "Jika user generate ulang tanpa perubahan -> Tidak memanggil AI lagi."
    const cached = await this.prisma.coverLetter.findFirst({
      where: { userId, cacheKey },
      orderBy: { createdAt: "desc" },
    });
    if (cached) {
      return { ...cached, fromCache: true };
    }

    // Step 2: enforce monthly plan limit
    await this.enforceMonthlyLimit(userId, tier);

    // Step 3: spend credits, then call AI
    const cost = CREDIT_COSTS.COVER_LETTER_GENERATE;
    await this.creditsService.spend(userId, cost, FeatureKey.COVER_LETTER);

    const jobDescription = await this.prisma.jobDescription.create({
      data: {
        userId,
        title: dto.jobTitle,
        company: dto.company,
        rawText: dto.jobDescriptionText,
      },
    });

    try {
      const prompt = buildCoverLetterPrompt({
        resumeSummary,
        jobTitle: dto.jobTitle,
        companyName: dto.company,
        jobDescriptionText: dto.jobDescriptionText,
        tone: dto.tone,
      });
      const result = await this.aiService.complete({ prompt });

      const coverLetter = await this.prisma.coverLetter.create({
        data: {
          userId,
          resumeId: resume.id,
          jobDescriptionId: jobDescription.id,
          content: result.text,
          tone: dto.tone,
          aiProvider: result.provider as any,
          cacheKey,
        },
      });

      return { ...coverLetter, fromCache: false };
    } catch (error) {
      await this.creditsService.refund(userId, cost, FeatureKey.COVER_LETTER);
      throw error;
    }
  }

  async history(userId: string) {
    return this.prisma.coverLetter.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  }

  private async enforceMonthlyLimit(userId: string, tier: MembershipTier) {
    const limit = PLAN_LIMITS[tier].coverLettersPerMonth;
    if (limit === "unlimited") return;

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const countThisMonth = await this.prisma.coverLetter.count({
      where: { userId, createdAt: { gte: startOfMonth } },
    });

    if (countThisMonth >= limit) {
      throw new PlanLimitExceededError("cover letter generation (monthly limit reached)");
    }
  }
}
