import { View, Text, StyleSheet, Pressable } from "react-native";
import { useMemo, useState } from "react";
import Animated, { FadeIn } from "react-native-reanimated";
import { PeriodChart } from "@/components/PeriodChart";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, tint, type ThemeMode } from "@/theme/colors";
import { useTranslation } from "react-i18next";

type Series = { labels: string[]; values: (number | null)[] };

interface WeeklyEnergySectionProps {
  days: Series;
  months: Series;
  periodData: { morning: number; afternoon: number; night: number };
}

export function WeeklyEnergySection({ days, months, periodData }: WeeklyEnergySectionProps) {
  const { colors, mode: themeMode } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colors, themeMode), [colors, themeMode]);
  const [mode, setMode] = useState<"days" | "months">("days");

  const series = mode === "days" ? days : months;
  const hasAny = [...days.values, ...months.values].some((v) => v !== null);
  const hasPoints = series.values.some((v) => v !== null);

  return (
    <View style={{ gap: 16 }}>
      {hasAny && (
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>{t("home.energyEvolution")}</Text>
            <View style={styles.toggle}>
              {(["days", "months"] as const).map((m) => (
                <Pressable
                  key={m}
                  onPress={() => setMode(m)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: mode === m }}
                  style={[styles.toggleButton, mode === m && styles.toggleButtonActive]}
                >
                  <Text style={[styles.toggleText, mode === m && styles.toggleTextActive]}>
                    {t(m === "days" ? "home.daysToggle" : "home.monthsToggle")}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {hasPoints ? (
            <Animated.View key={mode} entering={FadeIn.duration(250)} style={styles.bars}>
              {series.values.map((v, i) => {
                const last = i === series.values.length - 1;
                return (
                  <View key={i} style={styles.barCol}>
                    <Text style={styles.value}>{v === null ? "" : v}</Text>
                    <View style={styles.track}>
                      {v !== null && (
                        <View
                          style={[
                            styles.bar,
                            {
                              height: `${Math.max(v, 0.4) * 10}%`,
                              backgroundColor: last ? colors.primary : tint(colors.primary, 0.45),
                            },
                          ]}
                        />
                      )}
                    </View>
                    <Text style={[styles.label, last && { color: colors.primary, fontWeight: "700" }]}>
                      {series.labels[i]}
                    </Text>
                  </View>
                );
              })}
            </Animated.View>
          ) : (
            <Text style={styles.empty}>{t("home.chartEmpty")}</Text>
          )}
        </View>
      )}

      <PeriodChart
        morning={periodData.morning}
        afternoon={periodData.afternoon}
        night={periodData.night}
      />
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.cardBackground,
      borderRadius: 20,
      padding: 20,
      gap: 20,
      ...cardElevation(mode),
    },
    header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
    title: { flex: 1, fontSize: 18, fontWeight: "800", color: colors.text },
    toggle: { flexDirection: "row", backgroundColor: colors.surface, borderRadius: 999, padding: 3 },
    toggleButton: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999 },
    toggleButtonActive: { backgroundColor: colors.cardBackground, ...cardElevation(mode) },
    toggleText: { fontSize: 13, fontWeight: "600", color: colors.textSecondary },
    toggleTextActive: { color: colors.primary, fontWeight: "700" },
    bars: { flexDirection: "row", gap: 8, height: 180 },
    barCol: { flex: 1, alignItems: "center", gap: 6 },
    value: { fontSize: 11, fontWeight: "700", color: colors.textSecondary, height: 14 },
    track: {
      flex: 1,
      width: "100%",
      borderRadius: 10,
      backgroundColor: colors.surface,
      justifyContent: "flex-end",
      overflow: "hidden",
    },
    bar: { width: "100%", borderRadius: 10 },
    label: { fontSize: 11, color: colors.textSecondary },
    empty: { fontSize: 14, color: colors.textSecondary, textAlign: "center", paddingVertical: 24 },
  });
