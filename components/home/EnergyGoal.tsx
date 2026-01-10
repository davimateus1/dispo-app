import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { useTheme } from "@/theme/ThemeProvider";
import type { EnergyEntry, UserSettings } from "@/types";
import { getTodayKey } from "@/utils/dateUtils";

interface EnergyGoalProps {
  entries: EnergyEntry[];
  settings: UserSettings;
  onPress: () => void;
}

export function EnergyGoal({ entries, settings, onPress }: EnergyGoalProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const { todayAverage, metaAverage } = useMemo(() => {
    if (entries.length === 0) return { todayAverage: 0, metaAverage: 0 };

    const today = getTodayKey();
    const todayEntries = entries.filter((e) => e.date === today);

    const todayAvg =
      todayEntries.length > 0
        ? todayEntries.reduce((sum, e) => sum + e.score, 0) / 3
        : 0;

    const dayMap: Record<string, number[]> = {};
    entries.forEach((entry) => {
      if (!dayMap[entry.date]) {
        dayMap[entry.date] = [];
      }
      dayMap[entry.date].push(entry.score);
    });

    const completeDays = Object.values(dayMap).filter(
      (scores) => scores.length === 3
    );
    const metaAvg =
      completeDays.length > 0
        ? completeDays.reduce(
            (sum, scores) => sum + scores.reduce((a, b) => a + b, 0),
            0
          ) /
          (completeDays.length * 3)
        : todayAvg;

    return { todayAverage: todayAvg, metaAverage: metaAvg };
  }, [entries]);

  const progress = Math.min((metaAverage / settings.energyGoal) * 100, 100);
  const achieved = metaAverage >= settings.energyGoal;

  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={styles.header}>
        <Ionicons
          name="flag"
          size={20}
          color={achieved ? colors.success : colors.primary}
        />
        <Text style={styles.title}>Meta de Energia</Text>
      </View>

      <View style={styles.goalInfo}>
        <Text style={styles.currentScore}>
          {todayAverage.toFixed(1)} / {settings.energyGoal}
        </Text>
        <Text style={styles.status}>
          {achieved
            ? "🎉 Meta atingida!"
            : `Faltam ${(settings.energyGoal - todayAverage).toFixed(1)} pts`}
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

      <Text style={styles.hint}>Toque para ajustar sua meta</Text>
    </Pressable>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.cardBackground,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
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
