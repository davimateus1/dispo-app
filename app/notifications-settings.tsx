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
import { useRouter } from "expo-router";
import { StorageService } from "@/services/storage";
import { NotificationService } from "@/services/notifications";
import type { UserSettings } from "@/types";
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
  const { colors } = useTheme();
  const router = useRouter();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const insets = useSafeAreaInsets();
  const [settings, setSettings] = useState<UserSettings | null>(null);

  const [errors, setErrors] = useState<{
    morning?: string;
    afternoon?: string;
    night?: string;
  }>({});

  (NotificationsSettingsScreen as any).options = {
    headerLeft: () => (
      <Pressable onPress={() => router.back()} style={{ paddingLeft: 16 }}>
        <Ionicons name="chevron-back" size={24} color={colors.text} />
      </Pressable>
    ),
  };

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
    await NotificationService.scheduleNotifications(settings);
  };

  const updateSetting = async (key: keyof UserSettings, value: any) => {
    if (!settings) return;
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    await StorageService.saveUserSettings(updated);
    if (key === "notificationsEnabled") {
      await NotificationService.scheduleNotifications(updated);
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
    await NotificationService.testNotification(period, messages[period]);
  };

  if (!settings) return null;

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <ScrollView
        style={styles.content}
        contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
      >
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {t("notifications.pushNotifications")}
            </Text>
            <Switch
              value={settings.notificationsEnabled}
              onValueChange={(v) => {
                updateSetting("notificationsEnabled", v);
              }}
              trackColor={{ false: colors.border, true: colors.primary + "66" }}
              thumbColor={
                settings.notificationsEnabled ? colors.primary : colors.border
              }
            />
          </View>
        </View>

        {settings.notificationsEnabled && (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {t("notifications.morning")}
              </Text>
              <Text style={styles.periodHint}>
                {getPeriodRange("morning", t)}
              </Text>
              <View style={styles.timeInputContainer}>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={[
                      styles.timeInput,
                      {
                        color: colors.text,
                        borderColor: errors.morning
                          ? colors.primary
                          : colors.border,
                        borderWidth: errors.morning ? 2 : 1,
                      },
                    ]}
                    placeholder="HH:mm"
                    placeholderTextColor={colors.text + "66"}
                    value={settings.morningTime}
                    onChangeText={(v) => handleTimeChange("morningTime", v)}
                    onBlur={() => handleTimeBlur("morningTime")}
                    keyboardType="decimal-pad"
                  />
                  {errors.morning && (
                    <Text style={[styles.errorText, { color: colors.primary }]}>
                      {errors.morning}
                    </Text>
                  )}
                </View>
                <Pressable
                  style={[
                    styles.testButton,
                    { backgroundColor: colors.primary },
                  ]}
                  onPress={() => handleTestNotification("morning")}
                >
                  <Text style={styles.testButtonText}>
                    {t("notifications.test")}
                  </Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {t("notifications.afternoon")}
              </Text>
              <Text style={styles.periodHint}>
                {getPeriodRange("afternoon", t)}
              </Text>
              <View style={styles.timeInputContainer}>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={[
                      styles.timeInput,
                      {
                        color: colors.text,
                        borderColor: errors.afternoon
                          ? colors.primary
                          : colors.border,
                        borderWidth: errors.afternoon ? 2 : 1,
                      },
                    ]}
                    placeholder="HH:mm"
                    placeholderTextColor={colors.text + "66"}
                    value={settings.afternoonTime}
                    onChangeText={(v) => handleTimeChange("afternoonTime", v)}
                    onBlur={() => handleTimeBlur("afternoonTime")}
                    keyboardType="decimal-pad"
                  />
                  {errors.afternoon && (
                    <Text style={[styles.errorText, { color: colors.primary }]}>
                      {errors.afternoon}
                    </Text>
                  )}
                </View>
                <Pressable
                  style={[
                    styles.testButton,
                    { backgroundColor: colors.primary },
                  ]}
                  onPress={() => handleTestNotification("afternoon")}
                >
                  <Text style={styles.testButtonText}>
                    {t("notifications.test")}
                  </Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {t("notifications.night")}
              </Text>
              <Text style={styles.periodHint}>
                {getPeriodRange("night", t)}
              </Text>
              <View style={styles.timeInputContainer}>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={[
                      styles.timeInput,
                      {
                        color: colors.text,
                        borderColor: errors.night
                          ? colors.primary
                          : colors.border,
                        borderWidth: errors.night ? 2 : 1,
                      },
                    ]}
                    placeholder="HH:mm"
                    placeholderTextColor={colors.text + "66"}
                    value={settings.nightTime}
                    onChangeText={(v) => handleTimeChange("nightTime", v)}
                    onBlur={() => handleTimeBlur("nightTime")}
                    keyboardType="decimal-pad"
                  />
                  {errors.night && (
                    <Text style={[styles.errorText, { color: colors.primary }]}>
                      {errors.night}
                    </Text>
                  )}
                </View>
                <Pressable
                  style={[
                    styles.testButton,
                    { backgroundColor: colors.primary },
                  ]}
                  onPress={() => handleTestNotification("night")}
                >
                  <Text style={styles.testButtonText}>
                    {t("notifications.test")}
                  </Text>
                </Pressable>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { flex: 1, padding: 16, gap: 16 },
    section: { gap: 8, marginVertical: 8 },
    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    sectionTitle: { fontSize: 16, fontWeight: "600", color: colors.text },
    periodHint: {
      fontSize: 12,
      color: colors.textSecondary,
      marginBottom: 8,
      fontStyle: "italic",
    },
    timeInputContainer: {
      flexDirection: "row",
      gap: 12,
      alignItems: "flex-start",
    },
    inputWrapper: { flex: 1, gap: 4 },
    timeInput: {
      borderWidth: 1,
      borderRadius: 8,
      padding: 12,
      fontSize: 16,
      fontWeight: "500",
    },
    errorText: {
      fontSize: 11,
      marginTop: 2,
      fontWeight: "500",
    },
    testButton: {
      paddingHorizontal: 12,
      paddingVertical: 12,
      borderRadius: 6,
      marginTop: 4,
    },
    testButtonText: { color: "white", fontWeight: "600", fontSize: 12 },
  });
