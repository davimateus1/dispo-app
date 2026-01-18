import { View, Text, StyleSheet } from "react-native";
import { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeProvider";
import { useTranslation } from "react-i18next";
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
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colors), [colors]);

  if (loading) {
    return (
      <View style={styles.section}>
        <Text style={styles.title}>{title}</Text>
        <InsightCard
          icon="refresh"
          title={t("insights.generating")}
          description={t("insights.generatingDesc")}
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
        const cardTitle = getCardTitle(title, index, t);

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

function getCardTitle(
  sectionTitle: string,
  index: number,
  t: (key: string, params?: any) => string
): string {
  if (sectionTitle.includes("Insights") || sectionTitle.includes("insights")) {
    const titles = [
      t("insights.energyPattern"),
      t("insights.weeklyTrend"),
      t("insights.importantNote"),
    ];
    return titles[index] || t("insights.insightNumber", { number: index + 1 });
  }

  if (sectionTitle.includes("Hábitos") || sectionTitle.includes("hábitos")) {
    const titles = [
      t("insights.recommendedHabit"),
      t("insights.suggestedRoutine"),
      t("insights.dailyImprovement"),
    ];
    return (
      titles[index] || t("insights.suggestionNumber", { number: index + 1 })
    );
  }

  if (sectionTitle.includes("IA") || sectionTitle.includes("Dicas")) {
    const titles = [
      t("insights.personalizedTip"),
      t("insights.aiRecommendation"),
      t("insights.smartSuggestion"),
    ];
    return titles[index] || t("insights.tipNumber", { number: index + 1 });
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
