import { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import type { EnergyEntry, Period } from "@/types";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, tint, type ThemeMode } from "@/theme/colors";

const PERIOD_ICONS = { morning: "alarm-outline", afternoon: "sunny-outline", night: "moon-outline" } as const;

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
  const { colors, mode } = useTheme();
  const { i18n } = useTranslation();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);
  const energyLevel = getEnergyLevel(entry.score);
  const date = new Date(entry.timestamp);

  const localeCode =
    i18n.language === "pt"
      ? "pt-BR"
      : i18n.language === "es"
      ? "es-ES"
      : "en-US";

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.iconWrap, { backgroundColor: tint(colors[entry.period]) }]}>
          <Ionicons name={PERIOD_ICONS[entry.period]} size={22} color={colors[entry.period]} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.date}>
            {date.toLocaleDateString(localeCode, {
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

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.cardBackground,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      ...cardElevation(mode),
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
    },
    iconWrap: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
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
