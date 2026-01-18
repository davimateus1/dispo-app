import { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { useTranslation } from "react-i18next";
import type { Period } from "@/types";

type Props = {
  period: Period;
  average: number;
  getPeriodLabel: (p: Period | "all") => string;
};

export function BestPeriodCard({ period, average, getPeriodLabel }: Props) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colors), [colors]);

  if (average === 0) return null;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{t("trend.bestMoment")}</Text>
      <View style={styles.content}>
        <Text style={styles.label}>
          {t("trend.bestTime")}{" "}
          <Text style={styles.highlight}>{getPeriodLabel(period)}</Text>
        </Text>
        <Text style={styles.subtext}>
          {t("trend.averageDisposition", { average })}
        </Text>
      </View>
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
    content: { gap: 4 },
    label: { fontSize: 14, color: colors.text, fontWeight: "500" },
    highlight: { fontWeight: "700", color: colors.primary },
    subtext: { fontSize: 12, color: colors.textSecondary, marginTop: 4 },
  });
