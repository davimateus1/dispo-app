"use client"
import { View, Text, StyleSheet } from "react-native"
import { colors } from "@/theme/colors"
import Slider from "@react-native-community/slider"

interface EnergySliderProps {
  value: number
  onValueChange: (value: number) => void
}

export function EnergySlider({ value, onValueChange }: EnergySliderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.valueContainer}>
        <Text style={styles.valueText}>{Math.round(value)}</Text>
      </View>

      <View style={styles.sliderContainer}>
        <Text style={styles.label}>Baixo</Text>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={10}
          step={1}
          value={value}
          onValueChange={onValueChange}
          minimumTrackTintColor={colors.primary}
          maximumTrackTintColor={colors.border}
          thumbTintColor={colors.primary}
        />
        <Text style={styles.label}>Alto</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 24,
  },
  valueContainer: {
    alignItems: "center",
    marginBottom: 24,
  },
  valueText: {
    fontSize: 64,
    fontWeight: "700",
    color: colors.primary,
  },
  sliderContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  slider: {
    flex: 1,
    height: 40,
  },
  label: {
    fontSize: 14,
    color: colors.textSecondary,
  },
})
