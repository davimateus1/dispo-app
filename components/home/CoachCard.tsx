import { View, Text, StyleSheet } from "react-native";
import { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, type ThemeMode } from "@/theme/colors";
import type { CoachReport } from "@/services/ai";

const PERIODS = [
  { key: "morning", icon: "alarm-outline" },
  { key: "afternoon", icon: "sunny" },
  { key: "night", icon: "moon" },
] as const;

export function CoachCard({ report }: { report: CoachReport }) {
  const { t } = useTranslation();
  const { colors, mode } = useTheme();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Ionicons name="sparkles" size={18} color={colors.primary} />
        <Text style={styles.label}>{t("home.coachTitle")}</Text>
      </View>
      <Text style={styles.headline}>{report.headline}</Text>

      {report.patterns.map((p, i) => (
        <Text key={i} style={styles.pattern}>
          • {p}
        </Text>
      ))}

      <Text style={[styles.label, styles.planTitle]}>
        {t("home.tomorrowPlan")}
      </Text>
      {PERIODS.map(({ key, icon }) => (
        <View key={key} style={styles.planRow}>
          <Ionicons name={icon} size={18} color={colors[key]} />
          <Text style={styles.planText}>{report.plan[key]}</Text>
        </View>
      ))}
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.cardBackground,
      borderRadius: 12,
      padding: 16,
      ...cardElevation(mode),
      gap: 8,
    },
    header: { flexDirection: "row", alignItems: "center", gap: 6 },
    label: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.primary,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    headline: {
      fontSize: 17,
      fontWeight: "700",
      color: colors.text,
      lineHeight: 23,
    },
    pattern: { fontSize: 14, color: colors.textSecondary, lineHeight: 20 },
    planTitle: { marginTop: 8 },
    planRow: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
    planText: { flex: 1, fontSize: 14, color: colors.text, lineHeight: 20 },
  });
