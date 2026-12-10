import { useEffect, useRef, useState } from "react";
import { View, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import Svg, { Path } from "react-native-svg";
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useTheme } from "@/theme/ThemeProvider";
import { useAuth } from "@/hooks/AuthContext";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const BOLT = "M13.5 2 L4.5 13.5 H11 L10 22 L19.5 10 H13 Z";
const BOLT_LENGTH = 62; // approximate perimeter in viewBox units
const MIN_SPLASH_MS = 1500;

export default function SplashScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { colors } = useTheme();
  const { user, loading: authLoading } = useAuth();
  const reduceMotion = useReducedMotion();
  const hasNavigated = useRef(false);
  const [minTimeDone, setMinTimeDone] = useState(false);

  // One authored moment: the bolt is drawn, then filled.
  const draw = useSharedValue(reduceMotion ? 1 : 0);
  const fill = useSharedValue(reduceMotion ? 1 : 0);
  useEffect(() => {
    draw.value = withTiming(1, { duration: 700, easing: Easing.inOut(Easing.cubic) });
    fill.value = withDelay(600, withTiming(1, { duration: 300 }));
    const timer = setTimeout(() => setMinTimeDone(true), MIN_SPLASH_MS);
    return () => clearTimeout(timer);
  }, []);
  const boltProps = useAnimatedProps(() => ({
    strokeDashoffset: BOLT_LENGTH * (1 - draw.value),
    fillOpacity: fill.value,
  }));

  useEffect(() => {
    if (authLoading || !minTimeDone || hasNavigated.current) return;
    hasNavigated.current = true;
    router.replace(user ? "/(tabs)" : "/login");
  }, [user, authLoading, minTimeDone]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Svg width={72} height={72} viewBox="0 0 24 24">
        <AnimatedPath
          d={BOLT}
          fill={colors.primary}
          stroke={colors.primary}
          strokeWidth={1}
          strokeLinejoin="round"
          strokeDasharray={[BOLT_LENGTH, BOLT_LENGTH]}
          animatedProps={boltProps}
        />
      </Svg>
      <Animated.Text
        entering={FadeInDown.delay(550).duration(500).easing(Easing.out(Easing.cubic))}
        style={[styles.name, { color: colors.text }]}
      >
        Dispo
      </Animated.Text>
      <Animated.Text
        entering={FadeIn.delay(850).duration(500)}
        style={[styles.slogan, { color: colors.textSecondary }]}
      >
        {t("common.slogan")}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  name: { fontSize: 34, fontWeight: "700", letterSpacing: 0.3, marginTop: 14 },
  slogan: { fontSize: 15, marginTop: 6 },
});
