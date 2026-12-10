import {
  ScrollView,
  RefreshControl,
  StyleSheet,
  View,
  Text,
  Pressable,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import i18n from "@/config/i18n";
import { useEnergyDataContext } from "@/hooks/EnergyDataContext";
import { InsightsGenerator } from "@/utils/insights";
import { StorageService } from "@/services/storage";
import { AiService, type CoachReport } from "@/services/ai";
import { habitImpacts } from "@/utils/patterns";
import { PrimaryButton } from "@/components/PrimaryButton";
import { HomeHero } from "@/components/home/HomeHero";
import { CoachCard } from "@/components/home/CoachCard";
import { useTour, useTourTarget, shouldShowTour } from "@/components/tour/Tour";
import { Sheet } from "@/components/Sheet";
import { showToast } from "@/components/Toast";
import { Ionicons } from "@expo/vector-icons";
import { HomeSkeleton, CardSkeleton } from "@/components/Skeleton";
import type { HabitChecklist, UserSettings } from "@/types";
import { useTheme } from "@/theme/ThemeProvider";
import { showDialog } from "@/components/Dialog";
import { WeeklyEnergySection } from "@/components/home/WeeklyEnergySection";
import { HabitsSection } from "@/components/home/HabitsSection";
import { InsightsSection } from "@/components/home/InsightsSection";
import { WeekMonthSummary } from "@/components/home/WeekMonthSummary";
import { PersonalRecords } from "@/components/home/PersonalRecords";
import { EnergyGoal } from "@/components/home/EnergyGoal";
import { getTodayKey, getLocalDateKey } from "@/utils/dateUtils";


// Sections arrive in a short cascade; Reanimated skips it under Reduce Motion.
function Appear({ index, children }: { index: number; children: React.ReactNode }) {
  return (
    <Animated.View entering={FadeInDown.delay(index * 40).duration(300)}>
      {children}
    </Animated.View>
  );
}

export default function HomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { entries, loading, getTodayAverage, getPeriodComparison, refresh } =
    useEnergyDataContext();
  const [refreshing, setRefreshing] = useState(false);
  const [habits, setHabits] = useState<HabitChecklist | null>(null);
  const [report, setReport] = useState<CoachReport | null>(null);
  const [habitHistory, setHabitHistory] = useState<HabitChecklist[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [goalValue, setGoalValue] = useState(7);
  const [savingGoal, setSavingGoal] = useState(false);
  const { colors } = useTheme();
  const tour = useTour();
  const heroTarget = useTourTarget("hero");
  const checkinTarget = useTourTarget("checkin");
  const coachTarget = useTourTarget("coach");

  // First run: show the guided tour once the home has settled.
  useEffect(() => {
    if (loading) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (!cancelled && (await shouldShowTour())) tour.start();
    }, 900);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [loading]);
  const styles = useMemo(() => createStyles(colors), [colors]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  useEffect(() => {
    loadHabits();
    loadSettings();
  }, []);

  useEffect(() => {
    fetchCoach();
  }, [entries, i18n.language, settings?.energyGoal]);

  const periodData = getPeriodComparison();
  const insights = InsightsGenerator.generateInsights(
    entries,
    t,
    i18n.language
  );
  const habitIdeas = InsightsGenerator.generateHabits(entries, t);

  const todayKey = getTodayKey();
  const todayAverage = getTodayAverage();

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refresh(), loadHabits()]);
    setRefreshing(false);
  };

  const loadHabits = async () => {
    const checklist = await StorageService.getHabitChecklist(todayKey);
    setHabits(checklist);
  };

  const toggleCustomHabit = async (id: string) => {
    if (!habits) return;
    const updated = { ...habits, custom: { ...habits.custom, [id]: !habits.custom?.[id] } };
    setHabits(updated);
    await StorageService.saveHabitChecklist(updated);
  };

  const saveCustomHabits = async (customHabits: NonNullable<UserSettings["customHabits"]>) => {
    if (!settings) return;
    const updated = { ...settings, customHabits };
    setSettings(updated);
    try {
      await StorageService.saveUserSettings(updated);
    } catch {
      showToast(t("common.saveError"), "error");
    }
  };

  const toggleHabit = async (key: Exclude<keyof HabitChecklist, "date" | "custom">) => {
    if (!habits) return;
    const updated = { ...habits, [key]: !habits[key] } as HabitChecklist;
    setHabits(updated);
    await StorageService.saveHabitChecklist(updated);
  };

  const loadSettings = async () => {
    const userSettings = await StorageService.getUserSettings();
    setSettings(userSettings);
  };

  const fetchCoach = async () => {
    setAiLoading(true);
    try {
      const history = await StorageService.getHabitHistory();
      setHabitHistory(history);
      setReport(
        await AiService.getCoachReport(
          entries,
          history,
          i18n.language,
          settings?.energyGoal,
          settings?.focus,
          settings?.customHabits
        )
      );
    } finally {
      setAiLoading(false);
    }
  };

  // Shown when the AI report is unavailable: computed patterns + rule-based tips.
  const localCoachItems = [
    ...habitImpacts(entries, habitHistory, settings?.customHabits)
      .filter((h) => h.delta >= 0.5)
      .map((h) =>
        t("insights.habitImpact", {
          habit: (h.label ?? t(`habits.${h.habit}`)).toLowerCase(),
          withAvg: h.withAvg,
          withoutAvg: h.withoutAvg,
        })
      ),
    ...InsightsGenerator.generateTips(entries, t),
  ].slice(0, 3);

  const handleOpenGoalModal = () => {
    if (settings) {
      setGoalValue(settings.energyGoal);
      setShowGoalModal(true);
    }
  };

  const handleSaveGoal = async () => {
    if (!settings) return;
    setSavingGoal(true);
    try {
      const updated = { ...settings, energyGoal: goalValue };
      await StorageService.saveUserSettings(updated);
      setSettings(updated);
      setShowGoalModal(false);
      showToast(t("home.goalSaved"));
    } catch {
      showDialog(t("common.error"), t("common.saveError"));
    } finally {
      setSavingGoal(false);
    }
  };

  const stepGoal = (delta: number) =>
    setGoalValue((v) => Math.min(10, Math.max(1, Math.round((v + delta) * 2) / 2)));

  const last7Days = Array.from({ length: 7 }, (_, idx) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - idx));
    return date;
  });

  const chartLabels = last7Days.map((_, idx) =>
    idx === last7Days.length - 1
      ? t("home.today")
      : `${last7Days.length - 1 - idx}d`
  );

  const weeklySeries = last7Days.map((date) => {
    const dateKey = getLocalDateKey(date);
    const dayEntries = entries.filter((e) => e.date === dateKey);
    if (dayEntries.length === 0) return null;
    const total = dayEntries.reduce((sum, e) => sum + e.score, 0);
    return Number((total / dayEntries.length).toFixed(1));
  });



  const last6Months = Array.from({ length: 6 }, (_, idx) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - idx), 1);
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const monthKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

  const monthLabels = last6Months.map((d) =>
    d.toLocaleString({ pt: "pt-BR", en: "en-US", es: "es-ES" }[i18n.language] ?? "pt-BR", { month: "short" }).replace(".", "")
  );

  const monthlySeries = last6Months.map((d) => {
    const key = monthKey(d);
    const monthEntries = entries.filter((e) => e.date.startsWith(key));
    if (monthEntries.length === 0) return null;

    const dayMap: Record<string, number[]> = {};
    monthEntries.forEach((entry) => {
      if (!dayMap[entry.date]) dayMap[entry.date] = [];
      dayMap[entry.date].push(entry.score);
    });

    const dailyAverages = Object.values(dayMap).map(
      (scores) => scores.reduce((a, b) => a + b, 0) / scores.length
    );

    const monthAvg =
      dailyAverages.reduce((a, b) => a + b, 0) / dailyAverages.length;
    return Number(monthAvg.toFixed(1));
  });



  const getWeekdays = () => {
    const lang = i18n.language;
    if (lang === "en") {
      return [
        "sunday",
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
      ];
    } else if (lang === "es") {
      return [
        "domingo",
        "lunes",
        "martes",
        "miércoles",
        "jueves",
        "viernes",
        "sábado",
      ];
    }
    return [
      "domingo",
      "segunda",
      "terça",
      "quarta",
      "quinta",
      "sexta",
      "sábado",
    ];
  };

  const weekdays = getWeekdays();

  const weekStart = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    d.setHours(0, 0, 0, 0);
    return d;
  })();

  const weekEnd = new Date();
  weekEnd.setHours(23, 59, 59, 999);

  const isBetween = (dateStr: string) => {
    const d = new Date(dateStr + "T00:00:00");
    return d >= weekStart && d <= weekEnd;
  };

  const weeklyMap: Record<number, number[]> = {
    0: [],
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
  };
  entries.forEach((e) => {
    if (isBetween(e.date)) {
      const wd = new Date(e.date + "T00:00:00").getDay();
      weeklyMap[wd].push(e.score);
    }
  });

  const weeklyAvgs = Object.entries(weeklyMap)
    .map(([wd, arr]) => ({
      wd: Number(wd),
      avg: arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0,
    }))
    .filter((x) => x.avg > 0);

  const weeklySorted = [...weeklyAvgs].sort((a, b) => b.avg - a.avg);
  const weeklyBestDays = weeklySorted.slice(0, 2).map((x) => weekdays[x.wd]);
  const weeklyLowDays = weeklySorted.slice(-2).map((x) => weekdays[x.wd]);

  const threeMonthsAgo = new Date();
  threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
  threeMonthsAgo.setHours(0, 0, 0, 0);

  const monthlyWeekdayMap: Record<number, number[]> = {
    0: [],
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
  };
  entries.forEach((e) => {
    const d = new Date(e.date + "T00:00:00");
    if (d >= threeMonthsAgo && d <= new Date()) {
      monthlyWeekdayMap[d.getDay()].push(e.score);
    }
  });

  const monthlyWeekdayAvgs = Object.entries(monthlyWeekdayMap)
    .map(([wd, arr]) => ({
      wd: Number(wd),
      avg: arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0,
    }))
    .filter((x) => x.avg > 0)
    .sort((a, b) => b.avg - a.avg);

  const monthlyBestDays = monthlyWeekdayAvgs
    .slice(0, 2)
    .map((x) => weekdays[x.wd]);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {loading && entries.length === 0 ? (
          <HomeSkeleton />
        ) : (
          <>
            <Appear index={0}>
              <View ref={heroTarget} collapsable={false}>
              <HomeHero
                todayAverage={todayAverage}
                loggedPeriods={
                  new Set(entries.filter((e) => e.date === todayKey).map((e) => e.period))
                }
                onPeriodPress={(period) =>
                  router.push({ pathname: "/check-in", params: { period } })
                }
              />
              </View>
            </Appear>

            <Appear index={1}>
              <View ref={checkinTarget} collapsable={false}>
              <PrimaryButton
                title={t("home.registerNow")}
                onPress={() => router.push("/check-in")}
              />
              </View>
            </Appear>

            <Appear index={2}>
              <View ref={coachTarget} collapsable={false}>
              {report ? (
                <CoachCard report={report} />
              ) : aiLoading ? (
                <CardSkeleton />
              ) : (
                <InsightsSection
                  title={t("home.aiTips")}
                  icon="chatbox-ellipses-outline"
                  items={localCoachItems}
                  loading={aiLoading}
                  emptyMessage={t("home.aiTipsEmpty")}
                />
              )}
              <Pressable
                onPress={() => router.push("/coach")}
                accessibilityRole="button"
                style={({ pressed }) => [styles.askCoach, pressed && { opacity: 0.8 }]}
              >
                <View style={styles.askCoachIcon}>
                  <Ionicons name="chatbubbles-outline" size={20} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.askCoachTitle}>{t("coach.cta")}</Text>
                  <Text style={styles.askCoachSub}>{t("coach.ctaSub")}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
              </Pressable>
              </View>
            </Appear>

            <Appear index={3}>
              <WeeklyEnergySection
                days={{ labels: chartLabels, values: weeklySeries }}
                months={{ labels: monthLabels, values: monthlySeries }}
                periodData={periodData}
              />
              <Pressable
                onPress={() => router.push("/weekly")}
                accessibilityRole="button"
                style={({ pressed }) => [styles.askCoach, pressed && { opacity: 0.8 }]}
              >
                <View style={styles.askCoachIcon}>
                  <Ionicons name="calendar-outline" size={20} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.askCoachTitle}>{t("weekly.title")}</Text>
                  <Text style={styles.askCoachSub}>{t("weekly.ctaSub")}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
              </Pressable>
            </Appear>

            <Appear index={4}>
              <WeekMonthSummary
                weeklyBestDays={weeklyBestDays}
                weeklyLowDays={weeklyLowDays}
                monthlyBestDays={monthlyBestDays}
              />
            </Appear>

            <Appear index={5}>
              {settings && (
                <EnergyGoal
                  entries={entries}
                  settings={settings}
                  onPress={handleOpenGoalModal}
                />
              )}
            </Appear>

            <Appear index={6}>
              <PersonalRecords entries={entries} />
            </Appear>

            <Appear index={7}>
              <HabitsSection
                habits={habits}
                onToggleHabit={toggleHabit}
                custom={settings?.customHabits ?? []}
                onToggleCustom={toggleCustomHabit}
                onSaveCustom={saveCustomHabits}
              />
            </Appear>

            <Appear index={8}>
              <InsightsSection
                title={t("home.autoInsights")}
                icon="bulb"
                items={insights}
              />
            </Appear>

            <Appear index={9}>
              <InsightsSection
                title={t("home.habitSuggestions")}
                icon="leaf"
                items={habitIdeas}
              />
            </Appear>
          </>
        )}
      </ScrollView>

      <Sheet
        visible={showGoalModal}
        title={t("home.adjustGoal")}
        onClose={() => setShowGoalModal(false)}
        footer={<PrimaryButton title={t("common.save")} onPress={handleSaveGoal} loading={savingGoal} />}
      >
        <Text style={styles.goalHint}>{t("home.goalInstruction")}</Text>
        <View style={styles.stepper}>
          <Pressable
            onPress={() => stepGoal(-0.5)}
            style={({ pressed }) => [styles.stepButton, pressed && { opacity: 0.7 }]}
            accessibilityRole="button"
            accessibilityLabel="-0.5"
          >
            <Ionicons name="remove" size={28} color={colors.primary} />
          </Pressable>
          <Text style={styles.goalValue} accessibilityLiveRegion="polite">
            {goalValue.toFixed(1)}
          </Text>
          <Pressable
            onPress={() => stepGoal(0.5)}
            style={({ pressed }) => [styles.stepButton, pressed && { opacity: 0.7 }]}
            accessibilityRole="button"
            accessibilityLabel="+0.5"
          >
            <Ionicons name="add" size={28} color={colors.primary} />
          </Pressable>
        </View>
        <View style={styles.presets}>
          {[6, 7, 8, 9].map((v) => (
            <Pressable
              key={v}
              onPress={() => setGoalValue(v)}
              style={[styles.preset, goalValue === v && { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.presetText, goalValue === v && { color: colors.onPrimary }]}>{v}</Text>
            </Pressable>
          ))}
        </View>
      </Sheet>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 24, paddingBottom: 48, gap: 20 },
    askCoach: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      marginTop: 12,
      padding: 14,
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: colors.primary + "33",
      backgroundColor: colors.primary + "0D",
    },
    askCoachIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: colors.primary + "1F",
      alignItems: "center",
      justifyContent: "center",
    },
    askCoachTitle: { fontSize: 15, fontWeight: "700", color: colors.text },
    askCoachSub: { fontSize: 13, color: colors.textSecondary, marginTop: 1 },
    goalHint: { fontSize: 15, color: colors.textSecondary, lineHeight: 21, textAlign: "center" },
    stepper: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 28,
      paddingVertical: 20,
    },
    stepButton: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
    },
    goalValue: {
      fontSize: 56,
      fontWeight: "800",
      color: colors.text,
      minWidth: 110,
      textAlign: "center",
      fontVariant: ["tabular-nums"],
    },
    presets: { flexDirection: "row", gap: 10, justifyContent: "center", paddingBottom: 8 },
    preset: {
      width: 56,
      height: 44,
      borderRadius: 14,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
    },
    presetText: { fontSize: 16, fontWeight: "700", color: colors.text },
  });
