import { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";

type Stats = {
  average: number;
  highest: number;
  lowest: number;
};

type Props = {
  stats: Stats;
};

export function StatsSummary({ stats }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const cards = [
    { label: "Média", value: stats.average, color: colors.primary },
    { label: "Máxima", value: stats.highest, color: colors.success },
    { label: "Mínima", value: stats.lowest, color: colors.error },
  ];

  return (
    <View style={styles.container}>
      {cards.map((card) => (
        <View
          key={card.label}
          style={[styles.card, { borderLeftColor: card.color }]}
        >
          <Text style={styles.label}>{card.label}</Text>
          <Text style={styles.value}>{card.value}</Text>
        </View>
      ))}
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    container: {
      flexDirection: "row",
      marginBottom: 20,
      gap: 12,
    },
    card: {
      flex: 1,
      backgroundColor: colors.cardBackground,
      borderRadius: 12,
      padding: 12,
      borderLeftWidth: 4,
      borderTopWidth: 1,
      borderRightWidth: 1,
      borderBottomWidth: 1,
      borderTopColor: colors.border,
      borderRightColor: colors.border,
      borderBottomColor: colors.border,
    },
    label: {
      fontSize: 12,
      color: colors.textSecondary,
      marginBottom: 8,
      fontWeight: "500",
    },
    value: {
      fontSize: 24,
      fontWeight: "700",
      color: colors.text,
    },
  });
