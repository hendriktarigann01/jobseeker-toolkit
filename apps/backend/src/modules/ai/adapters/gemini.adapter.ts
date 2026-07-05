import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { AiProviderError } from "@repo/shared";
import type { AiCompletionRequest, AiCompletionResult, AiPort } from "../ai-port.interface";

@Injectable()
export class GeminiAdapter implements AiPort {
  readonly providerName = "GEMINI";
  private readonly logger = new Logger(GeminiAdapter.name);
  private readonly model = "gemini-1.5-flash";

  constructor(private readonly configService: ConfigService) {}

  async complete(request: AiCompletionRequest): Promise<AiCompletionResult> {
    const apiKey = this.configService.get<string>("GEMINI_API_KEY");
    if (!apiKey) {
      throw new AiProviderError(this.providerName, "Missing GEMINI_API_KEY");
    }

    try {
      const combinedPrompt = request.systemPrompt
        ? `${request.systemPrompt}\n\n${request.prompt}`
        : request.prompt;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: combinedPrompt }] }],
            generationConfig: {
              maxOutputTokens: request.maxTokens ?? 800,
              temperature: request.temperature ?? 0.7,
              ...(request.expectJson ? { responseMimeType: "application/json" } : {}),
            },
          }),
        },
      );

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`Gemini API error (${response.status}): ${errorBody}`);
      }

      const data = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
      };
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

      return {
        text,
        provider: this.providerName,
        model: this.model,
        usage: {
          inputTokens: data.usageMetadata?.promptTokenCount ?? 0,
          outputTokens: data.usageMetadata?.candidatesTokenCount ?? 0,
        },
      };
    } catch (error) {
      this.logger.error(error);
      throw new AiProviderError(this.providerName, error instanceof Error ? error.message : undefined);
    }
  }
}
