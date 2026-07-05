import type { RuleViolation } from "@repo/types";

/**
 * Resume Score feature — AI is ONLY invoked here, after the Rule Engine has run.
 * These prompts never re-detect issues; they explain/improve on top of rule output.
 */

export function buildResumeFeedbackPrompt(params: {
  resumeText: string;
  ruleViolations: RuleViolation[];
}): string {
  const { resumeText, ruleViolations } = params;
  const violationsList = ruleViolations.map((v) => `- ${v.message}`).join("\n");

  return `You are a career coach reviewing a resume. The following issues were already detected by an automated rule engine:
${violationsList || "- No rule violations detected."}

Resume content:
"""
${resumeText}
"""

Task:
1. Briefly explain WHY each issue matters to recruiters (max 2 sentences per issue).
2. Suggest one concrete improvement for each issue.
3. Do not repeat the rule engine's detection — assume the user already sees the flagged issues.
Keep the total response under 300 words.`;
}

export function buildResumeRewritePrompt(params: {
  sectionName: string;
  originalText: string;
}): string {
  const { sectionName, originalText } = params;
  return `Rewrite the following resume "${sectionName}" section to be more impactful, concise, and ATS-friendly.
Use strong action verbs and quantify achievements where plausible. Keep the same factual content — do not invent new experience.

Original:
"""
${originalText}
"""

Return only the rewritten text, no explanation.`;
}
