import { z } from "zod";

export const salaryCalculationSchema = z.object({
  grossSalary: z.number().positive(),
  region: z.string().min(1),
  maritalStatus: z.enum(["single", "married"]),
  dependents: z.number().int().min(0).max(10).default(0),
});
export type SalaryCalculationInputSchema = z.infer<typeof salaryCalculationSchema>;

export const noticePeriodSchema = z.object({
  resignationDate: z.string().date(),
  noticePeriodDays: z.number().int().min(0).max(180),
});
export type NoticePeriodInputSchema = z.infer<typeof noticePeriodSchema>;
