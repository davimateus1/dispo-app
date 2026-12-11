import { useEffect, useRef, useState, type ComponentRef } from "react";
import { Modal, View, Text, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path } from "react-native-svg";
import Animated, { FadeIn, FadeInDown, ZoomIn } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StreakFlame } from "@/components/streak/StreakFlame";
import { Flame } from "@/components/streak/Flame";
import { shareView } from "@/services/shareImage";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { STREAK_TIERS, type StreakTier } from "@/utils/streakTiers";
import { lightColors } from "@/theme/colors";
import { track } from "@/services/telemetry";
import { askForReview } from "@/services/review";

type State = { tier: StreakTier; streak: number; levelUp: boolean };

// Single host mounted at the root (same pattern as DialogHost).
let present: ((s: State | null) => void) | null = null;

/** Full-screen moment when the streak reaches a new tier (or to share the current one). */
export function showCelebration(tier: StreakTier, streak: number, levelUp = true) {
  if (levelUp) track("tier_up", { tier: tier.id });
  present?.({ tier, streak, levelUp });
}

const BG = "#0D0B1C"; // the room around the poster
// The poster always uses the light-theme brand gradient so shared images look the same everywhere.
const BRAND = lightColors.hero;
const BOLT = "M13.5 2 4.5 13.5H11L10 22l9.5-12H13z";

export function CelebrationHost() {
  const [state, setState] = useState<State | null>(null);

  useEffect(() => {
    present = (s) => {
      setState(s);
      if (s?.levelUp) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    };
    return () => {
      present = null;
    };
  }, []);

  if (!state) return null;
  const close = () => {
    setState(null);
    // A new tier is a happy moment: the best time to ask for a store rating (once, from Chama on).
    if (state.levelUp && state.tier.min >= 7) askForReview();
  };
  return <Celebration {...state} onClose={close} />;
}

