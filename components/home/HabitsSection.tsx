import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { useTheme } from "@/theme/ThemeProvider";
import type { HabitChecklist } from "@/types";

interface HabitsSectionProps {
  habits: HabitChecklist | null;
  onToggleHabit: (key: keyof Omit<HabitChecklist, "date">) => void;
}

const HABIT_ITEMS: Array<{
  key: keyof Omit<HabitChecklist, "date">;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  {
    key: "hydration",
    title: "Hidratação",
    subtitle: "2 litros ao longo do dia",
    icon: "water-outline",
  },
  {
    key: "mealQuality",
    title: "Refeição equilibrada",
    subtitle: "Proteína + fibras no almoço",
    icon: "restaurant-outline",
  },
  {
    key: "movement",
    title: "Movimento",
    subtitle: "10 minutos de alongamento ou caminhada",
    icon: "walk-outline",
  },
  {
    key: "focusBlock",
    title: "Bloco de foco",
    subtitle: "25 minutos sem interrupções",
    icon: "timer-outline",
  },
];

export function HabitsSection({ habits, onToggleHabit }: HabitsSectionProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Checklist de bem-estar de hoje</Text>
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
                  habits?.[habit.key]
                    ? colors.primary
                    : colors.textSecondary
                }
              />
            </View>
            <View style={styles.habitTextWrapper}>
              <Text style={styles.habitTitle}>{habit.title}</Text>
              <Text style={styles.habitSubtitle}>{habit.subtitle}</Text>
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
