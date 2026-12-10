import { View, Text, StyleSheet, Pressable } from "react-native";
import { useEffect, useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useTheme } from "@/theme/ThemeProvider";
import { heroGradient } from "@/theme/colors";
import { useTranslation } from "react-i18next";
import type { Period } from "@/types";

const PERIODS = [
  { key: "morning", icon: "alarm-outline" },
  { key: "afternoon", icon: "sunny" },
  { key: "night", icon: "moon" },
] as const;

const currentPeriod = (): Period => {
  const h = new Date().getHours();
  return h < 12 ? "morning" : h < 18 ? "afternoon" : "night";
};

interface HomeHeroProps {
  todayAverage: number | null;
  loggedPeriods: Set<Period>;
  onPeriodPress: (period: Period) => void;
}

export function HomeHero({
  todayAverage,
  loggedPeriods,
  onPeriodPress,
}: HomeHeroProps) {
  const { colors, mode } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const reduceMotion = useReducedMotion();
  const now = currentPeriod();

  // Gentle pulse on the period waiting to be logged.
  const pulse = useSharedValue(1);
  useEffect(() => {
    if (reduceMotion) return;
    pulse.value = withRepeat(withTiming(0.8, { duration: 1600 }), -1, true);
  }, [reduceMotion]);
  const pulseStyle = useAnimatedStyle(() => ({ opacity: pulse.value }));

  const gradient = heroGradient(mode);

  return (
    <LinearGradient
      colors={gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <View style={styles.top}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.greeting}>{t("home.heroGreeting")}</Text>
          <Text style={styles.subtitle}>{t("home.heroSubtitle")}</Text>
        </View>
        {todayAverage !== null && (
          <View style={styles.average}>
            <Text style={styles.averageValue}>{todayAverage.toFixed(1)}</Text>
            <Text style={styles.averageLabel}>{t("home.todayAverageLabel").replace(/:\s*$/, "")}</Text>
          </View>
        )}
      </View>

      <View style={styles.periods}>
        {PERIODS.map(({ key, icon }) => {
          const done = loggedPeriods.has(key);
          const waiting = !done && key === now;
          const pill = (
            <Pressable
              onPress={() => onPeriodPress(key)}
              disabled={done}
              accessibilityRole="button"
              accessibilityState={{ disabled: done }}
              style={({ pressed }) => [
                styles.pill,
                done && styles.pillDone,
                pressed && { opacity: 0.8 },
              ]}
            >
              <Ionicons
                name={done ? "checkmark-circle" : icon}
                size={18}
                color={done ? colors[key] : "#FFFFFF"}
              />
              <Text style={[styles.pillText, done && { color: colors.hero[0] }]}>
                {t(`checkIn.${key}`)}
              </Text>
            </Pressable>
          );
          return (
            <View key={key} style={{ flex: 1 }}>
              {waiting ? (
                <Animated.View style={pulseStyle}>{pill}</Animated.View>
              ) : (
                pill
              )}
            </View>
          );
        })}
      </View>
    </LinearGradient>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    container: {
      borderRadius: 20,
      padding: 20,
      gap: 20,
      shadowColor: colors.hero[0],
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.25,
      shadowRadius: 20,
      elevation: 8,
    },
    top: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
    greeting: { fontSize: 22, fontWeight: "700", color: "#FFFFFF" },
    subtitle: { fontSize: 14, color: "rgba(255,255,255,0.8)", lineHeight: 20 },
    average: { alignItems: "flex-end" },
    averageValue: {
      fontSize: 36,
      fontWeight: "800",
      color: "#FFFFFF",
      fontVariant: ["tabular-nums"],
    },
    averageLabel: { fontSize: 12, color: "rgba(255,255,255,0.8)" },
    periods: { flexDirection: "row", gap: 8 },
    pill: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      minHeight: 44,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: "rgba(255,255,255,0.45)",
      backgroundColor: "rgba(255,255,255,0.08)",
    },
    pillDone: { backgroundColor: "#FFFFFF", borderColor: "#FFFFFF" },
    pillText: { fontSize: 13, fontWeight: "600", color: "#FFFFFF" },
  });
