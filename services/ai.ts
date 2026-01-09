import Constants from "expo-constants";
import type { EnergyEntry } from "@/types";
import { InsightsGenerator } from "@/utils/insights";

const CACHE_DURATION = 1000 * 60 * 60 * 2;

let cachedTips: string[] | null = null;
let cacheTimestamp = 0;
let lastFailedAt = 0;
const RETRY_DELAY = 1000 * 60 * 5;

const getApiKey = () =>
  Constants.expoConfig?.extra?.openAIKey ?? process.env.EXPO_PUBLIC_OPENAI_KEY;

const sanitizeTips = (content: string) => {
  return content
    .split(/\n+/)
    .map((line) => line.replace(/^[-*]\s*/, "").trim())
    .filter(Boolean);
};

const buildUserMessage = (entries: EnergyEntry[]) => {
  if (!entries.length) return "Sem registros ainda.";

  const recent = entries.slice(-14).map((entry) => {
    const date = entry.date;
    return `${date} | periodo: ${entry.period} | nota: ${
      entry.score
    } | notas: ${entry.comment?.trim() || "sem notas"}`;
  });

  return `Historico recente:\n${recent.join("\n")}`;
};

export const AiService = {
  async getEnergyTips(entries: EnergyEntry[]): Promise<string[]> {
    const now = Date.now();

    if (cachedTips && now - cacheTimestamp < CACHE_DURATION) {
      return cachedTips;
    }

    if (now - lastFailedAt < RETRY_DELAY) {
      return cachedTips || InsightsGenerator.generateTips(entries);
    }

    const apiKey = getApiKey();
    if (!apiKey) {
      return InsightsGenerator.generateTips(entries);
    }

    try {
      const response = await fetch(
        "https://api.openai.com/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            temperature: 0.7,
            max_tokens: 220,
            messages: [
              {
                role: "system",
                content:
                  "Voce e um coach de bem-estar brasileiro. Gere dicas curtas, praticas e acionaveis, no maximo 3 itens, sem repetir ideias. Use portugues claro e direto.",
              },
              {
                role: "user",
                content: `${buildUserMessage(
                  entries
                )}\nGere ate 3 dicas personalizadas considerando horarios, variacoes e notas.`,
              },
            ],
          }),
        }
      );

      if (!response.ok) {
        if (response.status === 429) {
          lastFailedAt = now;
          console.warn(
            "OpenAI rate limit - aguardando 5 min antes de nova tentativa"
          );
        }
        throw new Error(`IA request failed: ${response.status}`);
      }

      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content || "";
      const tips = sanitizeTips(content).slice(0, 3);

      if (tips.length === 0) {
        return InsightsGenerator.generateTips(entries);
      }

      cachedTips = tips;
      cacheTimestamp = now;
      lastFailedAt = 0;

      return tips;
    } catch (error) {
      console.warn("AI tips fallback:", error);
      return cachedTips || InsightsGenerator.generateTips(entries);
    }
  },
};
