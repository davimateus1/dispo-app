import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useEnergyDataContext } from "@/hooks/EnergyDataContext";
import { NotificationService } from "@/services/notifications";
import { StorageService } from "@/services/storage";
import { weeklySummary } from "@/utils/weekly";
import { withSmartTimes } from "@/utils/smartTimes";

/** Keeps the signed-in user's reminders and weekly report scheduled. Renders nothing. */
export function NotificationScheduler() {
  const { t, i18n } = useTranslation();
  const { entries, loading } = useEnergyDataContext();

  // Reminders follow the user's times (or learned ones) and language; the weekly
  // report text reflects the latest data. Both refresh whenever the data changes.
  useEffect(() => {
    if (loading) return;
    (async () => {
      const settings = await StorageService.getUserSettings();
      await NotificationService.scheduleNotifications(withSmartTimes(settings, entries));
      const s = weeklySummary(entries);
      const body =
        s.average === null
          ? t("weekly.notificationEmpty")
          : t("weekly.notificationBody", { average: s.average.toFixed(1), days: s.daysLogged });
      await NotificationService.scheduleWeeklyReport(settings.notificationsEnabled, body);
    })().catch(() => {});
  }, [entries, loading, i18n.language]);

  return null;
}
