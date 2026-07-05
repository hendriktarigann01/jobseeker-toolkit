/**
 * Cover Letter AI — highest AI usage feature. Always invoked (no rule-engine fallback),
 * but callers MUST check the cache (buildAiCacheKey from @repo/utils) before calling this.
 */

export function buildCoverLetterPrompt(params: {
  resumeSummary: string;
  jobTitle: string;
  companyName?: string;
  jobDescriptionText: string;
  tone: "formal" | "friendly" | "confident";
}): string {
  const { resumeSummary, jobTitle, companyName, jobDescriptionText, tone } = params;

  return `Write a cover letter for the position of "${jobTitle}"${companyName ? ` at ${companyName}` : ""}.

Tone: ${tone}.

Candidate background (from resume):
"""
${resumeSummary}
"""

Job description:
"""
${jobDescriptionText}
"""

Requirements:
- 3-4 paragraphs, no more than 350 words.
- Highlight 2-3 concrete matches between the candidate's background and the job requirements.
- Do not fabricate experience not present in the candidate background.
- End with a professional closing and call to action.
Return only the cover letter body.`;
}
