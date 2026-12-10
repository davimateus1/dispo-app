import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import { useTranslation } from "react-i18next";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TermsModal } from "@/components/TermsModal";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, heroGradient, tint, type ThemeMode } from "@/theme/colors";

type Tone = "morning" | "afternoon" | "night" | "primary" | "accent" | "success";

const FEATURES: [string, keyof typeof Ionicons.glyphMap, Tone][] = [
  ["energyTracking", "flash-outline", "primary"],
  ["streakSystem", "flame-outline", "afternoon"],
  ["achievements", "trophy-outline", "morning"],
  ["wellnessChecklist", "checkmark-done-outline", "success"],
  ["chartsStats", "stats-chart-outline", "night"],
  ["customGoal", "flag-outline", "accent"],
  ["autoInsights", "bulb-outline", "morning"],
  ["aiTips", "sparkles-outline", "primary"],
  ["smartNotifications", "notifications-outline", "afternoon"],
  ["avatars", "color-palette-outline", "accent"],
  ["cloudSync", "cloud-outline", "night"],
  ["darkLight", "contrast-outline", "primary"],
];

// Translated titles carry a leading emoji; the icon replaces it here.
const stripEmoji = (s: string) => s.replace(/^[^\p{L}\p{N}]+/u, "");

export default function AboutScreen() {
  const { t } = useTranslation();
  const { colors, mode } = useTheme();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);
  const insets = useSafeAreaInsets();
  const [showTerms, setShowTerms] = useState(false);

  const privacy = [
    ["localStorage", "localStorageDesc", "phone-portrait-outline"],
    ["cloudSync2", "cloudSyncDesc2", "cloud-done-outline"],
    ["aiData", "aiDataDesc", "sparkles-outline"],
  ] as const;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
    >
      <Animated.View entering={FadeInDown.duration(300)}>
        <LinearGradient
          colors={heroGradient(mode)}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.badge}>
            <Ionicons name="flash" size={32} color="#FFFFFF" />
          </View>
          <Text style={styles.appName}>Dispo</Text>
          <Text style={styles.version}>{t("about.version", { version: Constants.expoConfig?.version })}</Text>
          <Text style={styles.heroText}>{t("about.description")}</Text>
        </LinearGradient>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(40).duration(300)} style={styles.section}>
        <Text style={styles.sectionTitle}>{t("about.mainFeatures")}</Text>
        <View style={styles.card}>
          {FEATURES.map(([key, icon, tone], i) => (
            <View key={key} style={[styles.row, i > 0 && styles.rowDivider]}>
              <View style={[styles.icon, { backgroundColor: tint(colors[tone]) }]}>
                <Ionicons name={icon} size={20} color={colors[tone]} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{stripEmoji(t(`about.${key}`))}</Text>
                <Text style={styles.rowText}>{t(`about.${key}Desc`)}</Text>
              </View>
            </View>
          ))}
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(80).duration(300)} style={styles.section}>
        <Text style={styles.sectionTitle}>{t("about.howToUse")}</Text>
        <View style={styles.card}>
          {[1, 2, 3, 4, 5, 6].map((n, i) => (
            <View key={n} style={[styles.row, i > 0 && styles.rowDivider]}>
              <View style={[styles.step, { backgroundColor: tint(colors.primary) }]}>
                <Text style={styles.stepText}>{n}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>
                  {t(`about.step${n}`).replace(/^\d+\.\s*/, "")}
                </Text>
                <Text style={styles.rowText}>{t(`about.step${n}Desc`)}</Text>
              </View>
            </View>
          ))}
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(120).duration(300)} style={styles.section}>
        <Text style={styles.sectionTitle}>{t("about.privacyData")}</Text>
        <View style={styles.card}>
          {privacy.map(([key, descKey, icon], i) => (
            <View key={key} style={[styles.row, i > 0 && styles.rowDivider]}>
              <View style={[styles.icon, { backgroundColor: tint(colors.night) }]}>
                <Ionicons name={icon} size={20} color={colors.night} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{t(`about.${key}`).replace(/:$/, "")}</Text>
                <Text style={styles.rowText}>{t(`about.${descKey}`)}</Text>
              </View>
            </View>
          ))}
          <Pressable
            onPress={() => setShowTerms(true)}
            accessibilityRole="link"
            style={({ pressed }) => [styles.row, styles.rowDivider, pressed && { opacity: 0.7 }]}
          >
            <View style={[styles.icon, { backgroundColor: tint(colors.primary) }]}>
              <Ionicons name="document-text-outline" size={20} color={colors.primary} />
            </View>
            <Text style={[styles.rowTitle, { flex: 1, color: colors.primary }]}>
              {t("auth.acceptTermsLink")}
            </Text>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </Pressable>
        </View>
        <Text style={styles.footnote}>{t("about.dataEncryption")}</Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(160).duration(300)} style={styles.section}>
        <Text style={styles.sectionTitle}>{t("about.contactFeedback")}</Text>
        <View style={[styles.card, { padding: 16 }]}>
          <Text style={styles.rowText}>{t("about.feedbackText")}</Text>
        </View>
      </Animated.View>

      <TermsModal visible={showTerms} onClose={() => setShowTerms(false)} />
    </ScrollView>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 20, gap: 24 },
    hero: {
      alignItems: "center",
      padding: 24,
      gap: 6,
      borderRadius: 24,
      shadowColor: colors.hero[0],
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.25,
      shadowRadius: 20,
      elevation: 8,
    },
    badge: {
      width: 64,
      height: 64,
      borderRadius: 20,
      backgroundColor: "rgba(255,255,255,0.18)",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 6,
    },
    appName: { fontSize: 28, fontWeight: "800", color: "#FFFFFF" },
    version: { fontSize: 13, color: "rgba(255,255,255,0.75)" },
    heroText: {
      fontSize: 15,
      lineHeight: 22,
      color: "rgba(255,255,255,0.9)",
      textAlign: "center",
      marginTop: 8,
    },
    section: { gap: 10 },
    sectionTitle: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.textSecondary,
      textTransform: "uppercase",
      letterSpacing: 0.5,
      marginLeft: 4,
    },
    card: {
      backgroundColor: colors.cardBackground,
      borderRadius: 18,
      overflow: "hidden",
      ...cardElevation(mode),
    },
    row: { flexDirection: "row", alignItems: "center", gap: 14, padding: 16 },
    rowDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
    icon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    step: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
    },
    stepText: { fontSize: 15, fontWeight: "800", color: colors.primary },
    rowTitle: { fontSize: 15, fontWeight: "700", color: colors.text },
    rowText: { fontSize: 14, lineHeight: 20, color: colors.textSecondary, marginTop: 2 },
    footnote: { fontSize: 12, lineHeight: 18, color: colors.textSecondary, marginHorizontal: 4 },
  });
