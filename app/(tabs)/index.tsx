import {
  ScrollView,
  RefreshControl,
  StyleSheet,
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  Dimensions,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import i18n from "@/config/i18n";
import { useEnergyDataContext } from "@/hooks/EnergyDataContext";
import { InsightsGenerator } from "@/utils/insights";
import { PrimaryButton } from "@/components/PrimaryButton";
import { StorageService } from "@/services/storage";
import { AiService } from "@/services/ai";
import { AchievementService } from "@/services/achievements";
import { Skeleton, SkeletonSection } from "@/components/Skeleton";
import type { HabitChecklist, ReminderItem, UserSettings } from "@/types";
import { useTheme } from "@/theme/ThemeProvider";
import { HomeHero } from "@/components/home/HomeHero";
import { ValuePropsCard } from "@/components/home/ValuePropsCard";
import { ActionPlanSection } from "@/components/home/ActionPlanSection";
import { WeeklyEnergySection } from "@/components/home/WeeklyEnergySection";
import { HabitsSection } from "@/components/home/HabitsSection";
import { RemindersSection } from "@/components/home/RemindersSection";
import { InsightsSection } from "@/components/home/InsightsSection";
import { MotivationLinks } from "@/components/home/MotivationLinks";
import { WeekMonthSummary } from "@/components/home/WeekMonthSummary";
import { PersonalRecords } from "@/components/home/PersonalRecords";
import { EnergyGoal } from "@/components/home/EnergyGoal";
import { getTodayKey, getLocalDateKey } from "@/utils/dateUtils";

const screenWidth = Dimensions.get("window").width;

export default function HomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { entries, getTodayAverage, getPeriodComparison, refresh } =
    useEnergyDataContext();
  const [refreshing, setRefreshing] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [habits, setHabits] = useState<HabitChecklist | null>(null);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [reminderText, setReminderText] = useState("");
  const [aiTips, setAiTips] = useState<string[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [goalInput, setGoalInput] = useState("");
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  useEffect(() => {
    loadHabits();
    loadReminders();
    loadSettings();
    fetchAiTips();
    setIsInitialLoad(false);
  }, []);

  useEffect(() => {
    fetchAiTips();
    checkNewAchievements();
  }, [entries, i18n.language]);

  const todayAverage = getTodayAverage();
  const periodData = getPeriodComparison();
  const insights = InsightsGenerator.generateInsights(
    entries,
    t,
    i18n.language
  );
  const habitIdeas = InsightsGenerator.generateHabits(entries, t);
  const actionPlan = InsightsGenerator.generateActionPlan(entries, t);

  const todayKey = getTodayKey();

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refresh(), loadHabits(), loadReminders()]);
    setRefreshing(false);
  };

  const loadHabits = async () => {
    const checklist = await StorageService.getHabitChecklist(todayKey);
    setHabits(checklist);
  };

  const toggleHabit = async (key: keyof Omit<HabitChecklist, "date">) => {
    if (!habits) return;
    const updated = { ...habits, [key]: !habits[key] } as HabitChecklist;
    setHabits(updated);
    await StorageService.saveHabitChecklist(updated);
  };

  const loadReminders = async () => {
    const stored = await StorageService.getReminders();
    setReminders(stored);
  };

  const addReminder = async () => {
    const text = reminderText.trim();
    if (!text) return;

    const newReminder: ReminderItem = {
      id: Date.now().toString(),
      text,
      completed: false,
    };

    const updated = [newReminder, ...reminders].slice(0, 8);
    setReminders(updated);
    setReminderText("");
    await StorageService.saveReminders(updated);
  };

  const toggleReminder = async (id: string) => {
    const updated = reminders.map((item) =>
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    setReminders(updated);
    await StorageService.saveReminders(updated);
  };

  const removeReminder = async (id: string) => {
    const updated = reminders.filter((item) => item.id !== id);
    setReminders(updated);
    await StorageService.saveReminders(updated);
  };

  const loadSettings = async () => {
    const userSettings = await StorageService.getUserSettings();
    setSettings(userSettings);
  };

  const checkNewAchievements = async () => {
    if (entries.length === 0) return;

    const periodCounts: Record<string, Set<string>> = {};
    entries.forEach((e) => {
      if (!periodCounts[e.date]) {
        periodCounts[e.date] = new Set();
      }
      periodCounts[e.date].add(e.period);
    });

    const today = new Date();
    let streak = 0;
    for (let i = 0; i < 365; i++) {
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

    const newAchievements = AchievementService.checkAchievements(
      entries,
      streak
    );
    for (const achId of newAchievements) {
      await AchievementService.unlockAchievement(achId);
    }
  };

  const fetchAiTips = async () => {
    setAiLoading(true);
    try {
      const generated = await AiService.getEnergyTips(
        entries,
        i18n.language,
        t
      );
      setAiTips(generated);
    } finally {
      setAiLoading(false);
    }
  };

  const handleOpenGoalModal = () => {
    if (settings) {
      setGoalInput(settings.energyGoal.toString());
      setShowGoalModal(true);
    }
  };

  const handleSaveGoal = async () => {
    if (!settings || !goalInput.trim()) return;

    const normalized = goalInput.replace(",", ".");
    const newGoal = parseFloat(normalized);
    if (isNaN(newGoal) || newGoal < 0 || newGoal > 10) {
      alert(t("home.goalValidation"));
      return;
    }

    const updated = { ...settings, energyGoal: newGoal };
    setSettings(updated);
    await StorageService.saveUserSettings(updated);
    setShowGoalModal(false);
  };

  const handleCancelGoal = () => {
    setShowGoalModal(false);
    setGoalInput("");
  };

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
    return Number((total / 3).toFixed(1));
  });

  const hasWeeklyPoints = weeklySeries.some((value) => value !== null);

  const chartDataDays = {
    labels: chartLabels,
    datasets: [
      {
        data: weeklySeries.map((value) => value ?? 0),
      },
    ],
  };

  const last6Months = Array.from({ length: 6 }, (_, idx) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - idx), 1);
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const monthKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

  const monthLabels = last6Months.map((d) =>
    d.toLocaleString("pt-BR", { month: "short" }).replace(".", "")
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
      (scores) => scores.reduce((a, b) => a + b, 0) / 3
    );

    const monthAvg =
      dailyAverages.reduce((a, b) => a + b, 0) / dailyAverages.length;
    return Number(monthAvg.toFixed(1));
  });

  const hasMonthlyPoints = monthlySeries.some((v) => v !== null);

  const chartDataMonths = {
    labels: monthLabels,
    datasets: [
      {
        data: monthlySeries.map((value) => value ?? 0),
      },
    ],
  };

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
    const d = new Date(dateStr);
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
      const wd = new Date(e.date).getDay();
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
    const d = new Date(e.date);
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
        {isInitialLoad ? (
          <>
            <SkeletonSection lines={2} marginVertical={16} />
            <Skeleton height={50} borderRadius={8} marginVertical={12} />
            <Skeleton height={100} borderRadius={8} marginVertical={12} />
            <SkeletonSection lines={3} marginVertical={16} />
            <SkeletonSection lines={2} marginVertical={16} />
            <SkeletonSection lines={3} marginVertical={16} />
          </>
        ) : (
          <>
            <HomeHero todayAverage={todayAverage} />

            <PrimaryButton
              title={t("home.registerNow")}
              onPress={() => router.push("/check-in")}
            />

            <ValuePropsCard />

            <ActionPlanSection items={actionPlan} />

            <WeeklyEnergySection
              hasWeeklyPoints={hasWeeklyPoints}
              chartDataDays={chartDataDays}
              hasMonthlyPoints={hasMonthlyPoints}
              chartDataMonths={chartDataMonths}
              periodData={periodData}
              chartWidth={screenWidth - 72}
            />

            <WeekMonthSummary
              weeklyBestDays={weeklyBestDays}
              weeklyLowDays={weeklyLowDays}
              monthlyBestDays={monthlyBestDays}
            />

            {settings && (
              <EnergyGoal
                entries={entries}
                settings={settings}
                onPress={handleOpenGoalModal}
              />
            )}

            <PersonalRecords entries={entries} />

            <HabitsSection habits={habits} onToggleHabit={toggleHabit} />

            <RemindersSection
              reminders={reminders}
              reminderText={reminderText}
              onChangeText={setReminderText}
              onAdd={addReminder}
              onToggle={toggleReminder}
              onRemove={removeReminder}
            />

            <InsightsSection
              title={t("home.autoInsights")}
              icon="bulb"
              items={insights}
            />

            <InsightsSection
              title={t("home.habitSuggestions")}
              icon="leaf"
              items={habitIdeas}
            />

            <MotivationLinks />

            <InsightsSection
              title={t("home.aiTips")}
              icon="chatbox-ellipses-outline"
              items={aiTips}
              loading={aiLoading}
              emptyMessage={t("home.aiTipsEmpty")}
            />
          </>
        )}
      </ScrollView>

      <Modal
        visible={showGoalModal}
        transparent
        animationType="fade"
        onRequestClose={handleCancelGoal}
      >
        <Pressable style={styles.modalOverlay} onPress={handleCancelGoal}>
          <Pressable
            style={[
              styles.modalContent,
              { backgroundColor: colors.cardBackground },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {t("home.adjustGoal")}
            </Text>

            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>
              {t("home.goalInstruction")}
            </Text>

            <TextInput
              style={[
                styles.goalInput,
                {
                  color: colors.text,
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                },
              ]}
              placeholder={t("home.goalPlaceholder")}
              placeholderTextColor={colors.textSecondary}
              value={goalInput}
              onChangeText={setGoalInput}
              keyboardType="decimal-pad"
              maxLength={4}
            />

            <View style={styles.modalButtons}>
              <Pressable
                style={[
                  styles.modalButton,
                  {
                    backgroundColor: colors.surface,
                    borderWidth: 1,
                    borderColor: colors.border,
                  },
                ]}
                onPress={handleCancelGoal}
              >
                <Text style={{ color: colors.text, fontWeight: "600" }}>
                  {t("common.cancel")}
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.modalButton,
                  { backgroundColor: colors.primary },
                ]}
                onPress={handleSaveGoal}
              >
                <Text style={{ color: "white", fontWeight: "600" }}>
                  {t("common.save")}
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 24, paddingBottom: 48, gap: 20 },
    modalOverlay: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    modalContent: {
      width: "80%",
      padding: 20,
      borderRadius: 12,
      gap: 16,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: "600",
    },
    goalInput: {
      borderWidth: 1,
      borderRadius: 8,
      padding: 12,
      fontSize: 16,
    },
    modalButtons: {
      flexDirection: "row",
      gap: 12,
    },
    modalButton: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 8,
      alignItems: "center",
    },
  });
