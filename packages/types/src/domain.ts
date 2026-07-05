import {
  AiProvider,
  FeatureKey,
  InterviewSessionStatus,
  MembershipTier,
  ResumeTemplateTier,
  SubscriptionStatus,
} from "./enums";

export interface User {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  tier: MembershipTier;
  credits: number;
  createdAt: string;
  updatedAt: string;
}

export interface Subscription {
  id: string;
  userId: string;
  status: SubscriptionStatus;
  tier: MembershipTier;
  currentPeriodEnd: string;
}

export interface CreditTransaction {
  id: string;
  userId: string;
  feature: FeatureKey;
  amount: number; // negative = spend, positive = top-up
  balanceAfter: number;
  createdAt: string;
}

export interface Resume {
  id: string;
  userId: string;
  title: string;
  templateId: string;
  templateTier: ResumeTemplateTier;
  data: Record<string, unknown>; // structured resume form data
  pdfUrl: string | null;
  docxUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RuleViolation {
  code: string;
  message: string;
  severity: "info" | "warning" | "critical";
}

export interface ResumeScore {
  id: string;
  userId: string;
  resumeId: string | null;
  score: number; // 0-100
  ruleViolations: RuleViolation[];
  aiFeedback: string | null; // only populated when AI was invoked
  usedAi: boolean;
  createdAt: string;
}

export interface JobDescription {
  id: string;
  userId: string;
  title: string;
  company: string | null;
  rawText: string;
  createdAt: string;
}

export interface CoverLetter {
  id: string;
  userId: string;
  resumeId: string;
  jobDescriptionId: string;
  content: string;
  aiProvider: AiProvider;
  cacheKey: string; // hash(resume + jd) — used to avoid regenerating unchanged content
  createdAt: string;
}

export interface InterviewSession {
  id: string;
  userId: string;
  status: InterviewSessionStatus;
  totalQuestions: number;
  currentQuestionIndex: number;
  conversationSummary: string | null; // rolling summary instead of full history
  createdAt: string;
  completedAt: string | null;
}

export interface InterviewAnswer {
  id: string;
  sessionId: string;
  questionId: string;
  questionText: string;
  answerText: string;
  score: number | null;
  feedback: string | null;
  createdAt: string;
}

export interface SalaryCalculationInput {
  grossSalary: number;
  region: string;
  maritalStatus: "single" | "married";
  dependents: number;
}

export interface SalaryCalculationResult {
  gross: number;
  net: number;
  deductions: Record<string, number>;
}

export interface NoticePeriodInput {
  lastWorkingDay: string; // ISO date
  noticePeriodDays: number;
  resignationDate: string; // ISO date
}

export interface NoticePeriodResult {
  effectiveLastDay: string;
  daysRemaining: number;
  isCompliant: boolean;
}

export interface ActivityLog {
  id: string;
  userId: string;
  action: string;
  feature: FeatureKey | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}
