import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { useTheme } from "@/theme/ThemeProvider";
import { InsightsGenerator } from "@/utils/insights";
import type { EnergyEntry } from "@/types";

interface PersonalRecordsProps {
  entries: EnergyEntry[];
}

export function PersonalRecords({ entries }: PersonalRecordsProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const records = useMemo(
    () => InsightsGenerator.getPersonalRecords(entries),
    [entries]
  );

  if (!records.bestDay) return null;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + "T00:00:00");
    return date.toLocaleDateString("pt-BR", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  };

  const formatMonth = (monthStr: string) => {
    const [year, month] = monthStr.split("-");
    const date = new Date(parseInt(year), parseInt(month) - 1, 1);
    return date.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Ionicons name="medal" size={20} color={colors.warning} />
        <Text style={styles.title}>Seus Recordes</Text>
      </View>

      <View style={styles.recordItem}>
        <View style={styles.recordIcon}>
          <Ionicons name="star" size={24} color={colors.primary} />
        </View>
        <View style={styles.recordInfo}>
          <Text style={styles.recordLabel}>Melhor Dia</Text>
          <Text style={styles.recordValue}>
            {records.bestDay.score} pts • {formatDate(records.bestDay.date)}
          </Text>
        </View>
      </View>

      {records.bestWeek && (
        <View style={styles.recordItem}>
          <View style={styles.recordIcon}>
            <Ionicons name="flame" size={24} color={colors.warning} />
          </View>
          <View style={styles.recordInfo}>
            <Text style={styles.recordLabel}>Melhor Semana</Text>
            <Text style={styles.recordValue}>
              {records.bestWeek.avg} pts • a partir de{" "}
              {formatDate(records.bestWeek.date)}
            </Text>
          </View>
        </View>
      )}

      {records.bestMonth && (
        <View style={styles.recordItem}>
          <View style={styles.recordIcon}>
            <Ionicons name="calendar" size={24} color={colors.primary} />
          </View>
          <View style={styles.recordInfo}>
            <Text style={styles.recordLabel}>Melhor Mês</Text>
            <Text style={styles.recordValue}>
              {records.bestMonth.avg} pts •{" "}
              {formatMonth(records.bestMonth.month)}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.cardBackground,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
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
