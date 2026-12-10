import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown, LinearTransition } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, tint, type ThemeMode } from "@/theme/colors";

const FAQ_COUNT = 16;

export default function HelpScreen() {
  const { t } = useTranslation();
  const { colors, mode } = useTheme();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
    >
      <Animated.View entering={FadeInDown.duration(300)} style={styles.intro}>
        <View style={[styles.introIcon, { backgroundColor: tint(colors.primary) }]}>
          <Ionicons name="chatbubbles-outline" size={22} color={colors.primary} />
        </View>
        <Text style={styles.introText}>{t("help.intro")}</Text>
      </Animated.View>

      {Array.from({ length: FAQ_COUNT }, (_, i) => {
        const isOpen = open === i;
        return (
          <Animated.View
            key={i}
            layout={LinearTransition.duration(220)}
            entering={FadeInDown.delay(40 + Math.min(i, 8) * 25).duration(300)}
            style={[styles.card, isOpen && { borderColor: tint(colors.primary, 0.5) }]}
          >
            <Pressable
              onPress={() => setOpen(isOpen ? null : i)}
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              style={styles.question}
            >
              <Text style={[styles.questionText, isOpen && { color: colors.primary }]}>
                {t(`help.faq${i + 1}Q`)}
              </Text>
              <Ionicons
                name={isOpen ? "chevron-up" : "chevron-down"}
                size={20}
                color={isOpen ? colors.primary : colors.textSecondary}
              />
            </Pressable>
            {isOpen && (
              <Animated.Text entering={FadeIn.duration(220)} style={styles.answer}>
                {t(`help.faq${i + 1}A`)}
              </Animated.Text>
            )}
          </Animated.View>
        );
      })}
    </ScrollView>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 20, gap: 12 },
    intro: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 8 },
    introIcon: {
      width: 44,
      height: 44,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
    },
    introText: { flex: 1, fontSize: 15, lineHeight: 21, color: colors.textSecondary },
    card: {
      backgroundColor: colors.cardBackground,
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: "transparent",
      ...cardElevation(mode),
    },
    question: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 16,
      minHeight: 56,
    },
    questionText: { flex: 1, fontSize: 15, fontWeight: "700", color: colors.text, lineHeight: 21 },
    answer: {
      fontSize: 14,
      lineHeight: 21,
      color: colors.textSecondary,
      paddingHorizontal: 16,
      paddingBottom: 16,
      marginTop: -4,
    },
  });
