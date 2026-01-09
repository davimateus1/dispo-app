import { View, Text, StyleSheet } from "react-native";
import { useMemo } from "react";
import { useTheme } from "@/theme/ThemeProvider";

export function ValuePropsCard() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Por que usar o Dispo</Text>
      <Text style={styles.description}>
        • Entenda em que período do dia sua energia cai e receba um plano
        simples de correção.
      </Text>
      <Text style={styles.description}>
        • Checklist diário de hábitos (água, refeição, movimento, foco) no mesmo
        lugar.
      </Text>
      <Text style={styles.description}>
        • Lembretes personalizados e links motivacionais para manter o ritmo.
      </Text>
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
      gap: 8,
    },
    title: {
      fontSize: 18,
      fontWeight: "700",
      color: colors.text,
    },
    description: {
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 20,
    },
  });
