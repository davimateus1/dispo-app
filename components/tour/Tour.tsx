import { ComponentRef, createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { View, Text, Pressable, StyleSheet, BackHandler } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Svg, { Defs, Mask, Rect } from "react-native-svg";
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/theme/ThemeProvider";
import { PrimaryButton } from "@/components/PrimaryButton";
import { AuthService } from "@/services/auth";
import { track } from "@/services/telemetry";

type Box = { x: number; y: number; width: number; height: number };
type Measure = () => Promise<Box | null>;

// Spotlight steps, in order. Each id is registered by a screen with useTourTarget.
const STEPS = ["hero", "checkin", "coach", "streak", "tabs"] as const;
type StepId = (typeof STEPS)[number];

const AnimatedRect = Animated.createAnimatedComponent(Rect);
const PAD = 8;
const doneKey = () => `@dispo_tour_done:${AuthService.getCurrentUser()?.uid ?? "guest"}`;

const TourContext = createContext<{
  register: (id: StepId, measure: Measure) => () => void;
  start: () => void;
} | null>(null);

export const useTour = () => {
  const ctx = useContext(TourContext);
  if (!ctx) throw new Error("useTour must be used inside TourProvider");
  return ctx;
};

/** Attach the returned ref to the view a tour step should spotlight. */
export function useTourTarget(id: StepId) {
  const { register } = useTour();
  const ref = useRef<ComponentRef<typeof View>>(null);
  useEffect(
    () =>
      register(id, () => new Promise((resolve) => {
        if (!ref.current) return resolve(null);
        ref.current.measureInWindow((x, y, width, height) =>
          resolve(width && height ? { x, y, width, height } : null)
        );
      })),
    [id]
  );
  return ref;
}

/** First run: starts the tour once per account. */
export async function shouldShowTour() {
  try {
    return (await AsyncStorage.getItem(doneKey())) !== "1";
  } catch {
    return false;
  }
}

export function TourProvider({ children }: { children: ReactNode }) {
  const targets = useRef(new Map<StepId, Measure>());
  const [index, setIndex] = useState<number | null>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  // The overlay lives in the same window as the app. Measuring its own origin
  // and subtracting it makes the spotlight exact on every device (status bar,
  // edge-to-edge, cutouts), with no platform guesses.
  const rootRef = useRef<ComponentRef<typeof View>>(null);
  const measureRoot = () =>
    new Promise<Box | null>((resolve) =>
      rootRef.current
        ? rootRef.current.measureInWindow((x, y, width, height) => resolve({ x, y, width, height }))
        : resolve(null)
    );

  const register = useCallback((id: StepId, measure: Measure) => {
    targets.current.set(id, measure);
    return () => {
      if (targets.current.get(id) === measure) targets.current.delete(id);
    };
  }, []);

  const finish = useCallback(() => {
    track("tour_done");
    setIndex(null);
    setBox(null);
    AsyncStorage.setItem(doneKey(), "1").catch(() => {});
  }, []);

  // Measure the target of step `i`; skip steps whose target isn't on screen.
  const goTo = useCallback(
    async (i: number) => {
      for (let n = i; n < STEPS.length; n++) {
        const [measured, root] = await Promise.all([targets.current.get(STEPS[n])?.(), measureRoot()]);
        if (measured && root) {
          setSize({ width: root.width, height: root.height });
          setBox({ ...measured, x: measured.x - root.x, y: measured.y - root.y });
          setIndex(n);
          return;
        }
      }
      finish();
    },
    [finish]
  );

  const start = useCallback(() => goTo(0), [goTo]);
  const value = useMemo(() => ({ register, start }), [register, start]);

  return (
    <TourContext.Provider value={value}>
      {children}
      <View ref={rootRef} collapsable={false} pointerEvents="none" style={StyleSheet.absoluteFill} />
      {index !== null && box && (
        <Spotlight
          step={STEPS[index]}
          index={index}
          box={box}
          size={size}
          onNext={() => (index === STEPS.length - 1 ? finish() : goTo(index + 1))}
          onSkip={finish}
        />
      )}
    </TourContext.Provider>
  );
}

function Spotlight({
  step,
  index,
  box,
  size,
  onNext,
  onSkip,
}: {
  step: StepId;
  index: number;
  box: Box;
  size: { width: number; height: number };
  onNext: () => void;
  onSkip: () => void;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { width: W, height: H } = size;

  // Android back = skip the tour.
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      onSkip();
      return true;
    });
    return () => sub.remove();
  }, [onSkip]);
  const styles = useMemo(() => createStyles(colors), [colors]);
  const last = index === STEPS.length - 1;

  // The hole glides between targets.
  const x = useSharedValue(box.x - PAD);
  const y = useSharedValue(box.y - PAD);
  const w = useSharedValue(box.width + PAD * 2);
  const h = useSharedValue(box.height + PAD * 2);
  useEffect(() => {
    const cfg = { duration: 380, easing: Easing.out(Easing.cubic) };
    x.value = withTiming(box.x - PAD, cfg);
    y.value = withTiming(box.y - PAD, cfg);
    w.value = withTiming(box.width + PAD * 2, cfg);
    h.value = withTiming(box.height + PAD * 2, cfg);
  }, [box]);
  const holeProps = useAnimatedProps(() => ({ x: x.value, y: y.value, width: w.value, height: h.value }));

  // Card goes on whichever side has room, so it never covers the target.
  const spaceBelow = H - (box.y + box.height + PAD + 16);
  const spaceAbove = box.y - PAD - 16;
  const below = spaceBelow >= 300 || spaceBelow > spaceAbove;
  const cardPos = below
    ? { top: box.y + box.height + PAD + 16 }
    : { bottom: H - box.y + PAD + 16 };

  return (
    <Animated.View entering={FadeIn.duration(250)} style={[StyleSheet.absoluteFill, { zIndex: 1000, elevation: 1000 }]}>
        <Svg width={W} height={H}>
          <Defs>
            <Mask id="hole">
              <Rect x={0} y={0} width={W} height={H} fill="#FFFFFF" />
              <AnimatedRect animatedProps={holeProps} rx={18} fill="#000000" />
            </Mask>
          </Defs>
          <Rect x={0} y={0} width={W} height={H} fill="rgba(10, 8, 28, 0.74)" mask="url(#hole)" />
        </Svg>

        <Animated.View key={step} entering={FadeInDown.duration(300)} style={[styles.card, cardPos]}>
          <Text style={styles.counter}>
            {index + 1} / {STEPS.length}
          </Text>
          <Text style={styles.title}>{t(`tour.${step}.title`)}</Text>
          <Text style={styles.text}>{t(`tour.${step}.text`)}</Text>
          <View style={styles.dots}>
            {STEPS.map((s, i) => (
              <View key={s} style={[styles.dot, i === index && styles.dotActive]} />
            ))}
          </View>
          <View style={styles.actions}>
            {!last && (
              <Pressable onPress={onSkip} hitSlop={10} accessibilityRole="button" style={styles.skip}>
                <Text style={styles.skipText}>{t("tour.skip")}</Text>
              </Pressable>
            )}
            <View style={{ flex: 1 }}>
              <PrimaryButton title={t(last ? "tour.done" : "tour.next")} onPress={onNext} />
            </View>
          </View>
        </Animated.View>
    </Animated.View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    card: {
      position: "absolute",
      left: 20,
      right: 20,
      backgroundColor: colors.cardBackground,
      borderRadius: 22,
      padding: 20,
      gap: 8,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.25,
      shadowRadius: 20,
      elevation: 12,
    },
    counter: { fontSize: 12, fontWeight: "700", color: colors.primary, letterSpacing: 0.5 },
    title: { fontSize: 19, fontWeight: "800", color: colors.text },
    text: { fontSize: 15, lineHeight: 22, color: colors.textSecondary },
    dots: { flexDirection: "row", gap: 6, marginTop: 6 },
    dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
    dotActive: { width: 18, backgroundColor: colors.primary },
    actions: { flexDirection: "row", alignItems: "center", gap: 16, marginTop: 10 },
    skip: { paddingHorizontal: 4, minHeight: 44, justifyContent: "center" },
    skipText: { fontSize: 15, fontWeight: "700", color: colors.textSecondary },
  });
