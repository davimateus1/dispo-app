import { useMemo } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/theme/ThemeProvider";

// One header for every pushed screen: back, a brand-gradient badge, title and a short subtitle.
const META: Record<string, { icon: keyof typeof Ionicons.glyphMap; subtitle: string }> = {
  coach: { icon: "sparkles", subtitle: "header.coach" },
  weekly: { icon: "calendar", subtitle: "header.weekly" },
  achievements: { icon: "trophy", subtitle: "header.achievements" },
  "notifications-settings": { icon: "notifications", subtitle: "header.notifications" },
  plus: { icon: "flash", subtitle: "header.plus" },
  about: { icon: "information-circle", subtitle: "header.about" },
  help: { icon: "help-buoy", subtitle: "header.help" },
};

export function AppHeader({ route, options }: { route: { name: string }; options: { title?: string } }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const meta = META[route.name];

  // Opened from a notification or link there's nothing behind it: go Home instead.
  const back = () => (router.canGoBack() ? router.back() : router.replace("/(tabs)"));

  return (
    <View style={[styles.bar, { paddingTop: insets.top + 8 }]}>
      <Pressable
        onPress={back}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={t("header.back")}
        style={({ pressed }) => [styles.back, pressed && { opacity: 0.7 }]}
      >
        <Ionicons name="chevron-back" size={22} color={colors.text} />
      </Pressable>

      {meta && (
        <LinearGradient colors={colors.button} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.badge}>
          <Ionicons name={meta.icon} size={18} color="#fff" />
        </LinearGradient>
      )}

      <View style={{ flex: 1 }}>
        <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
          {options.title}
        </Text>
        {meta && (
          <Text style={styles.subtitle} numberOfLines={1}>
            {t(meta.subtitle)}
          </Text>
        )}
      </View>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    bar: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 16,
      paddingBottom: 12,
      backgroundColor: colors.background,
    },
    back: {
      width: 40,
      height: 40,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.cardBackground,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
    },
    badge: { width: 40, height: 40, borderRadius: 13, alignItems: "center", justifyContent: "center" },
    title: { fontSize: 19, fontWeight: "800", color: colors.text },
    subtitle: { fontSize: 13, color: colors.textSecondary, marginTop: 1 },
  });
