import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { PlanLimitExceededError } from "@repo/shared";
import { PLAN_LIMITS } from "@repo/constants";
import type { MembershipTier } from "@repo/types";
import type { CreateResumeDto, UpdateResumeDto } from "./dto/resume.dto";

/**
 * ATS Resume Builder — fully manual, template-based, NO AI.
 * See doc section "1. ATS Resume Builder" (AI Usage: ❌ Tidak diperlukan).
 */
@Injectable()
export class ResumeService {
  constructor(private readonly prisma: PrismaService) {}

  async listTemplates(tier: MembershipTier) {
    const templates = await this.prisma.resumeTemplate.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    });

    // Free tier only sees FREE templates per plan limits; Premium sees all.
    if (tier === "PREMIUM") return templates;
    return templates.filter((t: { tier: string }) => t.tier === "FREE");
  }

  async create(userId: string, tier: MembershipTier, dto: CreateResumeDto) {
    const limits = PLAN_LIMITS[tier];

    if (limits.multiResume === false) {
      const existingCount = await this.prisma.resume.count({ where: { userId } });
      if (existingCount >= 1) {
        throw new PlanLimitExceededError("multiple resumes (upgrade to Premium)");
      }
    }

    return this.prisma.resume.create({
      data: {
        userId,
        title: dto.title,
        templateId: dto.templateId,
        data: dto.data as any,
      },
    });
  }

  async findAllForUser(userId: string) {
    return this.prisma.resume.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
    });
  }

  async findOne(userId: string, id: string) {
    const resume = await this.prisma.resume.findFirst({ where: { id, userId } });
    if (!resume) throw new NotFoundException("Resume not found.");
    return resume;
  }

  async update(userId: string, id: string, dto: UpdateResumeDto) {
    await this.findOne(userId, id); // ensures ownership
    return this.prisma.resume.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.templateId !== undefined ? { templateId: dto.templateId } : {}),
        ...(dto.data !== undefined ? { data: dto.data as any } : {}),
      },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);
    await this.prisma.resume.delete({ where: { id } });
    return { deleted: true };
  }

  /**
   * PDF/DOCX generation is a rendering concern (React PDF / docx templating),
   * not covered here — implemented in the file generation pipeline when the
   * ATS Builder feature is actively built out.
   */
}
