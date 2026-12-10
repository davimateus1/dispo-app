import { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, type ThemeMode } from "@/theme/colors";
import { useTranslation } from "react-i18next";

type Stats = {
  average: number;
  highest: number;
  lowest: number;
};

type Props = {
  stats: Stats;
};

export function StatsSummary({ stats }: Props) {
  const { colors, mode } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);

  const cards = [
    { label: t("trend.average"), value: stats.average, color: colors.primary },
    { label: t("trend.maximum"), value: stats.highest, color: colors.success },
    { label: t("trend.minimum"), value: stats.lowest, color: colors.error },
  ];

  return (
    <View style={styles.container}>
      {cards.map((card) => (
        <View key={card.label} style={styles.card}>
          <View style={[styles.dot, { backgroundColor: card.color }]} />
          <Text style={styles.label}>{card.label}</Text>
          <Text style={[styles.value, { color: card.color }]}>{card.value}</Text>
        </View>
      ))}
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    container: {
      flexDirection: "row",
      marginBottom: 20,
      gap: 12,
    },
    card: {
      flex: 1,
      backgroundColor: colors.cardBackground,
      borderRadius: 16,
      padding: 14,
      ...cardElevation(mode),
    },
    dot: { width: 8, height: 8, borderRadius: 4, marginBottom: 10 },
    label: {
      fontSize: 12,
      color: colors.textSecondary,
      marginBottom: 8,
      fontWeight: "500",
    },
    value: {
      fontSize: 28,
      fontWeight: "800",
      color: colors.text,
    },
  });
