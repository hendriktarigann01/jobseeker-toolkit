/**
 * Membership tiers as defined in the toolkit spec.
 * Guest = no login required. Free & Premium = registered users.
 */
export enum MembershipTier {
  GUEST = "GUEST",
  FREE = "FREE",
  PREMIUM = "PREMIUM",
}

/**
 * Feature keys used across credit system, rate limiting, and activity logs.
 */
export enum FeatureKey {
  ATS_RESUME_BUILDER = "ATS_RESUME_BUILDER",
  RESUME_SCORE = "RESUME_SCORE",
  COVER_LETTER = "COVER_LETTER",
  CANVA_TO_ATS = "CANVA_TO_ATS",
  INTERVIEW_SIMULATOR = "INTERVIEW_SIMULATOR",
  SALARY_CALCULATOR = "SALARY_CALCULATOR",
  NOTICE_PERIOD_CALCULATOR = "NOTICE_PERIOD_CALCULATOR",
}

/**
 * Supported AI providers behind the Adapter Pattern.
 * Never hardcode a provider directly in feature code — always go through AiService.
 */
export enum AiProvider {
  OPENAI = "OPENAI",
  GEMINI = "GEMINI",
  OPENROUTER = "OPENROUTER",
  LOCAL = "LOCAL", // future
}

/**
 * AI task types — used for prompt selection and cost tracking.
 */
export enum AiTaskType {
  RESUME_FEEDBACK = "RESUME_FEEDBACK",
  RESUME_REWRITE = "RESUME_REWRITE",
  COVER_LETTER_GENERATION = "COVER_LETTER_GENERATION",
  CANVA_LAYOUT_RECOVERY = "CANVA_LAYOUT_RECOVERY",
  INTERVIEW_EVALUATION = "INTERVIEW_EVALUATION",
  INTERVIEW_FOLLOWUP = "INTERVIEW_FOLLOWUP",
}

export enum ResumeTemplateTier {
  FREE = "FREE",
  PREMIUM = "PREMIUM",
}

export enum InterviewSessionStatus {
  IN_PROGRESS = "IN_PROGRESS",
  COMPLETED = "COMPLETED",
  ABANDONED = "ABANDONED",
}

export enum SubscriptionStatus {
  ACTIVE = "ACTIVE",
  CANCELED = "CANCELED",
  EXPIRED = "EXPIRED",
  PAST_DUE = "PAST_DUE",
}

export enum AuthProvider {
  EMAIL = "EMAIL",
  GOOGLE = "GOOGLE",
  LINKEDIN = "LINKEDIN", // future
}
