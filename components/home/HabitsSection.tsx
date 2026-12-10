import { View, Text, Pressable, StyleSheet } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, tint, type ThemeMode } from "@/theme/colors";
import { useTranslation } from "react-i18next";
import type { HabitChecklist } from "@/types";

interface HabitsSectionProps {
  habits: HabitChecklist | null;
  onToggleHabit: (key: keyof Omit<HabitChecklist, "date">) => void;
}

export function HabitsSection({ habits, onToggleHabit }: HabitsSectionProps) {
  const { colors, mode } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);

  const HABIT_ITEMS: Array<{
    key: keyof Omit<HabitChecklist, "date">;
    titleKey: string;
    subtitleKey: string;
    icon: keyof typeof Ionicons.glyphMap;
    tone: string;
  }> = [
    {
      key: "hydration",
      tone: colors.night,
      titleKey: "habits.hydration",
      subtitleKey: "habits.hydrationDesc",
      icon: "water-outline",
    },
    {
      key: "mealQuality",
      tone: colors.afternoon,
      titleKey: "habits.mealQuality",
      subtitleKey: "habits.mealQualityDesc",
      icon: "restaurant-outline",
    },
    {
      key: "movement",
      tone: colors.success,
      titleKey: "habits.movement",
      subtitleKey: "habits.movementDesc",
      icon: "walk-outline",
    },
    {
      key: "focusBlock",
      tone: colors.morning,
      titleKey: "habits.focusBlock",
      subtitleKey: "habits.focusBlockDesc",
      icon: "timer-outline",
    },
  ];

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{t("habits.wellnessChecklist")}</Text>
      <View style={styles.cardList}>
        {HABIT_ITEMS.map((habit, i) => {
          const done = !!habits?.[habit.key];
          return (
            <Pressable
              key={habit.key}
              style={({ pressed }) => [styles.habitItem, i > 0 && styles.divider, pressed && { opacity: 0.7 }]}
              onPress={() => onToggleHabit(habit.key)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: done }}
            >
              <View style={[styles.habitIcon, { backgroundColor: tint(habit.tone) }]}>
                <Ionicons name={habit.icon} size={20} color={habit.tone} />
              </View>
              <View style={styles.habitTextWrapper}>
                <Text style={[styles.habitTitle, done && styles.habitDone]}>{t(habit.titleKey)}</Text>
                <Text style={styles.habitSubtitle}>{t(habit.subtitleKey)}</Text>
              </View>
              <View style={[styles.check, done && { backgroundColor: habit.tone, borderColor: habit.tone }]}>
                {done && (
                  <Animated.View entering={ZoomIn.duration(180)}>
                    <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                  </Animated.View>
                )}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    section: { gap: 12 },
    sectionTitle: {
      fontSize: 18,
      fontWeight: "800",
      color: colors.text,
    },
    cardList: {
      backgroundColor: colors.cardBackground,
      borderRadius: 16,
      ...cardElevation(mode),
      overflow: "hidden",
    },
    habitItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingVertical: 14,
      paddingHorizontal: 16,
    },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
    habitIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    habitDone: { textDecorationLine: "line-through", color: colors.textSecondary },
    check: {
      width: 26,
      height: 26,
      borderRadius: 13,
      borderWidth: 2,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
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
