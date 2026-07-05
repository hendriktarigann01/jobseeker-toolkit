/**
 * Interview Simulator — most expensive feature. Question bank is pre-authored (no AI).
 * AI is used only to: read the answer, score it, give feedback, and generate a follow-up.
 * IMPORTANT: pass `conversationSummary` (rolling summary), NOT the full chat history,
 * to keep token usage bounded across a long session.
 */

export function buildInterviewEvaluationPrompt(params: {
  questionText: string;
  answerText: string;
  conversationSummary: string | null;
}): string {
  const { questionText, answerText, conversationSummary } = params;

  return `You are an interview evaluator.
${conversationSummary ? `Summary of the interview so far:\n"""\n${conversationSummary}\n"""\n` : ""}
Current question: "${questionText}"
Candidate's answer: "${answerText}"

Task:
1. Score the answer from 0-10 based on clarity, relevance, and depth.
2. Give feedback in 2-3 sentences (constructive, specific).
3. Suggest ONE natural follow-up question based on this answer.

Respond as JSON: { "score": number, "feedback": string, "followUpQuestion": string }`;
}

export function buildConversationSummaryUpdatePrompt(params: {
  previousSummary: string | null;
  latestQuestion: string;
  latestAnswer: string;
}): string {
  const { previousSummary, latestQuestion, latestAnswer } = params;
  return `Update the running interview summary with the latest exchange. Keep it under 150 words,
focused on key strengths/weaknesses observed so far, not verbatim transcript.

Previous summary:
"""
${previousSummary ?? "(none yet)"}
"""

Latest question: "${latestQuestion}"
Latest answer: "${latestAnswer}"

Return only the updated summary text.`;
}
