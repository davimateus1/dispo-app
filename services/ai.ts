import {
  getAI,
  getGenerativeModel,
  GoogleAIBackend,
  Schema,
} from "firebase/ai";
import type { CustomHabit, EnergyEntry, Focus, HabitChecklist } from "@/types";
import app from "@/firebase/config";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AuthService } from "@/services/auth";
import {
  habitImpacts,
  periodAverages,
  weekdayAverages,
} from "@/utils/patterns";

// Gemini via Firebase AI Logic: requests go through the Firebase project,
// so no Gemini API key ships inside the APK.
const ai = getAI(app, { backend: new GoogleAIBackend() });
// First that answers wins; 2.5 was retired for new projects.
const MODELS = ["gemini-3.5-flash", "gemini-3.5-flash-lite"];

export interface CoachReport {
  headline: string;
  patterns: string[];
  plan: { morning: string; afternoon: string; night: string };
}

const reportSchema = Schema.object({
  properties: {
    headline: Schema.string(),
    patterns: Schema.array({ items: Schema.string() }),
    plan: Schema.object({
      properties: {
        morning: Schema.string(),
        afternoon: Schema.string(),
        night: Schema.string(),
      },
    }),
  },
});

const LANGUAGES: Record<string, string> = {
  pt: "Brazilian Portuguese",
  en: "English",
  es: "Spanish",
};
const FOCUS: Record<Focus, string> = {
  sleep: "sleeping better and waking up rested",
  focus: "sharper focus and productivity",
  stress: "less stress and anxiety, feeling calmer",
  fitness: "energy for training and physical activity",
  balance: "overall balance and well-being",
};
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MIN_ENTRIES = 7;
const RETRY_DELAY = 1000 * 60 * 5;

let cache: { key: string; report: CoachReport; at?: number } | null = null;
// The report is also kept on the device: reopening the app must not spend AI quota
// when nothing changed (the free Gemini tier has a small daily limit per project).
const reportKey = () => `@dispo_coach_report:${AuthService.getCurrentUser()?.uid ?? "anon"}`;
let lastFailedAt = 0;

