import { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import type { EnergyEntry, Period } from "@/types";
import { useTheme } from "@/theme/ThemeProvider";

type EnergyLevel = "all" | "high" | "medium" | "low";

type Props = {
  entry: EnergyEntry;
  getPeriodLabel: (p: Period | "all") => string;
  getEnergyLevel: (score: number) => {
    label: string;
    color: string;
    key: EnergyLevel;
  };
};

export function EntryCard({ entry, getPeriodLabel, getEnergyLevel }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const energyLevel = getEnergyLevel(entry.score);
  const date = new Date(entry.timestamp);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.date}>
            {date.toLocaleDateString("pt-BR", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </Text>
          <Text style={styles.period}>{getPeriodLabel(entry.period)}</Text>
        </View>
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreValue}>{entry.score}</Text>
          <Text style={[styles.scoreLabel, { color: energyLevel.color }]}>
            {energyLevel.label}
          </Text>
        </View>
      </View>
      {entry.comment && <Text style={styles.comment}>{entry.comment}</Text>}
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.cardBackground,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    date: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.text,
      marginBottom: 2,
    },
    period: { fontSize: 14, color: colors.textSecondary },
    scoreContainer: { alignItems: "flex-end" },
    scoreValue: { fontSize: 32, fontWeight: "700", color: colors.primary },
    scoreLabel: { fontSize: 12, fontWeight: "600" },
    comment: {
      fontSize: 14,
      color: colors.textSecondary,
      marginTop: 12,
      lineHeight: 20,
    },
  });
