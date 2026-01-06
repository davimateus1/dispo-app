import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LineChart } from "react-native-chart-kit";
import { Dimensions } from "react-native";
import { useEnergyData } from "@/hooks/useEnergyData";
import { InsightsGenerator } from "@/utils/insights";
import { PeriodChart } from "@/components/PeriodChart";
import { InsightCard } from "@/components/InsightCard";
import { colors } from "@/theme/colors";
import { useState, useCallback } from "react";

const screenWidth = Dimensions.get("window").width;

export default function HomeScreen() {
  const router = useRouter();
  const { entries, getTodayAverage, getPeriodComparison, refresh } =
    useEnergyData();
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [])
  );

  const todayAverage = getTodayAverage();
  const periodData = getPeriodComparison();
  const insights = InsightsGenerator.generateInsights(entries);
  const tips = InsightsGenerator.generateTips(entries);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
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

  const chartData = {
    labels: chartLabels,
    datasets: [
      {
        data: weeklySeries.map((value) => value ?? 0),
      },
    ],
  };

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
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Como você está?</Text>
          {todayAverage !== null && (
            <Text style={styles.todayScore}>
              Média de hoje: {todayAverage.toFixed(1)}
            </Text>
          )}
        </View>
      </View>

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => router.push("/check-in")}
        activeOpacity={0.8}
      >
        <Ionicons name="add-circle" size={24} color={colors.background} />
        <Text style={styles.addButtonText}>Adicionar Entrada</Text>
      </TouchableOpacity>

      {hasWeeklyPoints && (
        <View style={styles.chartCard}>
          <Text style={styles.sectionTitle}>
            Evolução da disposição ao longo dos dias
          </Text>
          <LineChart
            data={chartData}
            width={screenWidth - 72}
            height={200}
            chartConfig={{
              backgroundColor: colors.cardBackground,
              backgroundGradientFrom: colors.cardBackground,
              backgroundGradientTo: colors.cardBackground,
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(74, 222, 128, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(156, 163, 175, ${opacity})`,
              style: { borderRadius: 16 },
              propsForDots: {
                r: "6",
                strokeWidth: "2",
                stroke: colors.primary,
              },
            }}
            bezier
            style={styles.chart}
          />
        </View>
      )}

      <PeriodChart
        morning={periodData.morning}
        afternoon={periodData.afternoon}
        night={periodData.night}
      />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Insights Automáticos</Text>
        {insights.map((insight, index) => (
          <InsightCard
            key={index}
            icon="bulb"
            title="Insight"
            description={insight}
          />
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Dicas por IA</Text>
        {tips.map((tip, index) => (
          <InsightCard key={index} icon="leaf" title="Dica" description={tip} />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24 },
  header: { marginBottom: 24 },
  greeting: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 4,
  },
  todayScore: { fontSize: 14, color: colors.textSecondary },
  addButton: {
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 24,
    gap: 8,
  },
  addButtonText: { color: colors.background, fontSize: 16, fontWeight: "600" },
  chartCard: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  chart: { marginVertical: 8, borderRadius: 16 },
  section: { marginBottom: 24 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 16,
  },
});
