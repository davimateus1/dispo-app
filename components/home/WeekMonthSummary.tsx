import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, type ThemeMode } from "@/theme/colors";
import { useTranslation } from "react-i18next";

interface WeekMonthSummaryProps {
  weeklyBestDays: string[];
  weeklyLowDays: string[];
  monthlyBestDays: string[];
}

export function WeekMonthSummary({
  weeklyBestDays,
  weeklyLowDays,
  monthlyBestDays,
}: WeekMonthSummaryProps) {
  const { colors, mode } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);

  // A day can't be both the best and the most challenging one.
  const lowDays = weeklyLowDays.filter((d) => !weeklyBestDays.includes(d));
  const hasWeekly = weeklyBestDays.length > 0;
  const hasMonthly = monthlyBestDays.length > 0;

  if (!hasWeekly && !hasMonthly) return null;

  const listJoin = (items: string[]) =>
    items.length > 1
      ? items.slice(0, -1).join(", ") +
        " " +
        t("summary.join") +
        " " +
        items.slice(-1)[0]
      : items[0];

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Ionicons name="analytics" size={20} color={colors.primary} />
        <Text style={styles.title}>{t("summary.title")}</Text>
      </View>

      {hasWeekly && (
        <View style={styles.block}>
          <Text style={styles.blockTitle}>{t("summary.thisWeek")}</Text>
          {weeklyBestDays.length > 0 && (
            <Text style={styles.text}>
              {t("summary.bestDays")}{" "}
              <Text style={styles.highlight}>{listJoin(weeklyBestDays)}</Text>
            </Text>
          )}
          {lowDays.length > 0 && (
            <Text style={styles.text}>
              {t("summary.challengingDays")}{" "}
              <Text style={styles.dim}>{listJoin(lowDays)}</Text>
            </Text>
          )}
        </View>
      )}

      {hasMonthly && (
        <View style={styles.block}>
          <Text style={styles.blockTitle}>{t("summary.recentMonths")}</Text>
          <Text style={styles.text}>
            {t("summary.betterDisposition")}{" "}
            <Text style={styles.highlight}>{listJoin(monthlyBestDays)}</Text>.
          </Text>
          <Text style={styles.tip}>{t("summary.tip")}</Text>
        </View>
      )}
    </View>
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
    headerRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    title: { color: colors.text, fontSize: 16, fontWeight: "700" },
    block: { gap: 6 },
    blockTitle: { color: colors.textSecondary, fontWeight: "700" },
    text: { color: colors.text },
    highlight: { color: colors.primary, fontWeight: "700" },
    dim: { color: colors.textSecondary, fontWeight: "700" },
    tip: { color: colors.textSecondary, fontStyle: "italic" },
  });
