import { useEffect, useMemo, useRef, useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useEnergyDataContext } from "@/hooks/EnergyDataContext";
import { tierFor, nextTier, STREAK_TIERS } from "@/utils/streakTiers";
import { StreakFlame } from "@/components/streak/StreakFlame";
import { Flame } from "@/components/streak/Flame";
import { useTourTarget } from "@/components/tour/Tour";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Sheet } from "@/components/Sheet";
import { PrimaryButton } from "@/components/PrimaryButton";
import { tint } from "@/theme/colors";
import type { EnergyEntry } from "@/types";
import { useTheme } from "@/theme/ThemeProvider";
import { getLocalDateKey } from "@/utils/dateUtils";
import { NotificationService } from "@/services/notifications";

const REQUIRED_PER_DAY = 3;

function computeStreak(entries: EnergyEntry[]) {
  const counts: Record<string, number> = {};
  const periodCounts: Record<string, Set<string>> = {};

  entries.forEach((e) => {
    counts[e.date] = (counts[e.date] || 0) + 1;
    if (!periodCounts[e.date]) {
      periodCounts[e.date] = new Set();
    }
    periodCounts[e.date].add(e.period);
  });

  const today = new Date();

  const todayKey = getLocalDateKey(today);
  const todayCount = counts[todayKey] || 0;
  const todayPeriods = periodCounts[todayKey] || new Set();
  const hasMorning = todayPeriods.has("morning");
  const hasAfternoon = todayPeriods.has("afternoon");
  const hasNight = todayPeriods.has("night");
  const todayCompleted = hasMorning && hasAfternoon && hasNight;

  const missingToday = [
    !hasMorning ? 1 : 0,
    !hasAfternoon ? 1 : 0,
    !hasNight ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  let streak = todayCompleted ? 1 : 0;
  for (let i = 1; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = getLocalDateKey(d);
    const dayPeriods = periodCounts[key] || new Set();
    const dayComplete =
      dayPeriods.has("morning") &&
      dayPeriods.has("afternoon") &&
      dayPeriods.has("night");
    if (dayComplete) streak++;
    else break;
  }

  const needsAttention = !todayCompleted && streak > 0;

  return { streak, todayCount, missingToday, needsAttention };
}

const PERIODS = [
  { key: "morning", icon: "alarm-outline" },
  { key: "afternoon", icon: "sunny-outline" },
  { key: "night", icon: "moon-outline" },
] as const;

/** Counts from 0 to `target` when `active` turns on (ease-out, ~0.9s). */
function useCountUp(target: number, active: boolean) {
  const [value, setValue] = useState(target);
  const raf = useRef<number | null>(null);
  useEffect(() => {
    if (!active) return;
    const start = Date.now();
    const tick = () => {
      const p = Math.min(1, (Date.now() - start) / 900);
      setValue(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    tick();
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [active, target]);
  return value;
}

export function StreakBadge({ overrideStreak }: { overrideStreak?: number } = {}) {
  const { entries } = useEnergyDataContext();
  const { colors, mode } = useTheme();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [open, setOpen] = useState(false);
  const tourTarget = useTourTarget("streak");

  const { streak: computed, todayCount, missingToday, needsAttention } = useMemo(
    () => computeStreak(entries),
    [entries]
  );
  const streak = overrideStreak ?? computed;
  const tier = tierFor(streak);
  const next = nextTier(streak);
  const shown = useCountUp(streak, open);
  const today = getLocalDateKey(new Date());
  const loggedToday = new Set(entries.filter((e) => e.date === today).map((e) => e.period));

  // Remind the user before the streak is lost.
  useEffect(() => {
    if (overrideStreak !== undefined) return; // display-only (previews)
    (async () => {
      try {
        await NotificationService.clearStreakAlerts();
        if (missingToday > 0) {
          await NotificationService.scheduleStreakAlerts(streak, missingToday, {
            title: t("notifications.streakAlert"),
            body: t("notifications.missingRecords", { count: missingToday, streak }),
          });
        }
      } catch (error) {
        console.warn("Error scheduling streak alerts:", error);
      }
    })();
  }, [streak, missingToday]);

  if (!i18n.isInitialized) return null;

  const message =
    missingToday > 0
      ? t("streak.missingToday", {
          count: missingToday,
          type: missingToday === 1 ? t("streak.record") : t("streak.records"),
        })
      : `${t("streak.congratulations")} ${t("streak.fireSecured")}`;

  return (
    <View ref={tourTarget} collapsable={false}>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${t("streak.title")}: ${streak}`}
        style={({ pressed }) => [styles.badge, pressed && { opacity: 0.8 }]}
      >
        <Flame palette={tier.flame} size={16} />
        <Text style={styles.count}>{streak}</Text>
        {needsAttention && <View style={[styles.dot, { backgroundColor: colors.afternoon }]} />}
      </Pressable>

      <Sheet
        visible={open}
        title={t("streak.title")}
        onClose={() => setOpen(false)}
        footer={
          <PrimaryButton
            title={missingToday > 0 ? t("streak.registerNow") : t("streak.keepItUp")}
            onPress={() => {
              setOpen(false);
              if (missingToday > 0) router.push("/check-in");
            }}
          />
        }
      >
        <View style={styles.hero}>
          <StreakFlame tier={tier} size={112} />
          <Text style={[styles.heroCount, { color: tier.flame.outer[1] }]}>{shown}</Text>
          <Text style={styles.heroLabel}>
            {streak === 1 ? t("streak.consecutiveDay") : t("streak.consecutiveDays")}
          </Text>
          <View style={[styles.tier, { backgroundColor: tint(tier.flame.outer[1], 0.16) }]}>
            <Text style={[styles.tierText, { color: tier.flame.outer[1] }]}>{t(`streak.tiers.${tier.id}`)}</Text>
          </View>
        </View>

        {next && (
          <View style={styles.nextBox}>
            <View style={styles.nextRow}>
              <Text style={styles.nextText}>
                {t("streak.toNext", { count: next.min - streak, tier: t(`streak.tiers.${next.id}`) })}
              </Text>
              <Flame palette={next.flame} size={18} />
            </View>
            <View style={styles.nextTrack}>
              <View
                style={[
                  styles.nextFill,
                  {
                    width: `${((streak - tier.min) / (next.min - tier.min)) * 100}%`,
                    backgroundColor: next.flame.outer[1],
                  },
                ]}
              />
            </View>
          </View>
        )}

        <Text style={styles.message}>{message}</Text>

        <Text style={styles.progressLabel}>
          {t("streak.todayProgress", { current: todayCount, total: REQUIRED_PER_DAY })}
        </Text>
        <View style={styles.periods}>
          {PERIODS.map(({ key, icon }) => {
            const done = loggedToday.has(key);
            const tone = colors[key];
            return (
              <View
                key={key}
                style={[styles.period, { backgroundColor: done ? tint(tone, 0.16) : colors.surface }]}
              >
                <Ionicons name={done ? "checkmark-circle" : icon} size={22} color={done ? tone : colors.muted} />
                <Text style={[styles.periodText, done && { color: tone }]}>{t(`checkIn.${key}`)}</Text>
              </View>
            );
          })}
        </View>

        <Text style={styles.progressLabel}>{t("streak.journey")}</Text>
        <View style={styles.journey}>
          {STREAK_TIERS.slice(1).map((tr) => {
            const reached = streak >= tr.min;
            const current = tr.id === tier.id;
            return (
              <View key={tr.id} style={styles.step}>
                <View
                  style={[
                    styles.stepIcon,
                    { backgroundColor: reached ? tint(tr.flame.outer[1], 0.16) : colors.surface },
                    current && { borderWidth: 2, borderColor: tr.flame.outer[1] },
                  ]}
                >
                  {reached ? (
                    <Flame palette={tr.flame} size={20} />
                  ) : (
                    <MaterialCommunityIcons name="lock" size={16} color={colors.muted} />
                  )}
                </View>
                <Text style={[styles.stepDays, reached && { color: colors.text }]}>{tr.min}d</Text>
              </View>
            );
          })}
        </View>
      </Sheet>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    badge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      height: 38,
      paddingHorizontal: 14,
      marginRight: 16,
      borderRadius: 999,
      backgroundColor: colors.cardBackground,
      borderWidth: 1,
      borderColor: colors.border,
    },
    count: { fontSize: 15, fontWeight: "800", color: colors.text, fontVariant: ["tabular-nums"] },
    dot: { position: "absolute", top: 4, right: 6, width: 8, height: 8, borderRadius: 4 },
    hero: { alignItems: "center", gap: 2, paddingTop: 4 },
    heroCount: { fontSize: 56, fontWeight: "800", lineHeight: 62, fontVariant: ["tabular-nums"] },
    heroLabel: { fontSize: 15, color: colors.textSecondary },
    tier: { marginTop: 10, paddingHorizontal: 14, paddingVertical: 5, borderRadius: 999 },
    tierText: { fontSize: 13, fontWeight: "800", letterSpacing: 0.5 },
    nextBox: { marginTop: 18, padding: 14, borderRadius: 16, backgroundColor: colors.surface, gap: 10 },
    nextRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
    nextText: { flex: 1, fontSize: 14, fontWeight: "600", color: colors.text },
    nextTrack: { height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: "hidden" },
    nextFill: { height: "100%", borderRadius: 4 },
    journey: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
    step: { alignItems: "center", gap: 6 },
    stepIcon: { width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center" },
    stepDays: { fontSize: 11, fontWeight: "700", color: colors.muted },
    message: { fontSize: 15, lineHeight: 22, color: colors.text, textAlign: "center", marginTop: 16 },
    progressLabel: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.textSecondary,
      marginTop: 20,
      marginBottom: 10,
    },
    periods: { flexDirection: "row", gap: 10, marginBottom: 8 },
    period: { flex: 1, alignItems: "center", gap: 6, paddingVertical: 14, borderRadius: 16 },
    periodText: { fontSize: 13, fontWeight: "700", color: colors.textSecondary },
  });
