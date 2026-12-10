import { useEffect, useMemo, useRef, useState } from "react";
import { Text, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/theme/ThemeProvider";
import { tint } from "@/theme/colors";

type Tone = "success" | "error" | "info";
type ToastState = { id: number; message: string; tone: Tone };

let push: ((t: ToastState) => void) | null = null;
let pending: ToastState | null = null; // shown once the host mounts (e.g. raised during app start)
let seq = 0;

/** Brief, non-blocking confirmation shown at the top of the screen. */
export function showToast(message: string, tone: Tone = "success") {
  const t = { id: ++seq, message, tone };
  if (push) push(t);
  else pending = t;
}

export function ToastHost() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    push = (t) => {
      setToast(t);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setToast(null), 2600);
    };
    if (pending) {
      push(pending);
      pending = null;
    }
    return () => {
      push = null;
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  if (!toast) return null;

  const tone = { success: colors.success, error: colors.error, info: colors.primary }[toast.tone];
  const icon = { success: "checkmark-circle", error: "alert-circle", info: "information-circle" }[
    toast.tone
  ] as keyof typeof Ionicons.glyphMap;

  return (
    <View pointerEvents="none" style={[styles.wrap, { top: insets.top + 8 }]}>
      <Animated.View
        key={toast.id}
        entering={FadeInUp.duration(250)}
        exiting={FadeOutUp.duration(200)}
        style={styles.toast}
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
      >
        <View style={[styles.icon, { backgroundColor: tint(tone, 0.18) }]}>
          <Ionicons name={icon} size={20} color={tone} />
        </View>
        <Text style={styles.text} numberOfLines={2}>
          {toast.message}
        </Text>
      </Animated.View>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    wrap: { position: "absolute", left: 16, right: 16, alignItems: "center", zIndex: 1000 },
    toast: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      maxWidth: 420,
      paddingVertical: 12,
      paddingLeft: 12,
      paddingRight: 18,
      borderRadius: 18,
      backgroundColor: colors.cardBackground,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.18,
      shadowRadius: 18,
      elevation: 10,
    },
    icon: { width: 34, height: 34, borderRadius: 12, alignItems: "center", justifyContent: "center" },
    text: { flexShrink: 1, fontSize: 15, fontWeight: "600", color: colors.text },
  });
