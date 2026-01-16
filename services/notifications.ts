import * as Notifications from "expo-notifications";
import { StorageService } from "./storage";
import type { UserSettings } from "@/types";
import Constants from "expo-constants";

const NOTIFICATION_STORAGE_KEY = "dispo_notification_ids";
const STREAK_ALERT_STORAGE_KEY = "dispo_streak_alert_ids";

const isExpoGo = Constants.executionEnvironment === ("expo" as any);

if (!isExpoGo) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export const NotificationService = {
  async requestPermissions(): Promise<boolean> {
    if (isExpoGo) {
      console.log("Notificações desabilitadas no Expo Go (Android)");
      return false;
    }

    try {
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      return finalStatus === "granted";
    } catch (error) {
      console.log("Erro ao solicitar permissões de notificação:", error);
      return false;
    }
  },

  async scheduleNotifications(
    settings: UserSettings,
    messages?: {
      morning: string;
      afternoon: string;
      night: string;
    }
  ): Promise<void> {
    if (isExpoGo) {
      console.log("Agendamento de notificações desabilitado no Expo Go");
      return;
    }

    try {
      await this.clearAllNotifications();

      if (!settings.notificationsEnabled) return;

      const msgs = messages || {
        morning: "Bom dia! 🌅 Que tal registrar sua disposição agora?",
        afternoon: "Boa tarde! ☀️ Como está sua energia?",
        night: "Boa noite! 🌙 Registre sua disposição do dia.",
      };

      const times = [
        {
          period: "morning",
          time: settings.morningTime,
          msg: msgs.morning,
        },
        {
          period: "afternoon",
          time: settings.afternoonTime,
          msg: msgs.afternoon,
        },
        { period: "night", time: settings.nightTime, msg: msgs.night },
      ];

      const notificationIds = [];

      for (const { time, msg } of times) {
        try {
          const [hours, minutes] = time.split(":").map(Number);
          const id = await Notifications.scheduleNotificationAsync({
            content: {
              title: "Dispo ⚡",
              body: msg,
              sound: "default",
              badge: 1,
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.DAILY,
              hour: hours,
              minute: minutes,
            },
          });
          notificationIds.push(id);
        } catch (err) {
          console.warn(`Erro ao agendar notificação:`, err);
        }
      }

      await StorageService.saveValue(
        NOTIFICATION_STORAGE_KEY,
        JSON.stringify(notificationIds)
      );
    } catch (error) {
      console.warn("Erro ao agendar notificações:", error);
    }
  },

  async clearAllNotifications(): Promise<void> {
    try {
      const savedIds = await StorageService.getValue(NOTIFICATION_STORAGE_KEY);
      if (savedIds) {
        const ids = JSON.parse(savedIds) as string[];
        for (const id of ids) {
          await Notifications.cancelScheduledNotificationAsync(id);
        }
      }
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.warn("Erro ao limpar notificações:", error);
    }
  },

  async clearStreakAlerts(): Promise<void> {
    try {
      const savedIds = await StorageService.getValue(STREAK_ALERT_STORAGE_KEY);
      if (savedIds) {
        const ids = JSON.parse(savedIds) as string[];
        for (const id of ids) {
          await Notifications.cancelScheduledNotificationAsync(id);
        }
      }
      await StorageService.saveValue(STREAK_ALERT_STORAGE_KEY, "[]");
    } catch (error) {
      console.warn("Erro ao limpar alertas de ofensiva:", error);
    }
  },

  async scheduleStreakAlerts(
    streak: number,
    missingToday: number,
    messages?: {
      title: string;
      body: string;
    }
  ) {
    if (isExpoGo) return;

    try {
      await this.clearStreakAlerts();

      if (streak <= 0 || missingToday <= 0) return;

      const msgs = messages || {
        title: "Ofensiva em risco",
        body: `Faltam ${missingToday} registro${
          missingToday === 1 ? "" : "s"
        } hoje para manter sua ofensiva de ${streak} dia${
          streak === 1 ? "" : "s"
        }.`,
      };

      const now = new Date();
      const alertHours = [21, 22, 23];
      const ids: string[] = [];

      for (const hour of alertHours) {
        const triggerDate = new Date();
        triggerDate.setHours(hour, 0, 0, 0);
        if (triggerDate <= now) continue;

        const id = await Notifications.scheduleNotificationAsync({
          content: {
            title: msgs.title,
            body: msgs.body,
            sound: "default",
            badge: 1,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: triggerDate,
          },
        });
        ids.push(id);
      }

      if (ids.length) {
        await StorageService.saveValue(
          STREAK_ALERT_STORAGE_KEY,
          JSON.stringify(ids)
        );
      }
    } catch (error) {
      console.warn("Erro ao agendar alertas de ofensiva:", error);
    }
  },

  async testNotification(
    period: "morning" | "afternoon" | "night",
    message: string
  ): Promise<void> {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Dispo ⚡",
        body: message,
        sound: "default",
        badge: 1,
      },
      trigger: null,
    });
  },

  async scheduleDailyReminders(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();

    const reminders = [
      {
        hour: 8,
        minute: 0,
        identifier: "morning",
        title: "Como você está?",
        body: "Bom dia! 🌅 Que tal registrar sua disposição agora?",
      },
      {
        hour: 14,
        minute: 0,
        identifier: "afternoon",
        title: "Como você está?",
        body: "Boa tarde! ☀️ Como está sua energia?",
      },
      {
        hour: 20,
        minute: 0,
        identifier: "night",
        title: "Como você está?",
        body: "Boa noite! 🌙 Registre sua disposição do dia.",
      },
    ];

    for (const reminder of reminders) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: reminder.title,
          body: reminder.body,
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: reminder.hour,
          minute: reminder.minute,
        },
      });
    }
  },
};
