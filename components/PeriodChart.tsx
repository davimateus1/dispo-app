import { View, Text, StyleSheet } from "react-native";
import { useMemo } from "react";
import { useTheme } from "@/theme/ThemeProvider";
import { useTranslation } from "react-i18next";

interface PeriodChartProps {
  morning: number;
  afternoon: number;
  night: number;
}

export function PeriodChart({ morning, afternoon, night }: PeriodChartProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const maxValue = 10;
  const periods = [
    { label: t("checkIn.morning"), value: morning, key: "morning" },
    { label: t("checkIn.afternoon"), value: afternoon, key: "afternoon" },
    { label: t("checkIn.night"), value: night, key: "night" },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title} numberOfLines={2}>
        {t("checkIn.periodComparison")}
      </Text>
      <View style={styles.barsContainer}>
        {periods.map((period) => (
          <View key={period.key} style={styles.barWrapper}>
            <View style={styles.barContainer}>
              <View
                style={[
                  styles.bar,
                  { height: `${(period.value / maxValue) * 100}%` },
                ]}
              />
            </View>
            <Text style={styles.label}>{period.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    container: {
      backgroundColor: colors.cardBackground,
      borderRadius: 16,
      padding: 20,
      marginBottom: 24,
      borderWidth: 1,
      borderColor: colors.border,
    },
    title: {
      fontSize: 15,
      fontWeight: "600",
      color: colors.text,
      marginBottom: 24,
      flexWrap: "wrap",
      lineHeight: 20,
    },
    barsContainer: {
      flexDirection: "row",
      justifyContent: "space-around",
      alignItems: "flex-end",
      height: 150,
    },
    barWrapper: {
      alignItems: "center",
      flex: 1,
    },
    barContainer: {
      width: 60,
      height: 120,
      backgroundColor: colors.surface,
      borderRadius: 30,
      overflow: "hidden",
      justifyContent: "flex-end",
    },
    bar: {
      width: "100%",
      backgroundColor: colors.primary,
      borderRadius: 30,
    },
    label: {
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 8,
    },
  });
