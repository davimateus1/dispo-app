import * as Notifications from "expo-notifications";
import i18n from "@/config/i18n";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AuthService } from "@/services/auth";
import type { UserSettings } from "@/types";

// Every scheduled notification has a fixed identifier: rescheduling one kind
// replaces only that kind, and never wipes the others.
const PERIODS = ["morning", "afternoon", "night"] as const;
const REMINDER_IDS = PERIODS.map((p) => `reminder-${p}`);
const STREAK_ALERT_IDS = [21, 22, 23].map((h) => `streak-alert-${h}`);
export const WEEKLY_REPORT_ID = "weekly-report";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

type Plan = Record<(typeof PERIODS)[number], string>;
const PLAN_MAX_AGE = 36 * 3600_000; // an old plan would just repeat; fall back to the default text
const planKey = () => `@dispo_coach_plan:${AuthService.getCurrentUser()?.uid ?? "anon"}`;

async function freshPlan(): Promise<Plan | null> {
  try {
    const saved = JSON.parse((await AsyncStorage.getItem(planKey())) ?? "null");
    return saved && Date.now() - saved.at < PLAN_MAX_AGE ? saved.plan : null;
  } catch {
    return null;
  }
}

const cancel = (ids: string[]) =>
  Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => {})));

let queue: Promise<void> = Promise.resolve();

async function scheduleReminders(settings: UserSettings): Promise<void> {
  try {
    // Also drops leftovers with random ids scheduled by app versions before 2.0.
    const known = new Set([...REMINDER_IDS, ...STREAK_ALERT_IDS, WEEKLY_REPORT_ID]);
    const legacy = (await Notifications.getAllScheduledNotificationsAsync())
      .map((n) => n.identifier)
      .filter((id) => !known.has(id));
    await cancel([...REMINDER_IDS, ...legacy]);
    if (!settings.notificationsEnabled) return;
    const times = [settings.morningTime, settings.afternoonTime, settings.nightTime];
    const plan = await freshPlan();
    for (const [i, period] of PERIODS.entries()) {
      const [hour, minute] = times[i].split(":").map(Number);
      await Notifications.scheduleNotificationAsync({
        identifier: REMINDER_IDS[i],
        content: {
          // With a fresh coach plan, the reminder carries that period's action.
          title: plan?.[period] ? i18n.t(`notifications.planTitle.${period}`) : "Dispo ⚡",
          body: plan?.[period] ?? i18n.t(`notifications.${period}Message`),
          sound: "default",
          data: { url: "/check-in" },
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute },
      });
    }
  } catch (error) {
    console.warn("Erro ao agendar notificações:", error);
  }
}

export const NotificationService = {
  async requestPermissions(): Promise<boolean> {
    try {
      const { status } = await Notifications.getPermissionsAsync();
      if (status === "granted") return true;
      return (await Notifications.requestPermissionsAsync()).status === "granted";
    } catch (error) {
      console.warn("Erro ao solicitar permissões de notificação:", error);
      return false;
    }
  },

  /** Daily check-in reminders at the user's chosen times. Calls run one at a time. */
  scheduleNotifications(settings: UserSettings): Promise<void> {
    // Home and the background scheduler can call this together; interleaved
    // cancel/schedule steps used to drop some reminders.
    queue = queue.then(() => scheduleReminders(settings));
    return queue;
  },

  /** Keeps the coach's latest plan so the next reminders can use it. */
  async saveCoachPlan(plan: Plan): Promise<void> {
    await AsyncStorage.setItem(planKey(), JSON.stringify({ plan, at: Date.now() })).catch(() => {});
  },

  async clearStreakAlerts(): Promise<void> {
    await cancel(STREAK_ALERT_IDS);
  },

  /** Evening nudges (21h, 22h, 23h today) while the day is still incomplete. */
  async scheduleStreakAlerts(streak: number, missingToday: number, messages: { title: string; body: string }) {
    try {
      await this.clearStreakAlerts();
      if (streak <= 0 || missingToday <= 0) return;
      const now = new Date();
      for (const [i, hour] of [21, 22, 23].entries()) {
        const date = new Date();
        date.setHours(hour, 0, 0, 0);
        if (date <= now) continue;
        await Notifications.scheduleNotificationAsync({
          identifier: STREAK_ALERT_IDS[i],
          content: { title: messages.title, body: messages.body, sound: "default", data: { url: "/check-in" } },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
        });
      }
    } catch (error) {
      console.warn("Erro ao agendar alertas de ofensiva:", error);
    }
  },

  /** Sunday 19:00 summary. Body is refreshed whenever the data changes. */
  async scheduleWeeklyReport(enabled: boolean, body: string): Promise<void> {
    try {
      await cancel([WEEKLY_REPORT_ID]);
      if (!enabled) return;
      await Notifications.scheduleNotificationAsync({
        identifier: WEEKLY_REPORT_ID,
        content: { title: i18n.t("weekly.notificationTitle"), body, sound: "default", data: { url: "/weekly" } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: 1, hour: 19, minute: 0 },
      });
    } catch (error) {
      console.warn("Erro ao agendar relatório semanal:", error);
    }
  },

  async testNotification(message: string): Promise<void> {
    await Notifications.scheduleNotificationAsync({
      content: { title: "Dispo ⚡", body: message, sound: "default" },
      trigger: null,
    });
  },
};
