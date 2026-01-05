import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const NotificationService = {
  async requestPermissions(): Promise<boolean> {
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    return finalStatus === "granted";
  },

  async scheduleDailyReminders(): Promise<void> {
    try {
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
            repeats: true,
          },
        });
      }
    } catch (error) {
      console.error("[v0] Error scheduling notifications:", error);
    }
  },
};
