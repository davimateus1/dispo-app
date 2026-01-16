import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { useTheme } from "@/theme/ThemeProvider";
import { useTranslation } from "react-i18next";

interface HomeHeroProps {
  todayAverage: number | null;
}

export function HomeHero({ todayAverage }: HomeHeroProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>{t("home.heroGreeting")}</Text>
      <Text style={styles.subtitle}>{t("home.heroSubtitle")}</Text>
      {todayAverage !== null && (
        <View style={styles.pill}>
          <Ionicons name="pulse" size={18} color={colors.primary} />
          <Text style={styles.pillText}>
            {t("home.todayAverageLabel")} {todayAverage.toFixed(1)}
          </Text>
        </View>
      )}
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    container: {
      backgroundColor: colors.cardBackground,
      borderRadius: 16,
      padding: 20,
      gap: 8,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: "rgba(0,0,0,0.06)",
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 10,
      marginBottom: 4,
    },
    greeting: {
      fontSize: 22,
      fontWeight: "700",
      color: colors.text,
    },
    subtitle: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
    },
    pill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      alignSelf: "flex-start",
      backgroundColor: colors.surface,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 999,
    },
    pillText: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "600",
    },
  });
