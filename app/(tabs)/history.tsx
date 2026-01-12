import { View, Text, StyleSheet, FlatList, ScrollView } from "react-native";
import { useCallback, useMemo, useState } from "react";
import { useFocusEffect } from "expo-router";
import { useEnergyData } from "@/hooks/useEnergyData";
import { SkeletonCard } from "@/components/Skeleton";
import type { EnergyEntry, Period } from "@/types";
import { useTheme } from "@/theme/ThemeProvider";
import { calculateStreak } from "@/utils/streakUtils";
import { getLocalDateKey } from "@/utils/dateUtils";
import { StatsSummary } from "@/components/history/StatsSummary";
import { StreakHighlight } from "@/components/history/StreakHighlight";
import { BestPeriodCard } from "@/components/history/BestPeriodCard";
import { TrendCard } from "@/components/history/TrendCard";
import { TrendChart } from "@/components/history/TrendChart";
import { FilterChips } from "@/components/history/FilterChips";
import { EntryCard } from "@/components/history/EntryCard";

type EnergyLevel = "all" | "high" | "medium" | "low";
type SortBy = "recent" | "highest" | "lowest";
type DateRange = "all" | "7days" | "30days";

export default function HistoryScreen() {
  const { entries, refresh } = useEnergyData();
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<Period | "all">("all");
  const [selectedEnergyLevel, setSelectedEnergyLevel] =
    useState<EnergyLevel>("all");
  const [sortBy, setSortBy] = useState<SortBy>("recent");
  const [dateRange, setDateRange] = useState<DateRange>("all");
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const getPeriodLabel = useCallback((period: Period | "all") => {
    switch (period) {
      case "morning":
        return "Manhã";
      case "afternoon":
        return "Tarde";
      case "night":
        return "Noite";
      default:
        return "Todos";
    }
  }, []);

  const getEnergyLevel = useCallback(
    (score: number) => {
      if (score >= 7)
        return { label: "Alta", color: colors.success, key: "high" as const };
      if (score >= 4)
        return {
          label: "Média",
          color: colors.warning,
          key: "medium" as const,
        };
      return { label: "Baixa", color: colors.error, key: "low" as const };
    },
    [colors]
  );

  useFocusEffect(
    useCallback(() => {
      setIsInitialLoad(false);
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

    const streak = calculateStreak(entries);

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
                (dayEntries.reduce((a, b) => a + b.score, 0) / 3) * 10
              ) / 10
            : 0;

        data.push({
          day: date.toLocaleDateString("pt-BR", {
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
  ]);

  const renderEntry = ({ item }: { item: EnergyEntry }) => (
    <EntryCard
      entry={item}
      getPeriodLabel={getPeriodLabel}
      getEnergyLevel={getEnergyLevel}
    />
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Histórico de Disposição</Text>
        <Text style={styles.subtitle}>
          {filteredEntries.length}{" "}
          {filteredEntries.length === 1 ? "registro" : "registros"} filtrado
          {filteredEntries.length !== 1 ? "s" : ""}
        </Text>
      </View>

      {isInitialLoad ? (
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={{ paddingHorizontal: 24 }}>
            <View style={{ flexDirection: "row", gap: 12, marginBottom: 20 }}>
              <SkeletonCard marginVertical={8} />
              <SkeletonCard marginVertical={8} />
              <SkeletonCard marginVertical={8} />
            </View>
            <SkeletonCard marginVertical={8} />
            <View style={{ marginBottom: 16 }} />
            <SkeletonCard marginVertical={8} />
            <View style={{ marginBottom: 16 }} />
            <SkeletonCard marginVertical={8} />
            <SkeletonCard marginVertical={8} />
            <SkeletonCard marginVertical={8} />
          </View>
        </ScrollView>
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
            Nenhum registro ainda
          </Text>
          <Text
            style={{
              fontSize: 14,
              color: colors.textSecondary,
              textAlign: "center",
            }}
          >
            Comece a registrar sua disposição para ver seu histórico
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredEntries}
          renderItem={renderEntry}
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

              <FilterChips
                title="Período"
                options={[
                  { label: "Todos", value: "all" },
                  { label: "Últimos 7 dias", value: "7days" },
                  { label: "Últimos 30 dias", value: "30days" },
                ]}
                value={dateRange}
                onChange={setDateRange}
              />

              <FilterChips
                title="Ordenar por"
                options={[
                  { label: "Mais Recente", value: "recent" },
                  { label: "Maior Score", value: "highest" },
                  { label: "Menor Score", value: "lowest" },
                ]}
                value={sortBy}
                onChange={setSortBy}
              />

              <FilterChips
                title="Período do Dia"
                options={[
                  { label: "Todos", value: "all" },
                  { label: "Manhã", value: "morning" },
                  { label: "Tarde", value: "afternoon" },
                  { label: "Noite", value: "night" },
                ]}
                value={selectedPeriod}
                onChange={setSelectedPeriod}
              />

              <FilterChips
                title="Nível de Disposição"
                options={[
                  { label: "Todos", value: "all" },
                  { label: "Alta", value: "high" },
                  { label: "Média", value: "medium" },
                  { label: "Baixa", value: "low" },
                ]}
                value={selectedEnergyLevel}
                onChange={setSelectedEnergyLevel}
              />

              {filteredEntries.length === 0 && (
                <View style={styles.noResults}>
                  <Text style={styles.noResultsText}>
                    Nenhum registro encontrado com os filtros selecionados
                  </Text>
                </View>
              )}
            </>
          }
        />
      )}
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 16 },
    title: {
      fontSize: 24,
      fontWeight: "700",
      color: colors.text,
      marginBottom: 4,
    },
    subtitle: { fontSize: 14, color: colors.textSecondary },
    list: { paddingHorizontal: 24, paddingBottom: 24 },
    insightsRow: { marginBottom: 16 },
    noResults: { paddingVertical: 32, alignItems: "center" },
    noResultsText: {
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: "center",
    },
  });
