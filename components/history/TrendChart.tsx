import { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, type ThemeMode } from "@/theme/colors";

type ChartPoint = {
  day: string;
  value: number;
  fullDate: Date;
};

type Props = {
  data: ChartPoint[];
};

export function TrendChart({ data }: Props) {
  const { colors, mode } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);
  const maxValue = Math.max(...data.map((d) => d.value), 10);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{t("history.lastSevenDays")}</Text>
      <View style={styles.chartWrapper}>
        <View style={styles.chartContainer}>
          {data.map((point, index) => {
            const heightPercentage = (point.value / maxValue) * 100;
            const isToday =
              point.fullDate.toDateString() === new Date().toDateString();

            return (
              <View key={index} style={styles.chartBarWrapper}>
                {point.value > 0 && (
                  <Text style={styles.chartValue}>{point.value}</Text>
                )}
                <View style={styles.chartBarBackground}>
                  {point.value > 0 && (
                  <View
                    style={[
                      styles.chartBar,
                      {
                        height: `${heightPercentage}%`,
                        backgroundColor:
                          point.value >= 7
                            ? colors.success
                            : point.value >= 4
                            ? colors.warning
                            : colors.error,
                        opacity: isToday ? 1 : 0.75,
                      },
                    ]}
                  />
                  )}
                </View>
              </View>
            );
          })}
        </View>
        <View style={styles.chartLabelsContainer}>
          {data.map((point, index) => (
            <Text key={index} style={styles.chartLabel}>
              {point.day}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.cardBackground,
      borderRadius: 16,
      padding: 16,
      marginBottom: 20,
      ...cardElevation(mode),
      overflow: "hidden",
    },
    title: {
      fontSize: 16,
      fontWeight: "700",
      color: colors.text,
      marginBottom: 20,
    },
    chartWrapper: { gap: 8 },
    chartContainer: {
      flexDirection: "row",
      alignItems: "flex-end",
      height: 160,
      gap: 6,
      justifyContent: "space-between",
    },
    chartBarWrapper: {
      flex: 1,
      alignItems: "center",
      height: "100%",
      justifyContent: "flex-end",
    },
    chartBarBackground: {
      width: "100%",
      height: "100%",
      backgroundColor: colors.surface,
      borderRadius: 8,
      overflow: "hidden",
      justifyContent: "flex-end",
    },
    chartBar: {
      width: "100%",
      borderRadius: 8,
    },
    chartValue: {
      fontSize: 10,
      color: colors.text,
      fontWeight: "600",
      marginBottom: 4,
      height: 14,
    },
    chartLabelsContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: 6,
    },
    chartLabel: {
      fontSize: 10,
      color: colors.textSecondary,
      fontWeight: "500",
      textAlign: "center",
      flex: 1,
    },
  });
