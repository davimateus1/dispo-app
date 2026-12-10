import { useMemo } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, heroGradient, tint, type ThemeMode } from "@/theme/colors";
import { useEnergyDataContext } from "@/hooks/EnergyDataContext";
import { weeklySummary, nextWeekGoal } from "@/utils/weekly";
import { dailyAverages } from "@/utils/patterns";
import { PrimaryButton } from "@/components/PrimaryButton";

const parseKey = (k: string) => {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export default function WeeklyScreen() {
  const { t, i18n } = useTranslation();
  const { colors, mode } = useTheme();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { entries } = useEnergyDataContext();

  const s = useMemo(() => weeklySummary(entries), [entries]);
  const daily = useMemo(() => dailyAverages(entries), [entries]);
  const goal = nextWeekGoal(s);
  const weekday = (k: string, style: "short" | "long") => {
    const name = parseKey(k).toLocaleDateString(i18n.language, { weekday: style });
    return name.charAt(0).toUpperCase() + name.slice(1);
  };

  const deltaText =
    s.delta === null ? t("weekly.noPrevious") : t(s.delta >= 0 ? "weekly.up" : "weekly.down", { value: Math.abs(s.delta).toFixed(1) });

  const goalText =
    goal.key === "consistency"
      ? t("weekly.goalConsistency", { count: goal.count })
      : goal.key === "period"
      ? t("weekly.goalPeriod", { period: t(`checkIn.${goal.period}`).toLowerCase() })
      : t("weekly.goalKeep");

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
    >
      <Animated.View entering={FadeInDown.duration(300)}>
        <LinearGradient colors={heroGradient(mode)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <Text style={styles.heroLabel}>{t("weekly.average")}</Text>
          <Text style={styles.heroValue}>{s.average === null ? "–" : s.average.toFixed(1)}</Text>
          <View style={styles.deltaPill}>
            {s.delta !== null && (
              <Ionicons name={s.delta >= 0 ? "trending-up" : "trending-down"} size={16} color="#fff" />
            )}
            <Text style={styles.deltaText}>{deltaText}</Text>
          </View>

          {/* Seven days at a glance: bar height = daily average. */}
          <View style={styles.bars}>
            {s.days.map((d) => {
              const v = daily[d];
              return (
                <View key={d} style={styles.barCol}>
                  <View style={styles.barTrack}>
                    {v !== undefined && <View style={[styles.barFill, { height: `${Math.max(8, v * 10)}%` }]} />}
                  </View>
                  <Text style={styles.barLabel}>{weekday(d, "short").slice(0, 3)}</Text>
                </View>
              );
            })}
          </View>
        </LinearGradient>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(60).duration(300)} style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{s.daysLogged}/7</Text>
          <Text style={styles.statLabel}>{t("weekly.daysLogged")}</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{s.fullDays}</Text>
          <Text style={styles.statLabel}>{t("weekly.fullDays")}</Text>
        </View>
      </Animated.View>

      {(s.best || s.bestPeriod) && (
        <Animated.View entering={FadeInDown.delay(120).duration(300)} style={styles.card}>
          {s.best && (
            <Row
              icon="star-outline"
              tone={colors.morning}
              title={t("weekly.bestDay")}
              value={`${weekday(s.best.date, "long")} · ${s.best.average.toFixed(1)}`}
              styles={styles}
            />
          )}
          {s.bestPeriod && (
            <Row
              icon="sunny-outline"
              tone={colors.success}
              title={t("weekly.bestPeriod")}
              value={t(`checkIn.${s.bestPeriod}`)}
              styles={styles}
            />
          )}
          {s.weakestPeriod && (
            <Row
              icon="battery-half-outline"
              tone={colors.afternoon}
              title={t("weekly.weakestPeriod")}
              value={t(`checkIn.${s.weakestPeriod}`)}
              styles={styles}
            />
          )}
        </Animated.View>
      )}

      <Animated.View entering={FadeInDown.delay(180).duration(300)} style={[styles.card, styles.goal]}>
        <View style={styles.goalHeader}>
          <Ionicons name="flag-outline" size={18} color={colors.primary} />
          <Text style={styles.goalLabel}>{t("weekly.nextGoal")}</Text>
        </View>
        <Text style={styles.goalText}>{goalText}</Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(240).duration(300)}>
        <PrimaryButton title={t("coach.cta")} onPress={() => router.push("/coach")} />
      </Animated.View>
    </ScrollView>
  );
}

function Row({
  icon,
  tone,
  title,
  value,
  styles,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  tone: string;
  title: string;
  value: string;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View style={styles.row}>
      <View style={[styles.rowIcon, { backgroundColor: tint(tone) }]}>
        <Ionicons name={icon} size={20} color={tone} />
      </View>
      <Text style={styles.rowTitle}>{title}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 24, gap: 16 },
    hero: { borderRadius: 24, padding: 24, gap: 6 },
    heroLabel: { color: "rgba(255,255,255,0.8)", fontSize: 14, fontWeight: "600" },
    heroValue: { color: "#fff", fontSize: 48, fontWeight: "800" },
    deltaPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      alignSelf: "flex-start",
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 999,
      backgroundColor: "rgba(255,255,255,0.18)",
    },
    deltaText: { color: "#fff", fontSize: 13, fontWeight: "700" },
    bars: { flexDirection: "row", gap: 8, marginTop: 20, height: 96 },
    barCol: { flex: 1, alignItems: "center", gap: 6 },
    barTrack: {
      flex: 1,
      width: "100%",
      borderRadius: 8,
      backgroundColor: "rgba(255,255,255,0.14)",
      justifyContent: "flex-end",
      overflow: "hidden",
    },
    barFill: { width: "100%", borderRadius: 8, backgroundColor: "rgba(255,255,255,0.9)" },
    barLabel: { color: "rgba(255,255,255,0.75)", fontSize: 11, fontWeight: "600" },
    statsRow: { flexDirection: "row", gap: 12 },
    stat: {
      flex: 1,
      padding: 16,
      borderRadius: 16,
      backgroundColor: colors.cardBackground,
      ...cardElevation(mode),
    },
    statValue: { fontSize: 26, fontWeight: "800", color: colors.text },
    statLabel: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
    card: { padding: 16, borderRadius: 16, backgroundColor: colors.cardBackground, gap: 14, ...cardElevation(mode) },
    row: { flexDirection: "row", alignItems: "center", gap: 12 },
    rowIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
    rowTitle: { flex: 1, fontSize: 15, color: colors.textSecondary },
    rowValue: { fontSize: 15, fontWeight: "700", color: colors.text },
    goal: { gap: 8, borderWidth: 1.5, borderColor: tint(colors.primary, 0.25) },
    goalHeader: { flexDirection: "row", alignItems: "center", gap: 6 },
    goalLabel: { fontSize: 13, fontWeight: "800", color: colors.primary, textTransform: "uppercase", letterSpacing: 0.5 },
    goalText: { fontSize: 17, fontWeight: "700", color: colors.text, lineHeight: 24 },
  });
