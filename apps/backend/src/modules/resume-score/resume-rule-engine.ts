import type { RuleViolation } from "@repo/types";
import { ResumeRuleCode, RESUME_RULE_THRESHOLDS } from "@repo/constants";
import { runRuleChecks, type RuleCheck } from "@repo/shared";

export interface ResumeCheckInput {
  pageCount: number;
  hasPhone: boolean;
  hasEmail: boolean;
  hasProjects: boolean;
  hasAchievements: boolean;
  skillsCount: number;
  isAtsFriendlyFormat: boolean; // e.g. no tables/images detected in parsed layout
}

/**
 * Rule Engine for Resume Score. NO AI here — matches doc section "2. Resume Score":
 * "Rule Engine: Tidak menggunakan AI." All checks below are deterministic.
 */
const resumeRules: RuleCheck<ResumeCheckInput>[] = [
  {
    code: ResumeRuleCode.TOO_LONG,
    evaluate: (input) =>
      input.pageCount > RESUME_RULE_THRESHOLDS.MAX_PAGES
        ? {
            code: ResumeRuleCode.TOO_LONG,
            message: `Resume is ${input.pageCount} pages — recruiters typically prefer ${RESUME_RULE_THRESHOLDS.MAX_PAGES} or fewer.`,
            severity: "warning",
          }
        : null,
  },
  {
    code: ResumeRuleCode.MISSING_PHONE,
    evaluate: (input) =>
      !input.hasPhone
        ? { code: ResumeRuleCode.MISSING_PHONE, message: "No phone number found.", severity: "critical" }
        : null,
  },
  {
    code: ResumeRuleCode.MISSING_EMAIL,
    evaluate: (input) =>
      !input.hasEmail
        ? { code: ResumeRuleCode.MISSING_EMAIL, message: "No email address found.", severity: "critical" }
        : null,
  },
  {
    code: ResumeRuleCode.MISSING_PROJECTS,
    evaluate: (input) =>
      !input.hasProjects
        ? {
            code: ResumeRuleCode.MISSING_PROJECTS,
            message: "No projects section found.",
            severity: "warning",
          }
        : null,
  },
  {
    code: ResumeRuleCode.MISSING_ACHIEVEMENTS,
    evaluate: (input) =>
      !input.hasAchievements
        ? {
            code: ResumeRuleCode.MISSING_ACHIEVEMENTS,
            message: "No quantifiable achievements found.",
            severity: "warning",
          }
        : null,
  },
  {
    code: ResumeRuleCode.INSUFFICIENT_SKILLS,
    evaluate: (input) =>
      input.skillsCount < RESUME_RULE_THRESHOLDS.MIN_SKILLS_COUNT
        ? {
            code: ResumeRuleCode.INSUFFICIENT_SKILLS,
            message: `Only ${input.skillsCount} skills listed — consider adding more relevant skills.`,
            severity: "info",
          }
        : null,
  },
  {
    code: ResumeRuleCode.NOT_ATS_FRIENDLY,
    evaluate: (input) =>
      !input.isAtsFriendlyFormat
        ? {
            code: ResumeRuleCode.NOT_ATS_FRIENDLY,
            message: "Layout may not be ATS-friendly (tables/images detected).",
            severity: "critical",
          }
        : null,
  },
];

export function evaluateResumeRules(input: ResumeCheckInput): RuleViolation[] {
  return runRuleChecks(input, resumeRules);
}

/** Simple deterministic scoring: start at 100, subtract per violation severity. */
export function computeScore(violations: RuleViolation[]): number {
  const penalties: Record<RuleViolation["severity"], number> = {
    critical: 20,
    warning: 10,
    info: 5,
  };
  const totalPenalty = violations.reduce((sum, v) => sum + penalties[v.severity], 0);
  return Math.max(0, 100 - totalPenalty);
}
