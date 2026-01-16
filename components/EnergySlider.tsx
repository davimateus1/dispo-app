import { View, Text, StyleSheet } from "react-native";
import { useMemo } from "react";
import { useTheme } from "@/theme/ThemeProvider";
import { useTranslation } from "react-i18next";
import Slider from "@react-native-community/slider";

interface EnergySliderProps {
  value: number;
  onValueChange: (value: number) => void;
  disabled?: boolean;
}

export function EnergySlider({
  value,
  onValueChange,
  disabled = false,
}: EnergySliderProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={[styles.container, disabled && styles.disabled]}>
      <View style={styles.valueContainer}>
        <Text style={styles.valueText}>{Math.round(value)}</Text>
      </View>

      <View style={styles.sliderContainer}>
        <Text style={styles.label}>{t("checkIn.low")}</Text>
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
          disabled={disabled}
        />
        <Text style={styles.label}>{t("checkIn.high")}</Text>
      </View>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    container: {
      paddingVertical: 24,
    },
    disabled: {
      opacity: 0.5,
      pointerEvents: "none" as const,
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
  });
