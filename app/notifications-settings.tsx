import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TextInput,
  Pressable,
} from "react-native";
import { useState, useMemo, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/theme/ThemeProvider";
import { showToast } from "@/components/Toast";
import { cardElevation, tint, type ThemeMode } from "@/theme/colors";
import Animated, { FadeInDown } from "react-native-reanimated";
import { StorageService } from "@/services/storage";
import { NotificationService } from "@/services/notifications";
import type { UserSettings } from "@/types";
import { useEnergyDataContext } from "@/hooks/EnergyDataContext";
import { smartTimes, withSmartTimes } from "@/utils/smartTimes";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const TIME_REGEX = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;

const getPeriod = (time: string): "morning" | "afternoon" | "night" | null => {
  if (!TIME_REGEX.test(time)) return null;
  const [hours] = time.split(":").map(Number);
  if (hours >= 5 && hours < 12) return "morning";
  if (hours >= 12 && hours < 19) return "afternoon";
  if (hours >= 19 && hours < 24) return "night";
  return null;
};

const getPeriodRange = (period: "morning" | "afternoon" | "night", t: any) => {
  const ranges = {
    morning: t("notifications.morningRange"),
    afternoon: t("notifications.afternoonRange"),
    night: t("notifications.nightRange"),
  };
  return ranges[period];
};

export default function NotificationsSettingsScreen() {
  const { t } = useTranslation();
  const { colors, mode } = useTheme();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);
  const insets = useSafeAreaInsets();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const { entries } = useEnergyDataContext();
  const learned = useMemo(() => smartTimes(entries), [entries]);

  const [errors, setErrors] = useState<{
    morning?: string;
    afternoon?: string;
    night?: string;
  }>({});


  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    let stored = await StorageService.getUserSettings();
    if (!stored) {
      stored = {
        energyGoal: 7,
        notificationsEnabled: true,
        morningTime: "08:00",
        afternoonTime: "14:00",
        nightTime: "20:00",
      };
      await StorageService.saveUserSettings(stored);
    }
    setSettings(stored);
  };

  const validateTimeFormat = (time: string): boolean => {
    return TIME_REGEX.test(time);
  };

  const formatTimeInput = (value: string): string => {
    const cleaned = value.replace(/[^\d]/g, "");

    const limited = cleaned.slice(0, 4);

    if (limited.length <= 2) {
      return limited;
    } else {
      return limited.slice(0, 2) + ":" + limited.slice(2);
    }
  };

  const handleTimeChange = (key: keyof UserSettings, value: string) => {
    if (!settings) return;
    const formatted = formatTimeInput(value);
    const updated = { ...settings, [key]: formatted };
    setSettings(updated);
  };

  const handleTimeBlur = async (key: keyof UserSettings) => {
    if (!settings) return;
    const value = settings[
      key as "morningTime" | "afternoonTime" | "nightTime"
    ] as string;

    if (!value || value.trim() === "") {
      setErrors((prev) => {
        const updated = { ...prev };
        if (key === "morningTime") delete updated.morning;
        else if (key === "afternoonTime") delete updated.afternoon;
        else if (key === "nightTime") delete updated.night;
        return updated;
      });
      return;
    }

    if (!validateTimeFormat(value)) {
      if (key === "morningTime") {
        setErrors((prev) => ({
          ...prev,
          morning: t("notifications.invalidFormat"),
        }));
      } else if (key === "afternoonTime") {
        setErrors((prev) => ({
          ...prev,
          afternoon: t("notifications.invalidFormat"),
        }));
      } else if (key === "nightTime") {
        setErrors((prev) => ({
          ...prev,
          night: t("notifications.invalidFormat"),
        }));
      }
      return;
    }

    const period = getPeriod(value);
    const expectedPeriod =
      key === "morningTime"
        ? "morning"
        : key === "afternoonTime"
        ? "afternoon"
        : "night";

    if (period !== expectedPeriod) {
      if (key === "morningTime") {
        setErrors((prev) => ({
          ...prev,
          morning: t("notifications.mustBeMorning", {
            range: getPeriodRange("morning", t),
          }),
        }));
      } else if (key === "afternoonTime") {
        setErrors((prev) => ({
          ...prev,
          afternoon: t("notifications.mustBeAfternoon", {
            range: getPeriodRange("afternoon", t),
          }),
        }));
      } else if (key === "nightTime") {
        setErrors((prev) => ({
          ...prev,
          night: t("notifications.mustBeNight", {
            range: getPeriodRange("night", t),
          }),
        }));
      }
      return;
    }

    setErrors((prev) => {
      const updated = { ...prev };
      if (key === "morningTime") delete updated.morning;
      else if (key === "afternoonTime") delete updated.afternoon;
      else if (key === "nightTime") delete updated.night;
      return updated;
    });

    await StorageService.saveUserSettings(settings);
    await NotificationService.scheduleNotifications(withSmartTimes(settings, entries));
    showToast(t("toast.reminderSaved"));
  };

  const updateSetting = async (key: keyof UserSettings, value: any) => {
    if (!settings) return;
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    await StorageService.saveUserSettings(updated);
    if (key === "notificationsEnabled" || key === "smartReminders") {
      await NotificationService.scheduleNotifications(withSmartTimes(updated, entries));
    }
  };

  const handleTestNotification = async (
    period: "morning" | "afternoon" | "night"
  ) => {
    const messages = {
      morning: t("notifications.morningMessage"),
      afternoon: t("notifications.afternoonMessage"),
      night: t("notifications.nightMessage"),
    };
    await NotificationService.testNotification(messages[period]);
    showToast(t("toast.testSent"), "info");
  };

  if (!settings) return null;

  const PERIODS = [
    { key: "morning", field: "morningTime", icon: "alarm-outline" },
    { key: "afternoon", field: "afternoonTime", icon: "sunny-outline" },
    { key: "night", field: "nightTime", icon: "moon-outline" },
  ] as const;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
      keyboardShouldPersistTaps="handled"
    >
      <Animated.View entering={FadeInDown.duration(300)} style={[styles.card, styles.row]}>
        <View style={[styles.icon, { backgroundColor: tint(colors.primary) }]}>
          <Ionicons name="notifications-outline" size={22} color={colors.primary} />
        </View>
        <Text style={[styles.title, { flex: 1 }]}>{t("notifications.pushNotifications")}</Text>
        <Switch
          value={settings.notificationsEnabled}
          onValueChange={(v) => updateSetting("notificationsEnabled", v)}
          trackColor={{ false: colors.border, true: tint(colors.primary, 0.5) }}
          thumbColor={settings.notificationsEnabled ? colors.primary : colors.muted}
        />
      </Animated.View>

      {settings.notificationsEnabled && (
        <Animated.View entering={FadeInDown.delay(20).duration(300)} style={[styles.card, styles.row]}>
          <View style={[styles.icon, { backgroundColor: tint(colors.success) }]}>
            <Ionicons name="sparkles-outline" size={22} color={colors.success} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{t("notifications.smart")}</Text>
            <Text style={styles.hint}>{t("notifications.smartHint")}</Text>
          </View>
          <Switch
            value={!!settings.smartReminders}
            onValueChange={(v) => updateSetting("smartReminders", v)}
            trackColor={{ false: colors.border, true: tint(colors.primary, 0.5) }}
            thumbColor={settings.smartReminders ? colors.primary : colors.muted}
          />
        </Animated.View>
      )}

      {settings.notificationsEnabled &&
        PERIODS.map(({ key, field, icon }, i) => {
          const tone = colors[key];
          const error = errors[key];
          const auto = settings.smartReminders ? learned[key] : undefined;
          return (
            <Animated.View
              key={key}
              entering={FadeInDown.delay(40 + i * 40).duration(300)}
              style={styles.card}
            >
              <View style={styles.row}>
                <View style={[styles.icon, { backgroundColor: tint(tone) }]}>
                  <Ionicons name={icon} size={22} color={tone} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{t(`checkIn.${key}`)}</Text>
                  <Text style={styles.hint}>
                    {auto ? t("notifications.smartAuto") : settings.smartReminders ? t("notifications.smartLearning") : getPeriodRange(key, t)}
                  </Text>
                </View>
              </View>
              <View style={styles.row}>
                <TextInput
                  style={[styles.timeInput, error && { borderColor: colors.error }, auto && { color: colors.primary }]}
                  placeholder="HH:mm"
                  placeholderTextColor={colors.muted}
                  value={auto ?? settings[field]}
                  editable={!auto}
                  onChangeText={(v) => handleTimeChange(field, v)}
                  onBlur={() => handleTimeBlur(field)}
                  keyboardType="decimal-pad"
                />
                <Pressable
                  style={({ pressed }) => [styles.testButton, { backgroundColor: tint(tone, 0.18) }, pressed && { opacity: 0.7 }]}
                  onPress={() => handleTestNotification(key)}
                  accessibilityRole="button"
                >
                  <Ionicons name="paper-plane-outline" size={16} color={tone} />
                  <Text style={[styles.testText, { color: tone }]}>{t("notifications.test")}</Text>
                </Pressable>
              </View>
              {error && <Text style={styles.error}>{error}</Text>}
            </Animated.View>
          );
        })}
    </ScrollView>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 20, gap: 14 },
    card: {
      backgroundColor: colors.cardBackground,
      borderRadius: 18,
      padding: 16,
      gap: 14,
      ...cardElevation(mode),
    },
    row: { flexDirection: "row", alignItems: "center", gap: 12 },
    icon: {
      width: 44,
      height: 44,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
    },
    title: { fontSize: 16, fontWeight: "700", color: colors.text },
    hint: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
    timeInput: {
      flex: 1,
      minHeight: 48,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: "transparent",
      backgroundColor: colors.surface,
      paddingHorizontal: 16,
      fontSize: 18,
      fontWeight: "700",
      color: colors.text,
      fontVariant: ["tabular-nums"],
    },
    testButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      minHeight: 48,
      paddingHorizontal: 16,
      borderRadius: 14,
    },
    testText: { fontSize: 14, fontWeight: "700" },
    error: { fontSize: 12, fontWeight: "600", color: colors.error },
  });
