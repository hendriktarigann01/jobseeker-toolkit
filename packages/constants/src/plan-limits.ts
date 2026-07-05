import { MembershipTier } from "@repo/types";

export interface PlanLimits {
  resumeTemplates: number | "unlimited";
  resumeUploadsPerMonth: number | "unlimited";
  coverLettersPerMonth: number | "unlimited";
  canvaConvertsPerMonth: number | "unlimited";
  interviewSessions: number | "unlimited";
  interviewQuestionsPerSession: number;
  exportDocx: boolean;
  cloudStorage: boolean;
  multiResume: boolean;
  aiSuggestions: boolean;
}

export const PLAN_LIMITS: Record<MembershipTier, PlanLimits> = {
  [MembershipTier.GUEST]: {
    resumeTemplates: 0,
    resumeUploadsPerMonth: 0,
    coverLettersPerMonth: 0,
    canvaConvertsPerMonth: 0,
    interviewSessions: 0,
    interviewQuestionsPerSession: 0,
    exportDocx: false,
    cloudStorage: false,
    multiResume: false,
    aiSuggestions: false,
  },
  [MembershipTier.FREE]: {
    resumeTemplates: 3,
    resumeUploadsPerMonth: 3,
    coverLettersPerMonth: 2,
    canvaConvertsPerMonth: 1,
    interviewSessions: 1,
    interviewQuestionsPerSession: 5,
    exportDocx: false,
    cloudStorage: false,
    multiResume: false,
    aiSuggestions: false,
  },
  [MembershipTier.PREMIUM]: {
    resumeTemplates: "unlimited",
    resumeUploadsPerMonth: "unlimited",
    coverLettersPerMonth: 50,
    canvaConvertsPerMonth: "unlimited",
    interviewSessions: "unlimited",
    interviewQuestionsPerSession: 30,
    exportDocx: true,
    cloudStorage: true,
    multiResume: true,
    aiSuggestions: true,
  },
};

/** Features accessible without authentication. */
export const GUEST_ACCESSIBLE_FEATURES = [
  "ATS_RESUME_BUILDER",
  "SALARY_CALCULATOR",
  "NOTICE_PERIOD_CALCULATOR",
] as const;
