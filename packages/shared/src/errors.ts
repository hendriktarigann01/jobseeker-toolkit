/**
 * Domain-level error classes — thrown by services, mapped to HTTP responses
 * by NestJS exception filters, and safely serialized to ApiErrorResponse on the frontend.
 */

export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode: number = 400,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class InsufficientCreditsError extends AppError {
  constructor(required: number, available: number) {
    super(
      `Insufficient credits: required ${required}, available ${available}`,
      "INSUFFICIENT_CREDITS",
      402,
    );
  }
}

export class PlanLimitExceededError extends AppError {
  constructor(feature: string) {
    super(`Plan limit exceeded for feature: ${feature}`, "PLAN_LIMIT_EXCEEDED", 403);
  }
}

export class AiProviderError extends AppError {
  constructor(provider: string, cause?: string) {
    super(`AI provider "${provider}" failed${cause ? `: ${cause}` : ""}`, "AI_PROVIDER_ERROR", 502);
  }
}

export class ResumeParsingError extends AppError {
  constructor(cause?: string) {
    super(`Failed to parse resume${cause ? `: ${cause}` : ""}`, "RESUME_PARSING_ERROR", 422);
  }
}
