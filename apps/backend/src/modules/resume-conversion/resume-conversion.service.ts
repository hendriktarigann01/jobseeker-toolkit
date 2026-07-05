import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { AiService } from "../ai/ai.service";
import { CreditsService } from "../credits/credits.service";
import { buildLayoutRecoveryPrompt } from "@repo/ai-prompts";
import { ResumeParsingError } from "@repo/shared";
import { FeatureKey } from "@repo/types";

export interface ParsedResumeSections {
  fullName: string;
  email: string;
  phone: string;
  summary: string;
  skills: string[];
  experience: Array<{ company: string; role: string; dates: string; description: string }>;
  education: Array<{ institution: string; degree: string; dates: string }>;
  projects: Array<{ name: string; description: string }>;
}

/**
 * Canva Resume -> ATS. Per doc section "4. Canva Resume → ATS":
 * "Kalau PDF bisa diparsing -> Tidak perlu AI." AI is invoked ONLY when:
 * - Layout berantakan (messy layout)
 * - OCR gagal (OCR failure)
 * - Susah mengenali section (sections unrecognizable)
 */
@Injectable()
export class ResumeConversionService {
  private readonly logger = new Logger(ResumeConversionService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AiService,
    private readonly creditsService: CreditsService,
  ) {}

  async convert(userId: string, sourceFileUrl: string, extractedText: string) {
    // Step 1: attempt deterministic parsing (regex/heuristics — implemented alongside
    // pdf-parse/mammoth integration). If confident, skip AI entirely.
    const heuristicResult = this.tryHeuristicParse(extractedText);

    if (heuristicResult) {
      await this.prisma.resumeConversion.create({
        data: { userId, sourceFileUrl, usedAiFallback: false },
      });
      return { ...heuristicResult, usedAiFallback: false };
    }

    // Step 2: fallback to AI only because heuristic parsing failed.
    this.logger.warn(`Heuristic parsing failed for user ${userId}, falling back to AI.`);

    const cost = 5; // reuse RESUME_REWRITE-equivalent cost tier
    await this.creditsService.spend(userId, cost, FeatureKey.CANVA_TO_ATS);

    try {
      const prompt = buildLayoutRecoveryPrompt({ rawExtractedText: extractedText });
      const result = await this.aiService.complete({ prompt, expectJson: true });
      const parsed = JSON.parse(result.text) as ParsedResumeSections;

      await this.prisma.resumeConversion.create({
        data: { userId, sourceFileUrl, usedAiFallback: true },
      });

      return { ...parsed, usedAiFallback: true };
    } catch (error) {
      await this.creditsService.refund(userId, cost, FeatureKey.CANVA_TO_ATS);
      throw new ResumeParsingError(error instanceof Error ? error.message : undefined);
    }
  }

  /**
   * Placeholder for deterministic section detection (regex/keyword-based).
   * Returns null if confidence is low, triggering the AI fallback path.
   * Full implementation should use pdf-parse output + section-heading heuristics.
   */
  private tryHeuristicParse(_extractedText: string): ParsedResumeSections | null {
    // TODO: implement real heuristics when building out this feature.
    return null;
  }
}
