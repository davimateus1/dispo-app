import { View, Text, StyleSheet } from "react-native"
import { colors } from "@/theme/colors"

interface PeriodChartProps {
  morning: number
  afternoon: number
  night: number
}

export function PeriodChart({ morning, afternoon, night }: PeriodChartProps) {
  const maxValue = 10
  const periods = [
    { label: "Manhã", value: morning, key: "morning" },
    { label: "Tarde", value: afternoon, key: "afternoon" },
    { label: "Noite", value: night, key: "night" },
  ]

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Comparação entre manhã, tarde e noite</Text>
      <View style={styles.barsContainer}>
        {periods.map((period) => (
          <View key={period.key} style={styles.barWrapper}>
            <View style={styles.barContainer}>
              <View style={[styles.bar, { height: `${(period.value / maxValue) * 100}%` }]} />
            </View>
            <Text style={styles.label}>{period.label}</Text>
          </View>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 24,
  },
  barsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-end",
    height: 150,
  },
  barWrapper: {
    alignItems: "center",
    flex: 1,
  },
  barContainer: {
    width: 60,
    height: 120,
    backgroundColor: colors.surface,
    borderRadius: 30,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  bar: {
    width: "100%",
    backgroundColor: colors.primary,
    borderRadius: 30,
  },
  label: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 8,
  },
})
