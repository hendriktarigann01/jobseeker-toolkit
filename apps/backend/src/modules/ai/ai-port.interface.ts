/**
 * Adapter Pattern for AI providers — per doc: "Jangan hardcode provider. Gunakan Adapter Pattern."
 * Every provider (OpenAI, Gemini, OpenRouter, Local) implements this same interface.
 * Business logic (resume score, cover letter, interview eval) depends only on AiPort,
 * never on a specific provider SDK.
 */
export interface AiCompletionRequest {
  prompt: string;
  systemPrompt?: string;
  maxTokens?: number;
  temperature?: number;
  /** When true, caller expects a JSON string back and may parse it directly. */
  expectJson?: boolean;
}

export interface AiCompletionResult {
  text: string;
  provider: string;
  model: string;
  usage?: {
    inputTokens: number;
    outputTokens: number;
  };
}

export interface AiPort {
  readonly providerName: string;
  complete(request: AiCompletionRequest): Promise<AiCompletionResult>;
}
