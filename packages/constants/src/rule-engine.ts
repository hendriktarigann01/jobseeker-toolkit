/**
 * Rule Engine check codes for Resume Score feature.
 * These run WITHOUT AI. AI is only invoked afterward for wording improvement,
 * weakness explanation, and suggestions — never for detecting these issues.
 */
export enum ResumeRuleCode {
  TOO_LONG = "TOO_LONG", // > 2 pages
  MISSING_PHONE = "MISSING_PHONE",
  MISSING_EMAIL = "MISSING_EMAIL",
  MISSING_PROJECTS = "MISSING_PROJECTS",
  MISSING_ACHIEVEMENTS = "MISSING_ACHIEVEMENTS",
  INSUFFICIENT_SKILLS = "INSUFFICIENT_SKILLS",
  NOT_ATS_FRIENDLY = "NOT_ATS_FRIENDLY",
}

export const RESUME_RULE_THRESHOLDS = {
  MAX_PAGES: 2,
  MIN_SKILLS_COUNT: 3,
};
