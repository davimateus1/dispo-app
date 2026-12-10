import { useMemo } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/theme/ThemeProvider";
import { tint } from "@/theme/colors";
import type { Focus } from "@/types";

export const FOCUS_OPTIONS: { id: Focus; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: "sleep", icon: "moon-outline" },
  { id: "focus", icon: "locate-outline" },
  { id: "stress", icon: "leaf-outline" },
  { id: "fitness", icon: "barbell-outline" },
  { id: "balance", icon: "sunny-outline" },
];

/** Single-choice chips for the user's main goal; the coach adapts to it. */
export function FocusPicker({ value, onChange }: { value?: Focus; onChange: (f: Focus) => void }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.wrap} accessibilityRole="radiogroup">
      {FOCUS_OPTIONS.map(({ id, icon }) => {
        const active = value === id;
        return (
          <Pressable
            key={id}
            onPress={() => onChange(id)}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            style={({ pressed }) => [
              styles.chip,
              active && { backgroundColor: tint(colors.primary, 0.12), borderColor: colors.primary },
              pressed && { opacity: 0.8 },
            ]}
          >
            <Ionicons name={icon} size={18} color={active ? colors.primary : colors.textSecondary} />
            <Text style={[styles.label, active && { color: colors.primary }]}>{t(`focus.${id}`)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    wrap: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
    chip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      minHeight: 44,
      paddingHorizontal: 14,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.cardBackground,
    },
    label: { fontSize: 15, fontWeight: "600", color: colors.text },
  });
