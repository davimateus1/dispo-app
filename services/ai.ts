import Constants from "expo-constants";
import type { EnergyEntry } from "@/types";
import type { TFunction } from "i18next";
import { InsightsGenerator } from "@/utils/insights";

const CACHE_DURATION = 1000 * 60 * 60 * 2;

let cachedTips: { tips: string[]; language: string } | null = null;
let cacheTimestamp = 0;
let lastFailedAt = 0;
const RETRY_DELAY = 1000 * 60 * 5;

const getApiKey = () =>
  Constants.expoConfig?.extra?.geminiKey ?? process.env.EXPO_PUBLIC_GEMINI_KEY;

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
  async getEnergyTips(
    entries: EnergyEntry[],
    language: string = "pt",
    t?: TFunction,
  ): Promise<string[]> {
    const now = Date.now();

    if (
      cachedTips &&
      cachedTips.language === language &&
      now - cacheTimestamp < CACHE_DURATION
    ) {
      return cachedTips.tips;
    }

    if (now - lastFailedAt < RETRY_DELAY) {
      return (
        cachedTips?.tips ||
        (t ? InsightsGenerator.generateTips(entries, t) : [])
      );
    }

    const apiKey = getApiKey();
    if (!apiKey) {
      return t ? InsightsGenerator.generateTips(entries, t) : [];
    }

    try {
      const modelsToTry = [
        "gemini-2.5-flash",
        "gemini-2.0-flash",
        "gemini-flash-latest",
      ];

      const languageInstructions = {
        pt: "Você é um coach de bem-estar brasileiro. Use português claro e direto.",
        en: "You are a wellness coach. Use clear and direct English.",
        es: "Eres un coach de bienestar. Usa español claro y directo.",
      };

      const instruction =
        languageInstructions[language as keyof typeof languageInstructions] ||
        languageInstructions.pt;

      const prompt = `${instruction}

${buildUserMessage(entries)}

Baseado no histórico acima, gere até 3 dicas personalizadas, curtas e acionáveis para melhorar os níveis de energia. 
Considere horários, variações e notas do usuário.
Formate como lista simples, uma dica por linha, sem numeração ou marcadores.`;

      let lastError: any = null;

      try {
        const { GoogleGenerativeAI } = await import("@google/generative-ai");
        const genAI = new GoogleGenerativeAI(apiKey);

        for (const modelName of modelsToTry) {
          try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent(prompt);
            const content = result?.response?.text?.() || "";
            const tips = sanitizeTips(content).slice(0, 3);

            if (tips.length > 0) {
              cachedTips = { tips, language };
              cacheTimestamp = now;
              lastFailedAt = 0;
              console.log(`✅ Dicas geradas (SDK) com modelo: ${modelName}`);
              return tips;
            }
          } catch (sdkError) {
            lastError = sdkError;
            continue;
          }
        }
      } catch (importError) {
        lastError = importError;
      }

      for (const modelName of modelsToTry) {
        try {
          const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                contents: [
                  {
                    parts: [{ text: prompt }],
                  },
                ],
              }),
            },
          );

          if (response.ok) {
            const data = await response.json();
            const content =
              data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
            const tips = sanitizeTips(content).slice(0, 3);

            if (tips.length > 0) {
              cachedTips = { tips, language };
              cacheTimestamp = now;
              lastFailedAt = 0;
              console.log(`✅ Dicas geradas (REST) com modelo: ${modelName}`);
              return tips;
            }
          } else {
            lastError = new Error(`${modelName}: ${response.status}`);
          }
        } catch (restError) {
          lastError = restError;
          continue;
        }
      }

      console.warn(
        "⚠️ Nenhum modelo Gemini disponível, usando insights locais",
      );
      return t ? InsightsGenerator.generateTips(entries, t) : [];
    } catch (error) {
      console.error("❌ Erro ao gerar dicas com Gemini:", error);
      return (
        cachedTips?.tips ||
        (t ? InsightsGenerator.generateTips(entries, t) : [])
      );
    }
  },
};
