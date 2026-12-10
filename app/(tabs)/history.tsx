import { View, Text, StyleSheet, FlatList, ScrollView, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useCallback, useMemo, useState } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useEnergyDataContext } from "@/hooks/EnergyDataContext";
import { HistorySkeleton } from "@/components/Skeleton";
import type { EnergyEntry, Period } from "@/types";
import { useTheme } from "@/theme/ThemeProvider";
import { getLocalDateKey } from "@/utils/dateUtils";
import { StatsSummary } from "@/components/history/StatsSummary";
import { StreakHighlight } from "@/components/history/StreakHighlight";
import { BestPeriodCard } from "@/components/history/BestPeriodCard";
import { TrendCard } from "@/components/history/TrendCard";
import { TrendChart } from "@/components/history/TrendChart";
import { FilterChips } from "@/components/history/FilterChips";
import { EntryCard } from "@/components/history/EntryCard";
import { Sheet } from "@/components/Sheet";
import { PrimaryButton } from "@/components/PrimaryButton";
import { usePremium } from "@/hooks/PremiumContext";

type EnergyLevel = "all" | "high" | "medium" | "low";
type SortBy = "recent" | "highest" | "lowest";
type DateRange = "all" | "7days" | "30days";

export default function HistoryScreen() {
  const { t, i18n } = useTranslation();
  const { entries: allEntries, refresh, loading, streak: currentStreak } = useEnergyDataContext();
  // Free plan: the last 30 days; older check-ins stay saved and come back with Dispo+.
  const { isPremium } = usePremium();
  const router = useRouter();
  const entries = useMemo(() => {
    if (isPremium) return allEntries;
    const since = Date.now() - 30 * 24 * 3600_000;
    return allEntries.filter((e) => e.timestamp >= since);
  }, [allEntries, isPremium]);
  const hiddenCount = allEntries.length - entries.length;
  const [showFilters, setShowFilters] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<Period | "all">("all");
  const [selectedEnergyLevel, setSelectedEnergyLevel] =
    useState<EnergyLevel>("all");
  const [sortBy, setSortBy] = useState<SortBy>("recent");
  const [dateRange, setDateRange] = useState<DateRange>("all");
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const localeCode =
    i18n.language === "pt"
      ? "pt-BR"
      : i18n.language === "es"
      ? "es-ES"
      : "en-US";

  const getPeriodLabel = useCallback(
    (period: Period | "all") => {
      switch (period) {
        case "morning":
          return t("checkIn.morning");
        case "afternoon":
          return t("checkIn.afternoon");
        case "night":
          return t("checkIn.night");
        default:
          return t("history.all");
      }
    },
    [t]
  );

  const getEnergyLevel = useCallback(
    (score: number) => {
      if (score >= 7)
        return {
          label: t("history.high"),
          color: colors.success,
          key: "high" as const,
        };
      if (score >= 4)
        return {
          label: t("history.medium"),
          color: colors.warning,
          key: "medium" as const,
        };
      return {
        label: t("history.low"),
        color: colors.error,
        key: "low" as const,
      };
    },
    [colors, t]
  );

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const {
    filteredEntries,
    stats,
    streak,
    missingToday,
    needsAttention,
    bestPeriod,
    trend,
    chartData,
  } = useMemo(() => {
    const now = new Date();
    const sevenDaysAgo = new Date(
      now.getTime() - 7 * 24 * 60 * 60 * 1000
    ).getTime();
    const thirtyDaysAgo = new Date(
      now.getTime() - 30 * 24 * 60 * 60 * 1000
    ).getTime();

    const entriesByDateRange = entries.filter((entry) => {
      if (dateRange === "all") return true;
      if (dateRange === "7days") return entry.timestamp >= sevenDaysAgo;
      if (dateRange === "30days") return entry.timestamp >= thirtyDaysAgo;
      return true;
    });

    let sortedEntries = [...entriesByDateRange];
    if (sortBy === "highest") {
      sortedEntries.sort((a, b) => b.score - a.score);
    } else if (sortBy === "lowest") {
      sortedEntries.sort((a, b) => a.score - b.score);
    } else {
      sortedEntries.sort((a, b) => b.timestamp - a.timestamp);
    }

    const filtered = sortedEntries.filter((entry) => {
      const periodMatch =
        selectedPeriod === "all" || entry.period === selectedPeriod;
      const energyMatch =
        selectedEnergyLevel === "all" ||
        getEnergyLevel(entry.score).key === selectedEnergyLevel;
      return periodMatch && energyMatch;
    });

    const stats = (() => {
      if (entries.length === 0) return { average: 0, highest: 0, lowest: 0 };
      const scores = entries.map((e) => e.score);
      const average =
        Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) /
        10;
      return {
        average,
        highest: Math.max(...scores),
        lowest: Math.min(...scores),
      };
    })();

    const streak = currentStreak;

    const { missingToday, needsAttention } = (() => {
      const counts: Record<string, number> = {};
      entries.forEach((e) => {
        counts[e.date] = (counts[e.date] || 0) + 1;
      });
      const todayKey = getLocalDateKey(new Date());
      const todayCount = counts[todayKey] || 0;
      const missing = Math.max(0, 3 - todayCount);
      const attention = todayCount < 3 && streak > 0;
      return { missingToday: missing, needsAttention: attention };
    })();

    const bestPeriod = (() => {
      if (entries.length === 0) return null;
      const periodStats = {
        morning: [] as number[],
        afternoon: [] as number[],
        night: [] as number[],
      };
      entries.forEach((entry) => {
        periodStats[entry.period].push(entry.score);
      });
      const avg = (arr: number[]) =>
        arr.length
          ? Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 10) / 10
          : 0;
      const periodAverages = {
        morning: avg(periodStats.morning),
        afternoon: avg(periodStats.afternoon),
        night: avg(periodStats.night),
      };
      let best: Period = "morning";
      let highestAvg = periodAverages.morning;
      if (periodAverages.afternoon > highestAvg) {
        best = "afternoon";
        highestAvg = periodAverages.afternoon;
      }
      if (periodAverages.night > highestAvg) {
        best = "night";
      }
      return { period: best, average: highestAvg };
    })();

    const trend = (() => {
      const twoWeeksAgo = now.getTime() - 14 * 24 * 60 * 60 * 1000;
      const oneWeekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;

      const lastWeek = entries.filter(
        (e) => e.timestamp > oneWeekAgo && e.timestamp <= now.getTime()
      );
      const previousWeek = entries.filter(
        (e) => e.timestamp > twoWeeksAgo && e.timestamp <= oneWeekAgo
      );

      if (lastWeek.length === 0 || previousWeek.length === 0) return null;

      const avg = (arr: number[]) =>
        arr.reduce((a, b) => a + b, 0) / arr.length;
      const lastWeekAvg = avg(lastWeek.map((e) => e.score));
      const previousWeekAvg = avg(previousWeek.map((e) => e.score));
      const difference = Math.round((lastWeekAvg - previousWeekAvg) * 10) / 10;

      return {
        direction: difference > 0 ? "up" : difference < 0 ? "down" : "stable",
        difference: Math.abs(difference),
      } as const;
    })();

    const chartData = (() => {
      const days = 7;
      const data: Array<{ day: string; value: number; fullDate: Date }> = [];
      const today = new Date();

      for (let i = days - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        date.setHours(0, 0, 0, 0);
        const nextDate = new Date(date);
        nextDate.setDate(nextDate.getDate() + 1);

        const dayEntries = entries.filter(
          (e) =>
            e.timestamp >= date.getTime() && e.timestamp < nextDate.getTime()
        );

        const avg =
          dayEntries.length > 0
            ? Math.round(
                (dayEntries.reduce((a, b) => a + b.score, 0) / dayEntries.length) * 10
              ) / 10
            : 0;

        data.push({
          day: date.toLocaleDateString(localeCode, {
            weekday: "short",
            day: "numeric",
          }),
          value: avg,
          fullDate: date,
        });
      }

      return data;
    })();

    return {
      filteredEntries: filtered,
      stats,
      streak,
      missingToday,
      needsAttention,
      bestPeriod,
      trend,
      chartData,
    };
  }, [
    entries,
    dateRange,
    sortBy,
    selectedPeriod,
    selectedEnergyLevel,
    getEnergyLevel,
    localeCode,
    currentStreak,
  ]);

  // First screenful cascades in; later rows appear without delay.
  const activeFilters = [
    dateRange !== "all",
    sortBy !== "recent",
    selectedPeriod !== "all",
    selectedEnergyLevel !== "all",
  ].filter(Boolean).length;

  const renderEntry = ({ item, index }: { item: EnergyEntry; index: number }) => (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 6) * 30).duration(250)}>
      <EntryCard
        entry={item}
        getPeriodLabel={getPeriodLabel}
        getEnergyLevel={getEnergyLevel}
      />
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.subtitle}>
          {filteredEntries.length}{" "}
          {filteredEntries.length === 1
            ? `${t("history.registroFound")} ${t("history.filtered")}`
            : `${t("history.registrosFound")} ${t("history.filteredPlural")}`}
        </Text>
        <Pressable
          onPress={() => setShowFilters(true)}
          style={({ pressed }) => [styles.filterButton, pressed && { opacity: 0.8 }]}
          accessibilityRole="button"
        >
          <Ionicons name="options-outline" size={18} color={colors.primary} />
          <Text style={styles.filterButtonText}>{t("history.filters")}</Text>
          {activeFilters > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeFilters}</Text>
            </View>
          )}
        </Pressable>
      </View>

      {loading && entries.length === 0 ? (
        <HistorySkeleton />
      ) : entries.length === 0 ? (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 48,
          }}
        >
          <Text
            style={{
              fontSize: 18,
              fontWeight: "600",
              color: colors.text,
              marginBottom: 8,
            }}
          >
            {t("history.noRecordsYet")}
          </Text>
          <Text
            style={{
              fontSize: 14,
              color: colors.textSecondary,
              textAlign: "center",
            }}
          >
            {t("history.startRecording")}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredEntries}
          renderItem={renderEntry}
          ListFooterComponent={
            hiddenCount > 0 ? (
              <Pressable
                onPress={() => router.push("/plus")}
                accessibilityRole="button"
                style={({ pressed }) => [styles.olderCard, pressed && { opacity: 0.8 }]}
              >
                <Ionicons name="lock-closed" size={20} color={colors.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.olderTitle}>{t("plus.olderTitle", { count: hiddenCount })}</Text>
                  <Text style={styles.olderHint}>{t("plus.olderHint")}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.primary} />
              </Pressable>
            ) : undefined
          }
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <>
              <StatsSummary stats={stats} />

              <View style={{ marginBottom: 24 }}>
                <StreakHighlight
                  streak={streak}
                  missingToday={missingToday}
                  needsAttention={needsAttention}
                />
              </View>

              {bestPeriod && bestPeriod.average > 0 && (
                <View style={styles.insightsRow}>
                  <BestPeriodCard
                    period={bestPeriod.period}
                    average={bestPeriod.average}
                    getPeriodLabel={getPeriodLabel}
                  />
                </View>
              )}

              {trend && (
                <View style={styles.insightsRow}>
                  <TrendCard trend={trend} />
                </View>
              )}

              <TrendChart data={chartData} />

              {/* Separates the overview above from the user's own check-ins below. */}
              <View style={styles.listHeader}>
                <Text style={styles.listTitle} accessibilityRole="header">
                  {t("history.entriesTitle")}
                </Text>
                <Text style={styles.listCount}>{filteredEntries.length}</Text>
              </View>

              {filteredEntries.length === 0 && (
                <View style={styles.noResults}>
                  <Text style={styles.noResultsText}>
                    {t("history.noResultsFiltered")}
                  </Text>
                </View>
              )}
            </>
          }
        />
      )}
      <Sheet
        visible={showFilters}
        title={t("history.filters")}
        onClose={() => setShowFilters(false)}
        footer={
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Pressable
              onPress={() => {
                setDateRange("all");
                setSortBy("recent");
                setSelectedPeriod("all");
                setSelectedEnergyLevel("all");
              }}
              style={({ pressed }) => [styles.clearButton, pressed && { opacity: 0.8 }]}
              accessibilityRole="button"
            >
              <Text style={styles.clearText}>{t("history.clearFilters")}</Text>
            </Pressable>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                title={t("history.showResults", { count: filteredEntries.length })}
                onPress={() => setShowFilters(false)}
              />
            </View>
          </View>
        }
      >
        <FilterChips
          title={t("history.period")}
          options={[
            { label: t("history.all"), value: "all" },
            { label: t("history.last7Days"), value: "7days" },
            { label: t("history.last30Days"), value: "30days" },
          ]}
          value={dateRange}
          onChange={setDateRange}
        />

        <FilterChips
          title={t("history.sortBy")}
          options={[
            { label: t("history.mostRecent"), value: "recent" },
            { label: t("history.highestScore"), value: "highest" },
            { label: t("history.lowestScore"), value: "lowest" },
          ]}
          value={sortBy}
          onChange={setSortBy}
        />

        <FilterChips
          title={t("history.timeOfDay")}
          options={[
            { label: t("history.all"), value: "all" },
            { label: t("history.morning"), value: "morning" },
            { label: t("history.afternoon"), value: "afternoon" },
            { label: t("history.night"), value: "night" },
          ]}
          value={selectedPeriod}
          onChange={setSelectedPeriod}
        />

        <FilterChips
          title={t("history.energyLevel")}
          options={[
            { label: t("history.all"), value: "all" },
            { label: t("history.high"), value: "high" },
            { label: t("history.medium"), value: "medium" },
            { label: t("history.low"), value: "low" },
          ]}
          value={selectedEnergyLevel}
          onChange={setSelectedEnergyLevel}
        />

      </Sheet>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    olderCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 16,
      marginTop: 4,
      marginBottom: 24,
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: colors.primary + "40",
      backgroundColor: colors.primary + "10",
    },
    olderTitle: { fontSize: 15, fontWeight: "800", color: colors.text },
    olderHint: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
    listHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 16,
      marginBottom: 12,
      paddingTop: 20,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    listTitle: { fontSize: 20, fontWeight: "800", color: colors.text },
    listCount: {
      fontSize: 13,
      fontWeight: "800",
      color: colors.primary,
      backgroundColor: colors.primary + "1A",
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      overflow: "hidden",
    },
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 24,
      paddingTop: 8,
      paddingBottom: 16,
    },
    subtitle: { fontSize: 14, color: colors.textSecondary },
    filterButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      minHeight: 40,
      paddingHorizontal: 14,
      borderRadius: 999,
      backgroundColor: colors.cardBackground,
      borderWidth: 1,
      borderColor: colors.border,
    },
    filterButtonText: { fontSize: 14, fontWeight: "700", color: colors.primary },
    filterBadge: {
      minWidth: 20,
      height: 20,
      borderRadius: 10,
      paddingHorizontal: 5,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    filterBadgeText: { fontSize: 11, fontWeight: "800", color: colors.onPrimary },
    clearButton: {
      minHeight: 56,
      paddingHorizontal: 18,
      borderRadius: 14,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
    },
    clearText: { fontSize: 15, fontWeight: "700", color: colors.text },
    list: { paddingHorizontal: 24, paddingBottom: 24 },
    insightsRow: { marginBottom: 16 },
    noResults: { paddingVertical: 32, alignItems: "center" },
    noResultsText: {
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: "center",
    },
  });
