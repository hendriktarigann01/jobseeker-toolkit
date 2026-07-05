import { Global, Module } from "@nestjs/common";
import { AiService } from "./ai.service";
import { OpenAiAdapter } from "./adapters/openai.adapter";
import { GeminiAdapter } from "./adapters/gemini.adapter";
import { OpenRouterAdapter } from "./adapters/openrouter.adapter";

@Global()
@Module({
  providers: [AiService, OpenAiAdapter, GeminiAdapter, OpenRouterAdapter],
  exports: [AiService],
})
export class AiModule {}
