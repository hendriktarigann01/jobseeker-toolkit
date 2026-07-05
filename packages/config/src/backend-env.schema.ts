import { z } from "zod";

/**
 * Backend (NestJS) environment schema.
 * Validated at boot via ConfigModule — app should fail fast if misconfigured.
 */
export const backendEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(4000),

  // Database
  DATABASE_URL: z.string().url(),

  // Redis
  REDIS_URL: z.string().url(),

  // Auth
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),

  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GOOGLE_CALLBACK_URL: z.string().url().optional(),

  // AI Providers — Adapter Pattern picks based on this
  AI_DEFAULT_PROVIDER: z.enum(["OPENAI", "GEMINI", "OPENROUTER", "LOCAL"]).default("OPENAI"),
  OPENAI_API_KEY: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),
  OPENROUTER_API_KEY: z.string().optional(),

  // Storage (R2 or S3 — same interface)
  STORAGE_PROVIDER: z.enum(["R2", "S3"]).default("R2"),
  STORAGE_BUCKET: z.string().min(1),
  STORAGE_ACCESS_KEY_ID: z.string().min(1),
  STORAGE_SECRET_ACCESS_KEY: z.string().min(1),
  STORAGE_ENDPOINT: z.string().url().optional(), // required for R2
  STORAGE_REGION: z.string().default("auto"),
  STORAGE_PUBLIC_URL: z.string().url(),

  // Email
  EMAIL_PROVIDER: z.enum(["RESEND", "BREVO"]).default("RESEND"),
  RESEND_API_KEY: z.string().optional(),
  BREVO_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().email(),

  // App
  FRONTEND_URL: z.string().url(),
  CORS_ORIGINS: z.string().default(""), // comma-separated
});

export type BackendEnv = z.infer<typeof backendEnvSchema>;
