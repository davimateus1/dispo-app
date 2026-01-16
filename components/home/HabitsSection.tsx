import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { useTheme } from "@/theme/ThemeProvider";
import { useTranslation } from "react-i18next";
import type { HabitChecklist } from "@/types";

interface HabitsSectionProps {
  habits: HabitChecklist | null;
  onToggleHabit: (key: keyof Omit<HabitChecklist, "date">) => void;
}

export function HabitsSection({ habits, onToggleHabit }: HabitsSectionProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const HABIT_ITEMS: Array<{
    key: keyof Omit<HabitChecklist, "date">;
    titleKey: string;
    subtitleKey: string;
    icon: keyof typeof Ionicons.glyphMap;
  }> = [
    {
      key: "hydration",
      titleKey: "habits.hydration",
      subtitleKey: "habits.hydrationDesc",
      icon: "water-outline",
    },
    {
      key: "mealQuality",
      titleKey: "habits.mealQuality",
      subtitleKey: "habits.mealQualityDesc",
      icon: "restaurant-outline",
    },
    {
      key: "movement",
      titleKey: "habits.movement",
      subtitleKey: "habits.movementDesc",
      icon: "walk-outline",
    },
    {
      key: "focusBlock",
      titleKey: "habits.focusBlock",
      subtitleKey: "habits.focusBlockDesc",
      icon: "timer-outline",
    },
  ];

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{t("habits.wellnessChecklist")}</Text>
      <View style={styles.cardList}>
        {HABIT_ITEMS.map((habit) => (
          <TouchableOpacity
            key={habit.key}
            style={[
              styles.habitItem,
              habits?.[habit.key] && styles.habitItemActive,
            ]}
            onPress={() => onToggleHabit(habit.key)}
            activeOpacity={0.8}
          >
            <View style={styles.habitIconCircle}>
              <Ionicons
                name={habits?.[habit.key] ? "checkmark-circle" : habit.icon}
                size={22}
                color={
                  habits?.[habit.key] ? colors.primary : colors.textSecondary
                }
              />
            </View>
            <View style={styles.habitTextWrapper}>
              <Text style={styles.habitTitle}>{t(habit.titleKey)}</Text>
              <Text style={styles.habitSubtitle}>{t(habit.subtitleKey)}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    section: { gap: 12 },
    sectionTitle: {
      fontSize: 18,
      fontWeight: "700",
      color: colors.text,
    },
    cardList: {
      backgroundColor: colors.cardBackground,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 8,
    },
    habitItem: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 12,
      paddingHorizontal: 12,
      borderRadius: 12,
      marginVertical: 2,
    },
    habitItemActive: {
      backgroundColor: colors.surface,
    },
    habitIconCircle: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 10,
    },
    habitTextWrapper: { flex: 1 },
    habitTitle: {
      fontSize: 15,
      fontWeight: "700",
      color: colors.text,
    },
    habitSubtitle: {
      fontSize: 13,
      color: colors.textSecondary,
    },
  });
