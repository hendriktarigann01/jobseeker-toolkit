import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { AiProviderError } from "@repo/shared";
import type { AiCompletionRequest, AiCompletionResult, AiPort } from "../ai-port.interface";

@Injectable()
export class OpenRouterAdapter implements AiPort {
  readonly providerName = "OPENROUTER";
  private readonly logger = new Logger(OpenRouterAdapter.name);
  private readonly model = "meta-llama/llama-3.1-8b-instruct";

  constructor(private readonly configService: ConfigService) {}

  async complete(request: AiCompletionRequest): Promise<AiCompletionResult> {
    const apiKey = this.configService.get<string>("OPENROUTER_API_KEY");
    if (!apiKey) {
      throw new AiProviderError(this.providerName, "Missing OPENROUTER_API_KEY");
    }

    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            ...(request.systemPrompt
              ? [{ role: "system", content: request.systemPrompt }]
              : []),
            { role: "user", content: request.prompt },
          ],
          max_tokens: request.maxTokens ?? 800,
          temperature: request.temperature ?? 0.7,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`OpenRouter API error (${response.status}): ${errorBody}`);
      }

      const data = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
        usage?: { prompt_tokens?: number; completion_tokens?: number };
      };
      const text = data.choices?.[0]?.message?.content ?? "";

      return {
        text,
        provider: this.providerName,
        model: this.model,
        usage: {
          inputTokens: data.usage?.prompt_tokens ?? 0,
          outputTokens: data.usage?.completion_tokens ?? 0,
        },
      };
    } catch (error) {
      this.logger.error(error);
      throw new AiProviderError(this.providerName, error instanceof Error ? error.message : undefined);
    }
  }
}
