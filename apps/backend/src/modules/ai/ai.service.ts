import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { AiProviderError } from "@repo/shared";
import type { AiCompletionRequest, AiCompletionResult, AiPort } from "./ai-port.interface";
import { OpenAiAdapter } from "./adapters/openai.adapter";
import { GeminiAdapter } from "./adapters/gemini.adapter";
import { OpenRouterAdapter } from "./adapters/openrouter.adapter";

/**
 * Facade over all AI adapters. Feature modules (resume-score, cover-letter, interview)
 * depend only on this service — never on a specific provider SDK.
 *
 * Provider selection order:
 * 1. Explicit `provider` argument (e.g. user selected a specific provider)
 * 2. AI_DEFAULT_PROVIDER from env
 */
@Injectable()
export class AiService {
  private readonly adapters: Record<string, AiPort>;

  constructor(
    private readonly configService: ConfigService,
    openAiAdapter: OpenAiAdapter,
    geminiAdapter: GeminiAdapter,
    openRouterAdapter: OpenRouterAdapter,
  ) {
    this.adapters = {
      OPENAI: openAiAdapter,
      GEMINI: geminiAdapter,
      OPENROUTER: openRouterAdapter,
    };
  }

  async complete(request: AiCompletionRequest, provider?: string): Promise<AiCompletionResult> {
    const selected = provider ?? this.configService.get<string>("AI_DEFAULT_PROVIDER") ?? "OPENAI";
    const adapter = this.adapters[selected];

    if (!adapter) {
      throw new AiProviderError(selected, "Unknown or unconfigured provider");
    }

    return adapter.complete(request);
  }
}
