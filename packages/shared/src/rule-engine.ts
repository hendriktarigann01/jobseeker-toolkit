import type { RuleViolation } from "@repo/types";

/**
 * Base contract for Rule Engine checks used across features
 * (Resume Score, Canva-to-ATS pre-checks, etc).
 * Each rule is a pure function: input -> violation | null. No AI involved.
 */
export interface RuleCheck<TInput> {
  code: string;
  evaluate: (input: TInput) => RuleViolation | null;
}

export function runRuleChecks<TInput>(
  input: TInput,
  rules: RuleCheck<TInput>[],
): RuleViolation[] {
  const violations: RuleViolation[] = [];
  for (const rule of rules) {
    const result = rule.evaluate(input);
    if (result) violations.push(result);
  }
  return violations;
}

/**
 * Decides whether AI should be invoked at all, given rule engine output.
 * Central place to enforce "Rule Engine first, AI only if needed" policy.
 */
export function shouldInvokeAi(params: {
  violations: RuleViolation[];
  userRequestedAiHelp: boolean;
}): boolean {
  // Rule Engine output alone is never a reason to call AI —
  // AI is only invoked when the user explicitly asks for wording help / suggestions.
  return params.userRequestedAiHelp;
}
