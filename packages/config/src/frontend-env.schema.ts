import { z } from "zod";

/**
 * Frontend (Next.js) environment schema.
 * Only NEXT_PUBLIC_* vars are exposed to the browser — keep secrets out of this file.
 */
export const frontendEnvSchema = z.object({
  NEXT_PUBLIC_API_URL: z.string().url(),
  NEXT_PUBLIC_APP_URL: z.string().url(),
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: z.string().optional(),
});

export type FrontendEnv = z.infer<typeof frontendEnvSchema>;