function buildContext(
  entries: EnergyEntry[],
  habits: HabitChecklist[],
  language: string,
  goal?: number,
  focus?: Focus,
  custom: CustomHabit[] = []
) {
  const periods = periodAverages(entries);
  const weekdays = weekdayAverages(entries)
    .map((avg, i) => (avg === null ? null : `${WEEKDAYS[i]} ${avg}`))
    .filter(Boolean)
    .join(", ");
  const impacts = habitImpacts(entries, habits, custom)
    .map(
      (h) =>
        `${h.label ? `"${h.label}" (user-created habit)` : h.habit}: ${h.withAvg} on ${h.daysWith} days with it vs ${h.withoutAvg} on ${h.daysWithout} days without (delta ${h.delta})`
    )
    .join("\n");
  const recent = [...entries]
    .sort((a, b) => a.timestamp - b.timestamp)
    .slice(-21)
    .map(
      (e) =>
        `${e.date} ${e.period}: ${e.score}${e.comment ? ` — "${e.comment.trim()}"` : ""}`
    )
    .join("\n");

  return `You are the coach inside Dispo, an app where people log their energy (0-10) in the morning, afternoon and night, and tick daily habits.
Write in ${LANGUAGES[language] ?? LANGUAGES.pt}. Be warm, specific and brief. Address the user directly.

The statistics below were computed by the app and are correct. Use them; do not recompute or invent numbers.
Only claim a pattern the data supports. With little data, say what to keep logging instead of guessing.
You are not a doctor: never diagnose. If energy stays very low for many days, gently suggest talking to a health professional.

Average energy by period: morning ${periods.morning ?? "n/a"}, afternoon ${periods.afternoon ?? "n/a"}, night ${periods.night ?? "n/a"}
Average energy by weekday: ${weekdays || "not enough data"}
Habit impact (energy on days with vs without the habit):
${impacts || "not enough habit data yet"}
${goal ? `User's energy goal: ${goal}` : ""}
${focus ? `User's main focus: ${FOCUS[focus]}. Frame your advice around it when the data allows.` : ""}

Recent check-ins (with the user's notes):
${recent}`;
}

function buildPrompt(...args: Parameters<typeof buildContext>) {
  return `${buildContext(...args)}

Return JSON:
- headline: one sentence (max 120 chars) with the single most useful insight right now.
- patterns: 2 to 3 short findings, each citing the numbers above.
- plan: one concrete, small action for each period of tomorrow (morning, afternoon, night), based on the patterns.`;
}

export type ChatMessage = { role: "user" | "model"; text: string };

export const AiService = {
  /**
   * One coach reply in a free conversation, grounded on the same app-computed stats.
   * Throws when AI is unavailable so the UI can show it.
   */
  async chat(
    history: ChatMessage[],
    message: string,
    data: { entries: EnergyEntry[]; habits: HabitChecklist[]; language: string; goal?: number; focus?: Focus; custom?: CustomHabit[] }
  ): Promise<string> {
    const systemInstruction = `${buildContext(data.entries, data.habits, data.language, data.goal, data.focus, data.custom)}

This is a chat. Answer the user's question in 2 to 5 short sentences, citing their numbers when relevant.
Plain text only, no markdown. If the question is unrelated to energy, habits, routine or well-being, steer back kindly.`;
    let lastError: unknown;
    for (const model of MODELS) {
      try {
        const chat = getGenerativeModel(ai, { model, systemInstruction }).startChat({
          // Keep the prompt small: the last 20 turns are plenty of context.
          history: history.slice(-20).map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
        });
        const reply = (await chat.sendMessage(message)).response.text().trim();
        if (reply) return reply;
      } catch (error) {
        lastError = error;
        console.warn(`Gemini chat (${model}) falhou:`, error);
      }
    }
    throw lastError ?? new Error("empty reply");
  },

  /** Structured coach report, or null when AI is unavailable / data is too thin. */
  async getCoachReport(
    entries: EnergyEntry[],
    habits: HabitChecklist[],
    language: string = "pt",
    goal?: number,
    focus?: Focus,
    custom: CustomHabit[] = [],
    /** Free plan: keep the last report this long even if the data changed (weekly coach). */
    refreshEveryMs = 0
  ): Promise<CoachReport | null> {
    if (entries.length < MIN_ENTRIES) return null;

    const last = entries.reduce((m, e) => Math.max(m, e.timestamp), 0);
    const owner = `${AuthService.getCurrentUser()?.uid ?? "anon"}|${language}|`;
    const key = `${owner}${entries.length}|${last}|${habits.length}|${goal}|${focus}|${custom.map((c) => c.id).join()}`;
    // A kept report only counts for the same account (another person may sign in without the app
    // restarting) and language (the weekly report would stay in the old one for days).
    const usable = (c: typeof cache) => !!c && c.key.startsWith(owner);
    const fresh = (c: typeof cache) =>
      usable(c) && (c!.key === key || (refreshEveryMs > 0 && Date.now() - (c!.at ?? 0) < refreshEveryMs));
    if (fresh(cache)) return cache!.report;
    try {
      const saved = JSON.parse((await AsyncStorage.getItem(reportKey())) ?? "null");
      if (fresh(saved)) {
        cache = saved;
        return saved.report;
      }
    } catch {}
    if (Date.now() - lastFailedAt < RETRY_DELAY) return usable(cache) ? cache!.report : null;

    const prompt = buildPrompt(entries, habits, language, goal, focus, custom);

    for (const model of MODELS) {
      try {
        const result = await getGenerativeModel(ai, {
          model,
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: reportSchema,
          },
        }).generateContent(prompt);
        const report = JSON.parse(result.response.text()) as CoachReport;
        if (report.headline && report.patterns?.length && report.plan) {
          cache = { key, report, at: Date.now() };
          lastFailedAt = 0;
          AsyncStorage.setItem(reportKey(), JSON.stringify(cache)).catch(() => {});
          return report;
        }
      } catch (error) {
        console.warn(`Gemini (${model}) falhou:`, error);
      }
    }

    lastFailedAt = Date.now();
    return usable(cache) ? cache!.report : null;
  },
};
