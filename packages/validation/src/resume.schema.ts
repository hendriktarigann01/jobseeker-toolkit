import { z } from "zod";

export const resumeExperienceSchema = z.object({
  company: z.string().min(1),
  role: z.string().min(1),
  startDate: z.string(),
  endDate: z.string().nullable(),
  description: z.string().max(2000),
});

export const resumeEducationSchema = z.object({
  institution: z.string().min(1),
  degree: z.string().min(1),
  startDate: z.string(),
  endDate: z.string().nullable(),
});

export const resumeProjectSchema = z.object({
  name: z.string().min(1),
  description: z.string().max(1000),
  link: z.string().url().optional(),
});

export const createResumeSchema = z.object({
  title: z.string().min(1).max(200),
  templateId: z.string().min(1),
  data: z.object({
    fullName: z.string().min(1),
    email: z.string().email(),
    phone: z.string().min(1),
    summary: z.string().max(1000).optional(),
    skills: z.array(z.string()).default([]),
    experience: z.array(resumeExperienceSchema).default([]),
    education: z.array(resumeEducationSchema).default([]),
    projects: z.array(resumeProjectSchema).default([]),
  }),
});
export type CreateResumeInput = z.infer<typeof createResumeSchema>;

export const updateResumeSchema = createResumeSchema.partial();
export type UpdateResumeInput = z.infer<typeof updateResumeSchema>;
