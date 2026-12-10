import { View, Text, StyleSheet } from "react-native";
import { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, tint, type ThemeMode } from "@/theme/colors";

interface PeriodChartProps {
  morning: number;
  afternoon: number;
  night: number;
}

const PERIODS = [
  { key: "morning", icon: "alarm-outline" },
  { key: "afternoon", icon: "sunny-outline" },
  { key: "night", icon: "moon-outline" },
] as const;

export function PeriodChart(props: PeriodChartProps) {
  const { colors, mode } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{t("checkIn.periodComparison")}</Text>
      <View style={styles.bars}>
        {PERIODS.map(({ key, icon }) => {
          const value = props[key];
          const tone = colors[key];
          return (
            <View key={key} style={styles.col}>
              <Text style={[styles.value, { color: value ? tone : colors.muted }]}>
                {value ? value.toFixed(1) : "–"}
              </Text>
              <View style={[styles.track, { backgroundColor: tint(tone, 0.12) }]}>
                {value > 0 && (
                  <View style={[styles.bar, { height: `${value * 10}%`, backgroundColor: tone }]} />
                )}
              </View>
              <View style={styles.labelRow}>
                <Ionicons name={icon} size={14} color={tone} />
                <Text style={styles.label}>{t(`checkIn.${key}`)}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.cardBackground,
      borderRadius: 20,
      padding: 20,
      gap: 16,
      ...cardElevation(mode),
    },
    title: { fontSize: 18, fontWeight: "800", color: colors.text },
    bars: { flexDirection: "row", gap: 16, height: 190 },
    col: { flex: 1, alignItems: "center", gap: 8 },
    value: { fontSize: 18, fontWeight: "800", fontVariant: ["tabular-nums"] },
    track: {
      flex: 1,
      width: "70%",
      borderRadius: 14,
      justifyContent: "flex-end",
      overflow: "hidden",
    },
    bar: { width: "100%", borderRadius: 14 },
    labelRow: { flexDirection: "row", alignItems: "center", gap: 4 },
    label: { fontSize: 12, fontWeight: "600", color: colors.textSecondary },
  });
