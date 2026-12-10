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

// Card titles per section, matched by the translated section title so it
// works in every language (it used to look for Portuguese words only).
function getCardTitle(
  sectionTitle: string,
  index: number,
  t: (key: string, params?: any) => string
): string {
  const sets: [string, string[], string][] = [
    [
      "home.autoInsights",
      ["insights.energyPattern", "insights.weeklyTrend", "insights.importantNote"],
      "insights.insightNumber",
    ],
    [
      "home.habitSuggestions",
      ["insights.recommendedHabit", "insights.suggestedRoutine", "insights.dailyImprovement"],
      "insights.suggestionNumber",
    ],
    [
      "home.aiTips",
      ["insights.personalizedTip", "insights.aiRecommendation", "insights.smartSuggestion"],
      "insights.tipNumber",
    ],
  ];
  const match = sets.find(([key]) => t(key) === sectionTitle);
  if (!match) return `${sectionTitle} ${index + 1}`;
  const [, titles, fallback] = match;
  return index < titles.length
    ? t(titles[index])
    : t(fallback, { number: index + 1 });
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
