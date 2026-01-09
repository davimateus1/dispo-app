import { View, Text, StyleSheet } from "react-native";
import { useMemo } from "react";
import { useTheme } from "@/theme/ThemeProvider";
import { InsightCard } from "@/components/InsightCard";

interface ActionPlanSectionProps {
  items: string[];
}

export function ActionPlanSection({ items }: ActionPlanSectionProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  if (!items.length) return null;

  return (
    <View style={styles.section}>
      <Text style={styles.title}>Plano de ação automático</Text>
      {items.map((item, index) => (
        <InsightCard
          key={index}
          icon="trending-up"
          title="Ação sugerida"
          description={item}
        />
      ))}
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    section: { gap: 12 },
    title: {
      fontSize: 18,
      fontWeight: "700",
      color: colors.text,
    },
  });
