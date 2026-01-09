import * as Notifications from "expo-notifications";
import { StorageService } from "./storage";
import type { UserSettings } from "@/types";
import Constants from "expo-constants";

const NOTIFICATION_STORAGE_KEY = "dispo_notification_ids";

const isExpoGo = Constants.executionEnvironment === ("expo" as any);

if (!isExpoGo) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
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

  async scheduleNotifications(settings: UserSettings): Promise<void> {
    if (isExpoGo) {
      console.log("Agendamento de notificações desabilitado no Expo Go");
      return;
    }

    try {
      await this.clearAllNotifications();

      if (!settings.notificationsEnabled) return;

      const messages = {
        morning: "Bom dia! 🌅 Que tal registrar sua disposição agora?",
        afternoon: "Boa tarde! ☀️ Como está sua energia?",
        night: "Boa noite! 🌙 Registre sua disposição do dia.",
      };

      const times = [
        {
          period: "morning",
          time: settings.morningTime,
          msg: messages.morning,
        },
        {
          period: "afternoon",
          time: settings.afternoonTime,
          msg: messages.afternoon,
        },
        { period: "night", time: settings.nightTime, msg: messages.night },
      ];

      const notificationIds = [];

      for (const { time, msg } of times) {
        try {
          const [hours, minutes] = time.split(":").map(Number);
          const id = await Notifications.scheduleNotificationAsync({
            content: {
              title: "Dispo 🔥",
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

  async testNotification(
    period: "morning" | "afternoon" | "night"
  ): Promise<void> {
    const messages = {
      morning: "Bom dia! 🌅 Que tal registrar sua disposição agora?",
      afternoon: "Boa tarde! ☀️ Como está sua energia?",
      night: "Boa noite! 🌙 Registre sua disposição do dia.",
    };

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Dispo 🔥",
        body: messages[period],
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
        body: "Registre sua disposição da manhã",
      },
      {
        hour: 14,
        minute: 0,
        identifier: "afternoon",
        title: "Como você está?",
        body: "Registre sua disposição da tarde",
      },
      {
        hour: 20,
        minute: 0,
        identifier: "night",
        title: "Como você está?",
        body: "Registre sua disposição da noite",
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
