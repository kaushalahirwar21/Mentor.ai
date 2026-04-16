import { getOpenAIClient } from "@/lib/openai";
import { buildChatInstructions, buildSystemPrompt } from "@/lib/ai/prompts";
import { analyzeToneMirror } from "@/lib/ai/tone-mirror";
import { demoMemories } from "@/lib/mock-data";
import { selectBestModel, getFallbackModels } from "@/lib/ai/model-router";
import type { ChatRequestContext } from "@/lib/types";

const EMERGENCY_RESPONSE = {
  reply:
    "Samajh sakta hoon bhai, thoda heavy lag raha hai. Chalo ek practical step se start karte hain.",
  selectedModel: "fallback-emergency",
  tone: "warm_friend" as const,
  analysis: {
    language: "english" as const,
    tone: "warm_friend" as const,
    emotionalIntensity: 45,
  },
  fallbackUsed: true,
};

function createAbortController(timeoutMs: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  return {
    controller,
    clear: () => clearTimeout(timer),
  };
}

export async function generateMentorReply(message: string, context: ChatRequestContext) {
  console.log("DEBUG: Input message:", message);
  const analysis = analyzeToneMirror(message);
  const client = getOpenAIClient();

  if (!client) {
    console.log("DEBUG: No OpenAI client, using emergency response");
    return EMERGENCY_RESPONSE;
  }

  const primaryModel = selectBestModel(message, analysis);
  const fallbackModels = getFallbackModels(primaryModel);
  const candidates = [primaryModel, ...fallbackModels];

  console.log("DEBUG: Selected primary model:", primaryModel);
  console.log("DEBUG: Fallback models:", fallbackModels);

  const extractResponseText = (completion: any) => {
    // Standard OpenAI format first
    if (completion?.choices?.[0]?.message?.content) {
      return completion.choices[0].message.content.trim();
    }

    // Fallback to other formats if needed
    if (typeof completion.output_text === "string" && completion.output_text.trim()) {
      return completion.output_text.trim();
    }

    if (Array.isArray(completion.output)) {
      for (const item of completion.output) {
        if (item?.type === "output_text" && typeof item.content?.[0]?.text === "string") {
          return item.content[0].text.trim();
        }
        if (item?.type === "message" && Array.isArray(item.content)) {
          const textBlock = item.content.find((block: any) => block?.type === "output_text");
          if (textBlock?.content?.[0]?.text) return textBlock.content[0].text.trim();
        }
      }
    }

    if (typeof completion.output === "string" && completion.output.trim()) {
      return completion.output.trim();
    }

    return "";
  };

  for (const model of candidates) {
    console.log("DEBUG: Trying model", model);
    try {
      const { controller, clear } = createAbortController(10000);
      const completion = await client.chat.completions.create({
        model,
        messages: [
          {
            role: "system",
            content: buildSystemPrompt(context, demoMemories),
          },
          {
            role: "user",
            content: buildChatInstructions(message, analysis, context),
          },
        ],
      }, {
        signal: controller.signal,
      });

      clear();
      const reply = extractResponseText(completion);
      console.log("DEBUG: Raw completion keys:", Object.keys(completion));
      console.log("DEBUG: Extracted reply:", reply ? reply.substring(0, 100) + "..." : "EMPTY");

      if (!reply) {
        console.error("OpenRouter returned no text", { model });
        continue;
      }

      console.log("DEBUG: Success with model", model);
      return {
        reply,
        selectedModel: model,
        tone: analysis.tone,
        analysis,
        fallbackUsed: model !== primaryModel,
      };
    } catch (error) {
      console.error("OpenRouter request failed", { model, error: (error as Error).message });
      continue;
    }
  }

  console.log("DEBUG: All models failed, using emergency response");
  return EMERGENCY_RESPONSE;
}
