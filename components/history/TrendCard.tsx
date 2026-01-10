import { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";

type Trend = {
  direction: "up" | "down" | "stable";
  difference: number;
};

type Props = {
  trend: Trend | null;
};

export function TrendCard({ trend }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  if (!trend) return null;

  const trendIcon =
    trend.direction === "up" ? "📈" : trend.direction === "down" ? "📉" : "➡️";
  const trendText =
    trend.direction === "up"
      ? `Melhorando! +${trend.difference} vs semana passada`
      : trend.direction === "down"
      ? `Caindo ${trend.difference} vs semana passada`
      : "Estável vs semana passada";

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{trendIcon} Tendência</Text>
      <Text style={styles.label}>{trendText}</Text>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.cardBackground,
      borderRadius: 12,
      padding: 14,
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
      borderTopWidth: 1,
      borderRightWidth: 1,
      borderBottomWidth: 1,
      borderTopColor: colors.border,
      borderRightColor: colors.border,
      borderBottomColor: colors.border,
    },
    title: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.textSecondary,
      marginBottom: 8,
    },
    label: { fontSize: 14, color: colors.text, fontWeight: "500" },
  });
