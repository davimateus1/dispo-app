import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { LineChart } from "react-native-chart-kit";
import { useMemo, useState } from "react";
import { PeriodChart } from "@/components/PeriodChart";
import { useTheme } from "@/theme/ThemeProvider";
import { useTranslation } from "react-i18next";

interface WeeklyEnergySectionProps {
  hasWeeklyPoints: boolean;
  chartDataDays: { labels: string[]; datasets: { data: number[] }[] };
  hasMonthlyPoints: boolean;
  chartDataMonths: { labels: string[]; datasets: { data: number[] }[] };
  periodData: { morning: number; afternoon: number; night: number };
  chartWidth: number;
}

export function WeeklyEnergySection({
  hasWeeklyPoints,
  chartDataDays,
  hasMonthlyPoints,
  chartDataMonths,
  periodData,
  chartWidth,
}: WeeklyEnergySectionProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [mode, setMode] = useState<"days" | "months">("days");

  return (
    <View style={{ gap: 16 }}>
      {(hasWeeklyPoints || hasMonthlyPoints) && (
        <View style={styles.chartCard}>
          <Text style={styles.sectionTitle}>{t("home.energyEvolution")}</Text>
          <View style={styles.toggleRow}>
            <View style={styles.toggleContainer}>
              <TouchableOpacity
                onPress={() => setMode("days")}
                style={[
                  styles.toggleButton,
                  mode === "days" && styles.toggleButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.toggleText,
                    mode === "days" && styles.toggleTextActive,
                  ]}
                >
                  {t("home.daysToggle")}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setMode("months")}
                style={[
                  styles.toggleButton,
                  mode === "months" && styles.toggleButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.toggleText,
                    mode === "months" && styles.toggleTextActive,
                  ]}
                >
                  {t("home.monthsToggle")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {mode === "days" && hasWeeklyPoints ? (
            <LineChart
              data={chartDataDays}
              width={chartWidth}
              height={200}
              chartConfig={{
                backgroundColor: colors.cardBackground,
                backgroundGradientFrom: colors.cardBackground,
                backgroundGradientTo: colors.cardBackground,
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(74, 222, 128, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(156, 163, 175, ${opacity})`,
                style: { borderRadius: 16 },
                propsForDots: {
                  r: "6",
                  strokeWidth: "2",
                  stroke: colors.primary,
                },
              }}
              bezier
              style={styles.chart}
            />
          ) : mode === "months" && hasMonthlyPoints ? (
            <LineChart
              data={chartDataMonths}
              width={chartWidth}
              height={200}
              chartConfig={{
                backgroundColor: colors.cardBackground,
                backgroundGradientFrom: colors.cardBackground,
                backgroundGradientTo: colors.cardBackground,
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(74, 222, 128, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(156, 163, 175, ${opacity})`,
                style: { borderRadius: 16 },
                propsForDots: {
                  r: "6",
                  strokeWidth: "2",
                  stroke: colors.primary,
                },
              }}
              bezier
              style={styles.chart}
            />
          ) : (
            <Text style={styles.emptyText}>
              Registre alguns dias a mais para visualizar por{" "}
              {mode === "days" ? "dia" : "mês"}.
            </Text>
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

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    chartCard: {
      backgroundColor: colors.cardBackground,
      borderRadius: 16,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
    },
    chart: {
      borderRadius: 16,
      marginVertical: 12,
      alignSelf: "flex-end",
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: "700",
      color: colors.text,
      marginBottom: 12,
    },
    toggleRow: {
      flexDirection: "row",
      justifyContent: "flex-end",
    },
    toggleContainer: {
      flexDirection: "row",
      backgroundColor: colors.surface,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    toggleButton: {
      paddingVertical: 6,
      paddingHorizontal: 12,
    },
    toggleButtonActive: {
      backgroundColor: colors.primary + "22",
    },
    toggleText: {
      color: colors.textSecondary,
      fontWeight: "600",
    },
    toggleTextActive: {
      color: colors.primary,
    },
    emptyText: {
      color: colors.textSecondary,
    },
  });
