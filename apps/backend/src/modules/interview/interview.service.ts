import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { AiService } from "../ai/ai.service";
import { CreditsService } from "../credits/credits.service";
import {
  buildInterviewEvaluationPrompt,
  buildConversationSummaryUpdatePrompt,
} from "@repo/ai-prompts";
import { CREDIT_COSTS, PLAN_LIMITS } from "@repo/constants";
import { FeatureKey, InterviewSessionStatus, type MembershipTier } from "@repo/types";
import { PlanLimitExceededError } from "@repo/shared";
import type { StartInterviewDto, SubmitAnswerDto } from "./dto/interview.dto";

/**
 * Interview Simulator — most expensive feature (per doc: "AI Usage: ⚠️ Sangat Tinggi").
 * Question Bank: pre-authored, NO AI ("Sudah disiapkan").
 * AI is used only to: read the answer, score it, give feedback, generate a follow-up.
 * IMPORTANT: we pass a rolling `conversationSummary`, never the full transcript,
 * to keep token usage bounded ("Gunakan Conversation Summary... Supaya token hemat").
 */
@Injectable()
export class InterviewService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AiService,
    private readonly creditsService: CreditsService,
  ) {}

  async start(userId: string, tier: MembershipTier, dto: StartInterviewDto) {
    const limits = PLAN_LIMITS[tier];
    const maxQuestions = limits.interviewQuestionsPerSession;

    if (dto.questionCount > maxQuestions) {
      throw new PlanLimitExceededError(
        `interview question count (max ${maxQuestions} for your plan)`,
      );
    }

    if (limits.interviewSessions !== "unlimited") {
      const existingSessions = await this.prisma.interviewSession.count({ where: { userId } });
      if (existingSessions >= (limits.interviewSessions as number)) {
        throw new PlanLimitExceededError("interview sessions (upgrade to Premium)");
      }
    }

    const questions = await this.prisma.interviewQuestion.findMany({
      where: { category: dto.category, isActive: true },
      take: dto.questionCount,
    });

    if (questions.length === 0) {
      throw new NotFoundException(`No questions available for category "${dto.category}".`);
    }

    return this.prisma.interviewSession.create({
      data: {
        userId,
        category: dto.category,
        totalQuestions: questions.length,
        status: InterviewSessionStatus.IN_PROGRESS,
      },
    });
  }

  async submitAnswer(userId: string, dto: SubmitAnswerDto) {
    const session = await this.prisma.interviewSession.findFirst({
      where: { id: dto.sessionId, userId },
    });
    if (!session) throw new NotFoundException("Interview session not found.");

    const question = await this.prisma.interviewQuestion.findUnique({
      where: { id: dto.questionId },
    });
    if (!question) throw new NotFoundException("Question not found.");

    const cost = CREDIT_COSTS.INTERVIEW_EVALUATION_PER_QUESTION;
    await this.creditsService.spend(userId, cost, FeatureKey.INTERVIEW_SIMULATOR);

    try {
      // AI call #1: evaluate the answer using the rolling summary (not full history)
      const evalPrompt = buildInterviewEvaluationPrompt({
        questionText: question.text,
        answerText: dto.answerText,
        conversationSummary: session.conversationSummary,
      });
      const evalResult = await this.aiService.complete({ prompt: evalPrompt, expectJson: true });
      const parsed = JSON.parse(evalResult.text) as {
        score: number;
        feedback: string;
        followUpQuestion: string;
      };

      const answer = await this.prisma.interviewAnswer.create({
        data: {
          sessionId: session.id,
          questionId: question.id,
          answerText: dto.answerText,
          score: parsed.score,
          feedback: parsed.feedback,
          aiProvider: evalResult.provider as any,
        },
      });

      // AI call #2: update rolling summary (kept short, replaces need to resend full transcript)
      const summaryPrompt = buildConversationSummaryUpdatePrompt({
        previousSummary: session.conversationSummary,
        latestQuestion: question.text,
        latestAnswer: dto.answerText,
      });
      const summaryResult = await this.aiService.complete({ prompt: summaryPrompt });

      const nextIndex = session.currentQuestionIndex + 1;
      const isComplete = nextIndex >= session.totalQuestions;

      await this.prisma.interviewSession.update({
        where: { id: session.id },
        data: {
          conversationSummary: summaryResult.text,
          currentQuestionIndex: nextIndex,
          status: isComplete ? InterviewSessionStatus.COMPLETED : InterviewSessionStatus.IN_PROGRESS,
          completedAt: isComplete ? new Date() : null,
        },
      });

      return { answer, followUpQuestion: parsed.followUpQuestion, isComplete };
    } catch (error) {
      await this.creditsService.refund(userId, cost, FeatureKey.INTERVIEW_SIMULATOR);
      throw error;
    }
  }

  async getSession(userId: string, sessionId: string) {
    const session = await this.prisma.interviewSession.findFirst({
      where: { id: sessionId, userId },
      include: { answers: true },
    });
    if (!session) throw new NotFoundException("Interview session not found.");
    return session;
  }
}
