import { useEffect, useRef, useState, type ComponentRef } from "react";
import { Modal, View, Text, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown, ZoomIn } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StreakFlame } from "@/components/streak/StreakFlame";
import { shareView } from "@/services/shareImage";
import type { StreakTier } from "@/utils/streakTiers";

type State = { tier: StreakTier; streak: number; levelUp: boolean };

// Single host mounted at the root (same pattern as DialogHost).
let present: ((s: State | null) => void) | null = null;

/** Full-screen moment when the streak reaches a new tier. */
export function showCelebration(tier: StreakTier, streak: number, levelUp = true) {
  present?.({ tier, streak, levelUp });
}

const BG = "#100E22"; // same deep night in both themes: it's a "moment"

export function CelebrationHost() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [state, setState] = useState<State | null>(null);
  const [sharing, setSharing] = useState(false);
  const cardRef = useRef<ComponentRef<typeof View>>(null);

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
  const { tier, streak, levelUp } = state;
  const tierName = t(`streak.tiers.${tier.id}`);
  const accent = tier.flame.inner[0];

  const share = async () => {
    setSharing(true);
    try {
      await shareView(cardRef, t("celebrate.shareTitle"));
    } finally {
      setSharing(false);
    }
  };

  return (
    <Modal visible transparent statusBarTranslucent animationType="fade" onRequestClose={() => setState(null)}>
      <View style={[styles.root, { backgroundColor: BG }, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
        {/* Capturable card: what gets shared as an image. */}
        <View ref={cardRef} collapsable={false} style={[styles.card, { backgroundColor: BG }]}>
          <Animated.Text entering={FadeIn.delay(150).duration(500)} style={[styles.eyebrow, { color: accent }]}>
            {t(levelUp ? "celebrate.eyebrow" : "celebrate.eyebrowShare")}
          </Animated.Text>
          <Animated.View entering={ZoomIn.duration(650)}>
            <StreakFlame tier={tier} size={120} />
          </Animated.View>
          <Animated.Text entering={FadeInDown.delay(350).duration(500)} style={styles.tier}>
            {tierName}
          </Animated.Text>
          <Animated.Text entering={FadeInDown.delay(450).duration(500)} style={styles.days}>
            {t("celebrate.days", { count: streak })}
          </Animated.Text>
          <Animated.Text entering={FadeInDown.delay(550).duration(500)} style={styles.line}>
            {t(`celebrate.lines.${tier.id}`)}
          </Animated.Text>
          <View style={styles.brand}>
            <Ionicons name="flash" size={14} color="rgba(255,255,255,0.55)" />
            <Text style={styles.brandText}>Dispo</Text>
          </View>
        </View>

        <Animated.View entering={FadeInDown.delay(700).duration(500)} style={styles.actions}>
          <Pressable
            onPress={() => setState(null)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.primary, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.primaryText}>{t("celebrate.continue")}</Text>
          </Pressable>
          <Pressable
            onPress={share}
            disabled={sharing}
            accessibilityRole="button"
            style={({ pressed }) => [styles.secondary, pressed && { opacity: 0.7 }]}
          >
            {sharing ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="share-social-outline" size={18} color="#fff" />
                <Text style={styles.secondaryText}>{t("celebrate.share")}</Text>
              </>
            )}
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 24, justifyContent: "space-between" },
  card: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 32,
    paddingHorizontal: 8,
    borderRadius: 28,
    overflow: "hidden",
  },
  eyebrow: { fontSize: 13, fontWeight: "800", letterSpacing: 2, marginBottom: 8 },
  tier: { color: "#fff", fontSize: 40, fontWeight: "800", marginTop: 8 },
  days: { color: "rgba(255,255,255,0.85)", fontSize: 18, fontWeight: "600", marginTop: 4 },
  line: {
    color: "rgba(255,255,255,0.65)",
    fontSize: 16,
    lineHeight: 23,
    textAlign: "center",
    marginTop: 16,
    maxWidth: 300,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 32 },
  brandText: { color: "rgba(255,255,255,0.55)", fontSize: 14, fontWeight: "800" },
  actions: { gap: 10 },
  primary: {
    minHeight: 54,
    borderRadius: 16,
    backgroundColor: "#fff",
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
