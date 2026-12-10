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
import { lastFreezeInCooldown, FREEZE_COOLDOWN_DAYS } from "@/utils/streakFreeze";
import { usePremium } from "@/hooks/PremiumContext";
import { AnimatedNumber } from "@/components/AnimatedNumber";

const REQUIRED_PER_DAY = 3;

/** Today's check-ins and how many periods are still missing. */
function todayProgress(entries: EnergyEntry[]) {
  const today = getLocalDateKey(new Date());
  const todays = entries.filter((e) => e.date === today);
  const periods = new Set(todays.map((e) => e.period));
  return { todayCount: todays.length, missingToday: 3 - periods.size };
}

const formatDay = (key: string, lang: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(lang, { day: "2-digit", month: "2-digit" });
};

const daysUntilBack = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  const back = new Date(y, m - 1, d + FREEZE_COOLDOWN_DAYS);
  return Math.max(1, Math.ceil((back.getTime() - Date.now()) / 86_400_000));
};

const PERIODS = [
  { key: "morning", icon: "alarm-outline" },
  { key: "afternoon", icon: "sunny-outline" },
  { key: "night", icon: "moon-outline" },
] as const;

export function StreakBadge({ overrideStreak }: { overrideStreak?: number } = {}) {
  const { entries, streak: contextStreak, frozenDays } = useEnergyDataContext();
  const { colors, mode } = useTheme();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [open, setOpen] = useState(false);
  const tourTarget = useTourTarget("streak");

  const { todayCount, missingToday } = useMemo(() => todayProgress(entries), [entries]);
  const streak = overrideStreak ?? contextStreak;
  const needsAttention = missingToday > 0 && streak > 0;
  const lastFreeze = lastFreezeInCooldown(frozenDays);
  const { isPremium } = usePremium();
  const tier = tierFor(streak);
  const next = nextTier(streak);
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

  // Today's status as a card, same shape as the protection card below it.
  const status =
    missingToday > 0
      ? {
          tone: colors.afternoon,
          icon: "time-outline" as const,
          title: t("streak.statusMissing", { count: missingToday }),
          hint: t("streak.statusMissingHint"),
        }
      : {
          tone: colors.success,
          icon: "checkmark-circle" as const,
          title: t("streak.statusDone"),
          hint: t("streak.statusDoneHint"),
        };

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
          <AnimatedNumber
            value={streak}
            height={62}
            delay={280}
            style={[styles.heroCount, { color: tier.flame.outer[1] }]}
          />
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

        <View style={[styles.freeze, { backgroundColor: tint(status.tone, 0.12) }]}>
          <Ionicons name={status.icon} size={22} color={status.tone} />
          <View style={{ flex: 1 }}>
            <Text style={styles.freezeTitle}>{status.title}</Text>
            <Text style={styles.freezeHint}>{status.hint}</Text>
          </View>
        </View>

        {streak > 0 && !isPremium && (
          <Pressable
            onPress={() => {
              setOpen(false);
              router.push("/plus");
            }}
            accessibilityRole="button"
            style={({ pressed }) => [styles.freeze, { backgroundColor: tint(colors.night, 0.1) }, pressed && { opacity: 0.8 }]}
          >
            <Ionicons name="lock-closed" size={20} color={colors.night} />
            <View style={{ flex: 1 }}>
              <Text style={styles.freezeTitle}>{t("plus.freezeLockedTitle")}</Text>
              <Text style={styles.freezeHint}>{t("plus.freezeLockedHint")}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.night} />
          </Pressable>
        )}

        {streak > 0 && isPremium && (
          <View style={[styles.freeze, { backgroundColor: tint(colors.night, 0.1) }]}>
            <Ionicons name={lastFreeze ? "shield-outline" : "shield-checkmark"} size={22} color={colors.night} />
            <View style={{ flex: 1 }}>
              <Text style={styles.freezeTitle}>
                {lastFreeze ? t("streak.freezeUsedOn", { date: formatDay(lastFreeze, i18n.language) }) : t("streak.freezeReady")}
              </Text>
              <Text style={styles.freezeHint}>
                {lastFreeze
                  ? t("streak.freezeBack", { count: daysUntilBack(lastFreeze) })
                  : t("streak.freezeHint")}
              </Text>
            </View>
          </View>
        )}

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
    freeze: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 16, marginTop: 12 },
    freezeTitle: { fontSize: 15, fontWeight: "700", color: colors.text },
    freezeHint: { fontSize: 13, color: colors.textSecondary, marginTop: 2, lineHeight: 18 },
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
