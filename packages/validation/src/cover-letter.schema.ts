import { z } from "zod";

export const generateCoverLetterSchema = z.object({
  resumeId: z.string().min(1),
  jobDescription: z.object({
    title: z.string().min(1),
    company: z.string().optional(),
    rawText: z.string().min(20, "Job description is too short"),
  }),
  tone: z.enum(["formal", "friendly", "confident"]).default("formal"),
});
export type GenerateCoverLetterInput = z.infer<typeof generateCoverLetterSchema>;
