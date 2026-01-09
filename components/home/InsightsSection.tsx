import { View, Text, StyleSheet } from "react-native";
import { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeProvider";
import { InsightCard } from "@/components/InsightCard";

interface InsightsSectionProps {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  items: string[];
  loading?: boolean;
  emptyMessage?: string;
}

export function InsightsSection({
  title,
  icon,
  items,
  loading,
  emptyMessage,
}: InsightsSectionProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  if (loading) {
    return (
      <View style={styles.section}>
        <Text style={styles.title}>{title}</Text>
        <InsightCard
          icon="refresh"
          title="Gerando dicas..."
          description="Pedindo sugestoes personalizadas para a IA"
        />
      </View>
    );
  }

  if (!items.length) {
    if (!emptyMessage) return null;
    return (
      <View style={styles.section}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.empty}>{emptyMessage}</Text>
      </View>
    );
  }

  return (
    <View style={styles.section}>
      <Text style={styles.title}>{title}</Text>
      {items.map((item, index) => (
        <InsightCard key={index} icon={icon} title={title} description={item} />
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
    empty: {
      color: colors.textSecondary,
      fontSize: 15,
    },
  });
