import { createHash } from "crypto";

/**
 * Deterministic cache key for AI generations.
 * Used by Cover Letter AI: if resume + job description are unchanged,
 * we return the cached result instead of calling the LLM again.
 */
export function buildAiCacheKey(...parts: string[]): string {
  const normalized = parts.map((p) => p.trim().toLowerCase()).join("::");
  return createHash("sha256").update(normalized).digest("hex");
}