function Celebration({ tier, streak, levelUp, onClose }: State & { onClose: () => void }) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [sharing, setSharing] = useState(false);
  const posterRef = useRef<ComponentRef<typeof View>>(null);

  const share = async () => {
    setSharing(true);
    try {
      track("celebration_share", { tier: tier.id, levelUp });
      await shareView(posterRef, t("celebrate.shareTitle"));
    } finally {
      setSharing(false);
    }
  };

  const shareButton = (primary: boolean) => (
    <Pressable
      onPress={share}
      disabled={sharing}
      accessibilityRole="button"
      style={({ pressed }) => [primary ? styles.primary : styles.secondary, pressed && { opacity: 0.8 }]}
    >
      {sharing ? (
        <ActivityIndicator color={primary ? BRAND[0] : "#fff"} />
      ) : (
        <>
          <Ionicons name="share-social-outline" size={18} color={primary ? BRAND[0] : "#fff"} />
          <Text style={primary ? styles.primaryText : styles.secondaryText}>{t("celebrate.share")}</Text>
        </>
      )}
    </Pressable>
  );

  const closeButton = (primary: boolean) => (
    <Pressable
      onPress={onClose}
      accessibilityRole="button"
      style={({ pressed }) => [primary ? styles.primary : styles.secondary, pressed && { opacity: 0.8 }]}
    >
      <Text style={primary ? styles.primaryText : styles.secondaryText}>{t("celebrate.continue")}</Text>
    </Pressable>
  );

  return (
    <Modal visible transparent statusBarTranslucent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.root, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}>
        <Animated.Text entering={FadeIn.duration(400)} style={styles.eyebrow}>
          {t(levelUp ? "celebrate.eyebrow" : "celebrate.eyebrowShare")}
        </Animated.Text>

        {/* The poster: exactly what gets shared (story format, 9:16). */}
        <Animated.View entering={ZoomIn.duration(450)} style={styles.posterWrap}>
          <View ref={posterRef} collapsable={false} style={styles.poster}>
            <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
            {/* Brand watermark: the Dispo bolt, large and faint. */}
            <Svg width="78%" height="62%" viewBox="0 0 24 24" style={styles.watermark}>
              <Path d={BOLT} fill="#FFFFFF" opacity={0.07} />
            </Svg>

            <View style={styles.posterTop}>
              <View style={styles.brand}>
                <View style={styles.logo}>
                  <Ionicons name="flash" size={16} color={BRAND[0]} />
                </View>
                <Text style={styles.brandText}>Dispo</Text>
              </View>
              <View style={styles.tierChip}>
                <Flame palette={tier.flame} size={13} />
                <Text style={styles.tierChipText}>{t(`streak.tiers.${tier.id}`)}</Text>
              </View>
            </View>

            <View style={styles.center}>
              <StreakFlame tier={tier} size={96} />
              <AnimatedNumber value={streak} height={96} delay={350} style={styles.count} />
              <Text style={styles.days}>{t("celebrate.daysLabel", { count: streak })}</Text>
              <Animated.Text entering={FadeInDown.delay(500).duration(450)} style={styles.line}>
                {t(`celebrate.lines.${tier.id}`)}
              </Animated.Text>
            </View>

            <View style={styles.journey}>
              {STREAK_TIERS.slice(1).map((tr) => {
                const reached = streak >= tr.min;
                const current = tr.id === tier.id;
                return (
                  <View key={tr.id} style={styles.step}>
                    <View style={[styles.stepDot, reached && styles.stepReached, current && styles.stepCurrent]}>
                      {reached ? (
                        <Flame palette={tr.flame} size={14} />
                      ) : (
                        <MaterialCommunityIcons name="lock" size={11} color="rgba(255,255,255,0.45)" />
                      )}
                    </View>
                    <Text style={[styles.stepLabel, reached && { color: "#fff" }]}>{tr.min}d</Text>
                  </View>
                );
              })}
            </View>

            <Text style={styles.slogan}>{t("common.slogan")}</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(350).duration(400)} style={styles.actions}>
          {/* Level-up: continuing is the main action. Sharing mode: sharing is. */}
          {levelUp ? closeButton(true) : shareButton(true)}
          {levelUp ? shareButton(false) : closeButton(false)}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG, paddingHorizontal: 24, gap: 16 },
  eyebrow: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 2,
    textAlign: "center",
  },
  posterWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  poster: {
    height: "100%",
    maxWidth: "100%",
    aspectRatio: 9 / 16,
    borderRadius: 28,
    overflow: "hidden",
    padding: 20,
    justifyContent: "space-between",
  },
  watermark: { position: "absolute", right: "-18%", bottom: "-6%" },
  posterTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brand: { flexDirection: "row", alignItems: "center", gap: 8 },
  logo: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  brandText: { color: "#fff", fontSize: 18, fontWeight: "800", letterSpacing: 0.2 },
  tierChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.16)",
  },
  tierChipText: { color: "#fff", fontSize: 12, fontWeight: "800" },
  center: { alignItems: "center" },
  count: {
    color: "#fff",
    fontSize: 88,
    fontWeight: "900",
    marginTop: -8,
    fontVariant: ["tabular-nums"],
  },
  days: { color: "rgba(255,255,255,0.9)", fontSize: 18, fontWeight: "700" },
  line: {
    color: "rgba(255,255,255,0.78)",
    fontSize: 15,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 12,
    maxWidth: 260,
  },
  journey: { flexDirection: "row", justifyContent: "space-between" },
  step: { alignItems: "center", gap: 4 },
  stepDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  stepReached: { backgroundColor: "rgba(255,255,255,0.2)" },
  stepCurrent: { borderWidth: 2, borderColor: "#fff" },
  stepLabel: { color: "rgba(255,255,255,0.5)", fontSize: 11, fontWeight: "700" },
  slogan: { color: "rgba(255,255,255,0.75)", fontSize: 13, fontWeight: "600", textAlign: "center" },
  actions: { gap: 10 },
  primary: {
    minHeight: 54,
    borderRadius: 16,
    backgroundColor: "#fff",
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: { color: "#1E1B39", fontSize: 16, fontWeight: "800" },
  secondary: {
    minHeight: 54,
    borderRadius: 16,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  secondaryText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
