import { ScrollView, RefreshControl, StyleSheet } from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Dimensions } from "react-native";
import { useEnergyData } from "@/hooks/useEnergyData";
import { InsightsGenerator } from "@/utils/insights";
import { PrimaryButton } from "@/components/PrimaryButton";
import { StorageService } from "@/services/storage";
import { AiService } from "@/services/ai";
import type { HabitChecklist, ReminderItem } from "@/types";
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

const screenWidth = Dimensions.get("window").width;

export default function HomeScreen() {
  const router = useRouter();
  const { entries, getTodayAverage, getPeriodComparison, refresh } =
    useEnergyData();
  const [refreshing, setRefreshing] = useState(false);
  const [habits, setHabits] = useState<HabitChecklist | null>(null);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [reminderText, setReminderText] = useState("");
  const [aiTips, setAiTips] = useState<string[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [])
  );

  useEffect(() => {
    loadHabits();
    loadReminders();
    fetchAiTips();
  }, []);

  useEffect(() => {
    fetchAiTips();
  }, [entries]);

  const todayAverage = getTodayAverage();
  const periodData = getPeriodComparison();
  const insights = InsightsGenerator.generateInsights(entries);
  const habitIdeas = InsightsGenerator.generateHabits(entries);
  const actionPlan = InsightsGenerator.generateActionPlan(entries);

  const todayKey = new Date().toISOString().split("T")[0];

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

  const fetchAiTips = async () => {
    setAiLoading(true);
    try {
      const generated = await AiService.getEnergyTips(entries);
      setAiTips(generated);
    } finally {
      setAiLoading(false);
    }
  };

  const last7Days = Array.from({ length: 7 }, (_, idx) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - idx));
    return date;
  });

  const chartLabels = last7Days.map((_, idx) =>
    idx === last7Days.length - 1 ? "Hoje" : `${last7Days.length - 1 - idx}d`
  );

  const weeklySeries = last7Days.map((date) => {
    const dateKey = date.toISOString().split("T")[0];
    const dayEntries = entries.filter((e) => e.date === dateKey);
    if (dayEntries.length === 0) return null;
    const total = dayEntries.reduce((sum, e) => sum + e.score, 0);
    return Number((total / dayEntries.length).toFixed(1));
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
    const total = monthEntries.reduce((sum, e) => sum + e.score, 0);
    return Number((total / monthEntries.length).toFixed(1));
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

  const ptWeekdays = [
    "domingo",
    "segunda",
    "terça",
    "quarta",
    "quinta",
    "sexta",
    "sábado",
  ];

  const weekStart = (() => {
    const d = new Date();
    const day = d.getDay();
    const diffToMonday = (day + 6) % 7;
    d.setDate(d.getDate() - diffToMonday);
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
  const weeklyBestDays = weeklySorted.slice(0, 2).map((x) => ptWeekdays[x.wd]);
  const weeklyLowDays = weeklySorted.slice(-2).map((x) => ptWeekdays[x.wd]);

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
    .map((x) => ptWeekdays[x.wd]);

  return (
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
      <HomeHero todayAverage={todayAverage} />

      <PrimaryButton
        title="Registrar disposição agora"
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
        title="Insights automáticos"
        icon="bulb"
        items={insights}
      />

      <InsightsSection
        title="Sugestões de hábitos"
        icon="leaf"
        items={habitIdeas}
      />

      <MotivationLinks />

      <InsightsSection
        title="Dicas por IA"
        icon="chatbox-ellipses-outline"
        items={aiTips}
        loading={aiLoading}
        emptyMessage="Registre alguns dias de energia para liberar dicas personalizadas."
      />
    </ScrollView>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 24, paddingBottom: 48, gap: 20 },
  });
