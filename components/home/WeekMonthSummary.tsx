import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { useTheme } from "@/theme/ThemeProvider";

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
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const hasWeekly = weeklyBestDays.length > 0 || weeklyLowDays.length > 0;
  const hasMonthly = monthlyBestDays.length > 0;

  if (!hasWeekly && !hasMonthly) return null;

  const listJoin = (items: string[]) =>
    items.length > 1
      ? items.slice(0, -1).join(", ") + " e " + items.slice(-1)[0]
      : items[0];

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Ionicons name="analytics" size={20} color={colors.primary} />
        <Text style={styles.title}>Resumo da sua energia</Text>
      </View>

      {hasWeekly && (
        <View style={styles.block}>
          <Text style={styles.blockTitle}>Nesta semana</Text>
          {weeklyBestDays.length > 0 && (
            <Text style={styles.text}>
              Seus melhores dias:{" "}
              <Text style={styles.highlight}>{listJoin(weeklyBestDays)}</Text>
            </Text>
          )}
          {weeklyLowDays.length > 0 && (
            <Text style={styles.text}>
              Dias mais desafiadores:{" "}
              <Text style={styles.dim}>{listJoin(weeklyLowDays)}</Text>
            </Text>
          )}
        </View>
      )}

      {hasMonthly && (
        <View style={styles.block}>
          <Text style={styles.blockTitle}>Nos últimos meses</Text>
          <Text style={styles.text}>
            Você tende a manter melhor disposição em{" "}
            <Text style={styles.highlight}>{listJoin(monthlyBestDays)}</Text>.
          </Text>
          <Text style={styles.tip}>
            Dica: siga os insights e as dicas por IA para evoluir continuamente.
          </Text>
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
    headerRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    title: { color: colors.text, fontSize: 16, fontWeight: "700" },
    block: { gap: 6 },
    blockTitle: { color: colors.textSecondary, fontWeight: "700" },
    text: { color: colors.text },
    highlight: { color: colors.primary, fontWeight: "700" },
    dim: { color: colors.textSecondary, fontWeight: "700" },
    tip: { color: colors.textSecondary, fontStyle: "italic" },
  });
