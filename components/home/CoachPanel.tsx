import { useMemo } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, tint, type ThemeMode } from "@/theme/colors";
import type { CoachReport } from "@/services/ai";
import { CardSkeleton } from "@/components/Skeleton";

const PERIODS = [
  { key: "morning", icon: "alarm-outline" },
  { key: "afternoon", icon: "sunny" },
  { key: "night", icon: "moon" },
] as const;

/**
 * The coach in one place: the AI report when available, otherwise the computed tips,
 * plus the way into the chat. Each tip gets its own color so the block isn't monochrome.
 */
export function CoachPanel({
  report,
  tips,
  loading,
  onChat,
  planLocked = false,
  onUpsell,
}: {
  report: CoachReport | null;
  tips: string[];
  loading: boolean;
  onChat: () => void;
  /** Free plan: the personal plan is teased, not shown. */
  planLocked?: boolean;
  onUpsell?: () => void;
}) {
  const { t } = useTranslation();
  const { colors, mode } = useTheme();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);
  const tones = [
    { tone: colors.morning, icon: "bulb-outline" },
    { tone: colors.success, icon: "trending-up-outline" },
    { tone: colors.afternoon, icon: "heart-outline" },
  ] as const;

  if (loading && !report) return <CardSkeleton />;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <LinearGradient colors={colors.button} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.avatar}>
          <Ionicons name="sparkles" size={18} color="#fff" />
        </LinearGradient>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{t("coach.name")}</Text>
          <Text style={styles.sub}>{t(planLocked ? "coach.panelSubWeekly" : "coach.panelSub")}</Text>
        </View>
      </View>

      {report ? (
        <View style={{ gap: 8 }}>
          <Text style={styles.headline}>{report.headline}</Text>
          {report.patterns.map((p, i) => (
            <Text key={i} style={styles.pattern}>
              • {p}
            </Text>
          ))}
          <Text style={styles.planTitle}>{t("home.tomorrowPlan")}</Text>
          {planLocked ? (
            // Teaser: the shape of a plan made for them, without the content.
            <Pressable onPress={onUpsell} accessibilityRole="button" style={styles.locked}>
              {PERIODS.map(({ key, icon }, i) => (
                <View key={key} style={styles.planRow}>
                  <Ionicons name={icon} size={18} color={colors[key]} />
                  <View style={{ flex: 1, gap: 6, paddingTop: 4 }}>
                    <View style={[styles.bar, { width: `${92 - i * 14}%` }]} />
                    <View style={[styles.bar, { width: `${60 - i * 8}%` }]} />
                  </View>
                </View>
              ))}
              <View style={styles.lockPill}>
                <Ionicons name="lock-closed" size={13} color="#fff" />
                <Text style={styles.lockText}>{t("plus.unlockPlan")}</Text>
              </View>
            </Pressable>
          ) : (
            PERIODS.map(({ key, icon }) => (
              <View key={key} style={styles.planRow}>
                <Ionicons name={icon} size={18} color={colors[key]} />
                <Text style={styles.planText}>{report.plan[key]}</Text>
              </View>
            ))
          )}
        </View>
      ) : tips.length ? (
        <View style={{ gap: 12 }}>
          {tips.map((tip, i) => {
            const { tone, icon } = tones[i % tones.length];
            return (
              <View key={i} style={styles.tip}>
                <View style={[styles.tipIcon, { backgroundColor: tint(tone, 0.16) }]}>
                  <Ionicons name={icon} size={18} color={tone} />
                </View>
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            );
          })}
        </View>
      ) : (
        <Text style={styles.pattern}>{t("home.aiTipsEmpty")}</Text>
      )}

      <Pressable
        onPress={onChat}
        accessibilityRole="button"
        style={({ pressed }) => [styles.chat, pressed && { opacity: 0.85 }]}
      >
        <Ionicons name="chatbubbles-outline" size={18} color={colors.primary} />
        <Text style={styles.chatText}>{t("coach.cta")}</Text>
        <Ionicons name="arrow-forward" size={16} color={colors.primary} />
      </Pressable>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.cardBackground,
      borderRadius: 20,
      padding: 16,
      gap: 14,
      ...cardElevation(mode),
    },
    header: { flexDirection: "row", alignItems: "center", gap: 12 },
    avatar: { width: 40, height: 40, borderRadius: 13, alignItems: "center", justifyContent: "center" },
    name: { fontSize: 16, fontWeight: "800", color: colors.text },
    sub: { fontSize: 13, color: colors.textSecondary, marginTop: 1 },
    headline: { fontSize: 17, fontWeight: "700", color: colors.text, lineHeight: 23 },
    pattern: { fontSize: 14, color: colors.textSecondary, lineHeight: 20 },
    planTitle: {
      fontSize: 12,
      fontWeight: "800",
      color: colors.primary,
      textTransform: "uppercase",
      letterSpacing: 0.5,
      marginTop: 6,
    },
    planRow: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
    planText: { flex: 1, fontSize: 14, color: colors.text, lineHeight: 20 },
    locked: { gap: 10, paddingVertical: 4 },
    bar: { height: 9, borderRadius: 5, backgroundColor: tint(colors.textSecondary, 0.18) },
    lockPill: {
      position: "absolute",
      alignSelf: "center",
      top: "32%",
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 999,
      backgroundColor: colors.button[0],
    },
    lockText: { color: "#fff", fontSize: 13, fontWeight: "800" },
    tip: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
    tipIcon: { width: 34, height: 34, borderRadius: 11, alignItems: "center", justifyContent: "center" },
    tipText: { flex: 1, fontSize: 14, lineHeight: 20, color: colors.text, paddingTop: 1 },
    chat: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      minHeight: 46,
      borderRadius: 14,
      backgroundColor: tint(colors.primary, 0.1),
    },
    chatText: { fontSize: 15, fontWeight: "800", color: colors.primary },
  });
