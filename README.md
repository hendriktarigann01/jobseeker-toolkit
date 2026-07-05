# Job Seeker Toolkit

Monorepo platform for job seekers — ATS resume builder, resume scoring, AI cover letters,
Canva-to-ATS conversion, interview simulator, salary calculator, and notice period calculator.

## AI Cost Strategy

> Jangan gunakan AI jika Rule Engine sudah cukup.

AI is invoked only where reasoning is genuinely required. Every feature module documents its
AI usage level (❌ none / ⚠️ minimal / ✅ high) directly in its service file. See `packages/ai-prompts`
for all prompt templates and `apps/backend/src/modules/ai` for the provider Adapter Pattern.

## Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS v4, Shadcn/UI, Framer Motion,
  React Hook Form + Zod, TanStack Query, Zustand, next-intl (EN/ID)
- **Backend**: NestJS, Prisma ORM, PostgreSQL, Redis, BullMQ, JWT + Google OAuth, Swagger
- **AI**: OpenAI / Gemini / OpenRouter behind an Adapter Pattern (`AiService`)
- **Storage**: Cloudflare R2 / AWS S3 (S3-compatible)
- **Email**: Resend / Brevo
- **Deployment**: Vercel (frontend), Railway/VPS (backend), Supabase/Neon (DB), Upstash (Redis)

## Project Structure

```
apps/
  frontend/   Next.js 15 app
  backend/    NestJS app
packages/
  ui/             Shared UI primitives (shadcn-based)
  types/          Shared TypeScript types & enums
  constants/      Credit costs, plan limits, rule engine thresholds
  utils/          Pure helpers (cache keys, dates, currency)
  config/         Zod-validated env schemas (frontend & backend)
  validation/     Shared Zod schemas (used by RHF on FE, ValidationPipe on BE)
  ai-prompts/     Centralized AI prompt templates per feature
  shared/         Error classes, rule engine base contracts
  eslint-config/  Shared flat ESLint configs
  ts-config/      Shared tsconfig bases
```

## Getting Started

```bash
pnpm install

# Backend
cp apps/backend/.env.example apps/backend/.env
# fill in DATABASE_URL, REDIS_URL, JWT secrets, etc.
pnpm db:generate
pnpm db:migrate
pnpm --filter backend db:seed

# Frontend
cp apps/frontend/.env.example apps/frontend/.env

# Run everything
pnpm dev
```

## Feature Overview

| # | Feature | AI Usage |
|---|---------|----------|
| 1 | ATS Resume Builder | ❌ None |
| 2 | Resume Score | ✅ Minimal (rule engine first, AI feedback opt-in) |
| 3 | Cover Letter AI | ✅ High (cached to avoid redundant calls) |
| 4 | Canva Resume → ATS | ⚠️ Fallback only (parser failure) |
| 5 | Interview Simulator | ⚠️ Very high (rolling conversation summary to save tokens) |
| 6 | Salary Calculator | ❌ None (formula-based) |
| 7 | Notice Period Calculator | ❌ None (date-based) |
