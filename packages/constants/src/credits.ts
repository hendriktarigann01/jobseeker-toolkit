import { FeatureKey } from "@repo/types";

/**
 * Credit cost per AI-invoking action.
 * Features with 0 cost never touch the credit system (Rule Engine only).
 */
export const CREDIT_COSTS = {
  COVER_LETTER_GENERATE: 5,
  RESUME_REWRITE: 5,
  RESUME_IMPROVEMENT: 5,
  INTERVIEW_EVALUATION_PER_QUESTION: 2,
} as const satisfies Record<string, number>;

export type CreditCostKey = keyof typeof CREDIT_COSTS;

/** Starting credit balance granted to a new Free-tier user. */
export const DEFAULT_STARTING_CREDITS = 100;

/**
 * Features that are pure Rule Engine / formula-based and must NEVER call an AI provider.
 * Kept here so both frontend and backend agree on the "no-AI" boundary.
 */
export const NO_AI_FEATURES: FeatureKey[] = [
  FeatureKey.ATS_RESUME_BUILDER,
  FeatureKey.SALARY_CALCULATOR,
  FeatureKey.NOTICE_PERIOD_CALCULATOR,
];
