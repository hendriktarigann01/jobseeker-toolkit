/**
 * Canva Resume -> ATS — AI is a FALLBACK ONLY.
 * Only call this when the PDF parser fails to extract clean text/sections
 * (messy layout, OCR failure, unrecognizable sections). If parsing succeeds, skip AI entirely.
 */

export function buildLayoutRecoveryPrompt(params: { rawExtractedText: string }): string {
  const { rawExtractedText } = params;
  return `The following text was extracted from a resume PDF, but the layout parsing failed to
identify clear sections (this may be a Canva-designed resume with unusual formatting).

Raw extracted text:
"""
${rawExtractedText}
"""

Task: Reconstruct the resume into these sections if present: Full Name, Contact Info, Summary,
Skills, Experience, Education, Projects. Return the result as JSON with keys:
fullName, email, phone, summary, skills (array), experience (array of {company, role, dates, description}),
education (array of {institution, degree, dates}), projects (array of {name, description}).
If a section is not present in the text, return an empty value for it. Do not invent information.`;
}
