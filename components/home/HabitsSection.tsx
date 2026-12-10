import { View, Text, Pressable, StyleSheet, TextInput } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, tint, type ThemeMode } from "@/theme/colors";
import { useTranslation } from "react-i18next";
import type { CustomHabit, HabitChecklist } from "@/types";
import { Sheet } from "@/components/Sheet";
import { PrimaryButton } from "@/components/PrimaryButton";

type BuiltIn = Exclude<keyof HabitChecklist, "date" | "custom">;

interface HabitsSectionProps {
  habits: HabitChecklist | null;
  onToggleHabit: (key: BuiltIn) => void;
  custom: CustomHabit[];
  onToggleCustom: (id: string) => void;
  onSaveCustom: (list: CustomHabit[]) => void;
  /** Free plan allows fewer custom habits; past it, the form becomes the Dispo+ invite. */
  maxCustom?: number;
  onUpsell?: () => void;
}

const MAX_CUSTOM = 6;
const ICONS = [
  "book-outline",
  "bed-outline",
  "body-outline",
  "cafe-outline",
  "leaf-outline",
  "musical-notes-outline",
  "phone-portrait-outline",
  "sunny-outline",
  "bicycle-outline",
  "heart-outline",
] as const;

export function HabitsSection({
  habits,
  onToggleHabit,
  custom,
  onToggleCustom,
  onSaveCustom,
  maxCustom = MAX_CUSTOM,
  onUpsell,
}: HabitsSectionProps) {
  const { colors, mode } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);
  const [manage, setManage] = useState(false);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState<string>(ICONS[0]);

  const add = () => {
    const trimmed = name.trim();
    if (!trimmed || custom.length >= maxCustom) return;
    onSaveCustom([...custom, { id: `c${Date.now().toString(36)}`, name: trimmed, icon }]);
    setName("");
  };

  const HABIT_ITEMS: Array<{
    key: BuiltIn;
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

  const customTones = [colors.primary, colors.success, colors.night, colors.morning, colors.afternoon, colors.accent];

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={[styles.sectionTitle, { flex: 1 }]}>{t("habits.sectionTitle")}</Text>
        <Pressable onPress={() => setManage(true)} hitSlop={8} accessibilityRole="button" style={styles.manage}>
          <Ionicons name="add-circle-outline" size={18} color={colors.primary} />
          <Text style={styles.manageText}>{t("habits.customize")}</Text>
        </Pressable>
      </View>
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
        {custom.map((c, i) => {
          const done = !!habits?.custom?.[c.id];
          const tone = customTones[i % customTones.length];
          return (
            <Pressable
              key={c.id}
              style={({ pressed }) => [styles.habitItem, styles.divider, pressed && { opacity: 0.7 }]}
              onPress={() => onToggleCustom(c.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: done }}
            >
              <View style={[styles.habitIcon, { backgroundColor: tint(tone) }]}>
                <Ionicons name={c.icon as keyof typeof Ionicons.glyphMap} size={20} color={tone} />
              </View>
              <View style={styles.habitTextWrapper}>
                <Text style={[styles.habitTitle, done && styles.habitDone]}>{c.name}</Text>
                <Text style={styles.habitSubtitle}>{t("habits.yours")}</Text>
              </View>
              <View style={[styles.check, done && { backgroundColor: tone, borderColor: tone }]}>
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

      <Sheet visible={manage} title={t("habits.customizeTitle")} onClose={() => setManage(false)}>
        <Text style={[styles.habitSubtitle, { marginBottom: 14 }]}>{t(maxCustom < MAX_CUSTOM ? "habits.customizeHintFree" : "habits.customizeHint")}</Text>

        {custom.map((c) => (
          <View key={c.id} style={styles.manageRow}>
            <Ionicons name={c.icon as keyof typeof Ionicons.glyphMap} size={20} color={colors.textSecondary} />
            <Text style={[styles.habitTitle, { flex: 1 }]}>{c.name}</Text>
            <Pressable
              onPress={() => onSaveCustom(custom.filter((x) => x.id !== c.id))}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={t("habits.remove", { name: c.name })}
            >
              <Ionicons name="trash-outline" size={20} color={colors.error} />
            </Pressable>
          </View>
        ))}

        {custom.length < maxCustom ? (
          <View style={{ gap: 12, marginTop: custom.length ? 12 : 0 }}>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={t("habits.namePlaceholder")}
              placeholderTextColor={colors.textSecondary}
              maxLength={40}
              style={styles.input}
              returnKeyType="done"
              onSubmitEditing={add}
            />
            <View style={styles.icons}>
              {ICONS.map((ic) => (
                <Pressable
                  key={ic}
                  onPress={() => setIcon(ic)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: icon === ic }}
                  style={[styles.iconChoice, icon === ic && { borderColor: colors.primary, backgroundColor: tint(colors.primary, 0.12) }]}
                >
                  <Ionicons name={ic} size={20} color={icon === ic ? colors.primary : colors.textSecondary} />
                </Pressable>
              ))}
            </View>
            <PrimaryButton title={t("habits.add")} onPress={add} disabled={!name.trim()} />
          </View>
        ) : maxCustom < MAX_CUSTOM ? (
          <View style={{ gap: 10, marginTop: 12 }}>
            <Text style={styles.habitSubtitle}>{t("plus.habitsLimit", { max: MAX_CUSTOM })}</Text>
            <PrimaryButton
              title={t("plus.seePlans")}
              onPress={() => {
                setManage(false);
                onUpsell?.();
              }}
            />
          </View>
        ) : (
          <Text style={styles.habitSubtitle}>{t("habits.limit", { count: MAX_CUSTOM })}</Text>
        )}
      </Sheet>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    section: { gap: 12 },
    header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
    manage: { flexDirection: "row", alignItems: "center", gap: 4, minHeight: 32 },
    manageText: { fontSize: 14, fontWeight: "700", color: colors.primary },
    manageRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingVertical: 12,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    input: {
      minHeight: 50,
      borderRadius: 14,
      paddingHorizontal: 16,
      fontSize: 16,
      color: colors.text,
      backgroundColor: colors.surface,
    },
    icons: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    iconChoice: {
      width: 48,
      height: 48,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    sectionTitle: {
      fontSize: 16,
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
