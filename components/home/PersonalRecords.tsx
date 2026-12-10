import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, tint, type ThemeMode } from "@/theme/colors";
import { useTranslation } from "react-i18next";
import { InsightsGenerator } from "@/utils/insights";
import type { EnergyEntry } from "@/types";
import i18n from "@/config/i18n";

interface PersonalRecordsProps {
  entries: EnergyEntry[];
}

export function PersonalRecords({ entries }: PersonalRecordsProps) {
  const { colors, mode } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);

  const records = useMemo(
    () => InsightsGenerator.getPersonalRecords(entries),
    [entries]
  );

  if (!records.bestDay) return null;

  const getLocale = () => {
    const lang = i18n.language;
    if (lang === "pt") return "pt-BR";
    if (lang === "es") return "es-ES";
    return "en-US";
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + "T00:00:00");
    return date.toLocaleDateString(getLocale(), {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  };

  const formatMonth = (monthStr: string) => {
    const [year, month] = monthStr.split("-");
    const date = new Date(parseInt(year), parseInt(month) - 1, 1);
    return date.toLocaleDateString(getLocale(), {
      month: "long",
      year: "numeric",
    });
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Ionicons name="medal" size={20} color={colors.warning} />
        <Text style={styles.title}>{t("records.title")}</Text>
      </View>

      <View style={styles.recordItem}>
        <View style={[styles.recordIcon, { backgroundColor: tint(colors.morning, 0.16) }]}>
          <Ionicons name="star" size={22} color={colors.morning} />
        </View>
        <View style={styles.recordInfo}>
          <Text style={styles.recordLabel}>{t("records.bestDay")}</Text>
          <Text style={styles.recordValue}>
            {records.bestDay.score} {t("records.points")} •{" "}
            {formatDate(records.bestDay.date)}
          </Text>
        </View>
      </View>

      {records.bestWeek && (
        <View style={styles.recordItem}>
          <View style={[styles.recordIcon, { backgroundColor: tint(colors.afternoon, 0.16) }]}>
            <Ionicons name="flame" size={22} color={colors.afternoon} />
          </View>
          <View style={styles.recordInfo}>
            <Text style={styles.recordLabel}>{t("records.bestWeek")}</Text>
            <Text style={styles.recordValue}>
              {records.bestWeek.avg} {t("records.points")} •{" "}
              {t("records.startingFrom")} {formatDate(records.bestWeek.date)}
            </Text>
          </View>
        </View>
      )}

      {records.bestMonth && (
        <View style={styles.recordItem}>
          <View style={[styles.recordIcon, { backgroundColor: tint(colors.success, 0.16) }]}>
            <Ionicons name="calendar" size={22} color={colors.success} />
          </View>
          <View style={styles.recordInfo}>
            <Text style={styles.recordLabel}>{t("records.bestMonth")}</Text>
            <Text style={styles.recordValue}>
              {records.bestMonth.avg} {t("records.points")} •{" "}
              {formatMonth(records.bestMonth.month)}
            </Text>
          </View>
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
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    title: {
      color: colors.text,
      fontSize: 16,
      fontWeight: "700",
    },
    recordItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    recordIcon: {
      width: 44,
      height: 44,
      borderRadius: 10,
      backgroundColor: colors.surface,
      justifyContent: "center",
      alignItems: "center",
    },
    recordInfo: {
      flex: 1,
    },
    recordLabel: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "700",
    },
    recordValue: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "600",
      marginTop: 2,
    },
  });
