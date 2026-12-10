import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, type ThemeMode } from "@/theme/colors";
import { useTranslation } from "react-i18next";
import type { EnergyEntry, UserSettings } from "@/types";
import { getTodayKey } from "@/utils/dateUtils";

interface EnergyGoalProps {
  entries: EnergyEntry[];
  settings: UserSettings;
  onPress: () => void;
}

export function EnergyGoal({ entries, settings, onPress }: EnergyGoalProps) {
  const { colors, mode } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);

  const { todayAverage, hasEntriesToday } = useMemo(() => {
    if (entries.length === 0)
      return { todayAverage: 0, hasEntriesToday: false };

    const today = getTodayKey();
    const todayEntries = entries.filter((e) => e.date === today);

    const todayAvg =
      todayEntries.length > 0
        ? todayEntries.reduce((sum, e) => sum + e.score, 0) / todayEntries.length
        : 0;

    return { todayAverage: todayAvg, hasEntriesToday: todayEntries.length > 0 };
  }, [entries]);

  const progress = Math.min((todayAverage / settings.energyGoal) * 100, 100);
  const achieved = hasEntriesToday && todayAverage >= settings.energyGoal;

  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={styles.header}>
        <Ionicons
          name="flag"
          size={20}
          color={achieved ? colors.success : colors.primary}
        />
        <Text style={styles.title}>{t("home.energyGoal")}</Text>
      </View>

      <View style={styles.goalInfo}>
        <Text style={styles.currentScore}>
          {todayAverage.toFixed(1)} / {settings.energyGoal}
        </Text>
        <Text style={styles.status}>
          {achieved
            ? t("home.goalAchieved")
            : t("home.goalRemaining", {
                points: (settings.energyGoal - todayAverage).toFixed(1),
              })}
        </Text>
      </View>

      <View style={styles.progressContainer}>
        <View
          style={[
            styles.progressBar,
            {
              width: `${progress}%`,
              backgroundColor: achieved ? colors.success : colors.primary,
            },
          ]}
        />
      </View>

      <Text style={styles.hint}>{t("home.adjustGoalHint")}</Text>
    </Pressable>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.cardBackground,
      borderRadius: 16,
      padding: 16,
      ...cardElevation(mode),
      gap: 12,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    title: {
      color: colors.text,
      fontSize: 16,
      fontWeight: "700",
    },
    goalInfo: {
      gap: 4,
    },
    currentScore: {
      color: colors.text,
      fontSize: 20,
      fontWeight: "700",
    },
    status: {
      color: colors.textSecondary,
      fontSize: 14,
    },
    progressContainer: {
      height: 10,
      backgroundColor: colors.surface,
      borderRadius: 5,
      overflow: "hidden",
    },
    progressBar: {
      height: "100%",
      borderRadius: 5,
    },
    hint: {
      color: colors.textSecondary,
      fontSize: 12,
      fontStyle: "italic",
    },
  });
