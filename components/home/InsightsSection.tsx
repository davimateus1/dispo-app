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
      {items.map((item, index) => {
        const cardTitle = getCardTitle(title, index);

        return (
          <InsightCard
            key={index}
            icon={icon}
            title={cardTitle}
            description={item}
          />
        );
      })}
    </View>
  );
}

function getCardTitle(sectionTitle: string, index: number): string {
  if (sectionTitle.includes("Insights") || sectionTitle.includes("insights")) {
    const titles = [
      "Padrão de Energia",
      "Tendência Semanal",
      "Observação Importante",
    ];
    return titles[index] || `Insight ${index + 1}`;
  }

  if (sectionTitle.includes("Hábitos") || sectionTitle.includes("hábitos")) {
    const titles = ["Hábito Recomendado", "Rotina Sugerida", "Melhoria Diária"];
    return titles[index] || `Sugestão ${index + 1}`;
  }

  if (sectionTitle.includes("IA") || sectionTitle.includes("Dicas")) {
    const titles = [
      "Dica Personalizada",
      "Recomendação IA",
      "Sugestão Inteligente",
    ];
    return titles[index] || `Dica ${index + 1}`;
  }

  return `${sectionTitle} ${index + 1}`;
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
