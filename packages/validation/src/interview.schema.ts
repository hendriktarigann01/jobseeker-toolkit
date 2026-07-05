import { z } from "zod";

export const startInterviewSchema = z.object({
  category: z.string().min(1), // e.g. "frontend", "backend", "behavioral"
  questionCount: z.number().int().min(1).max(30),
});
export type StartInterviewInput = z.infer<typeof startInterviewSchema>;

export const submitAnswerSchema = z.object({
  sessionId: z.string().min(1),
  questionId: z.string().min(1),
  answerText: z.string().min(1).max(5000),
});
export type SubmitAnswerInput = z.infer<typeof submitAnswerSchema>;
