import { useEffect, useMemo, useState } from "react";
import { Modal, View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import i18n from "@/config/i18n";
import { useTheme } from "@/theme/ThemeProvider";
import { tint } from "@/theme/colors";

export type DialogButton = {
  text: string;
  style?: "default" | "cancel" | "destructive";
  onPress?: () => void;
};

type DialogState = { title: string; message?: string; buttons: DialogButton[] };

// Single host mounted at the root; showDialog talks to it.
let present: ((d: DialogState | null) => void) | null = null;

/** Drop-in replacement for Alert.alert, rendered in the app's own style. */
export function showDialog(title: string, message?: string, buttons?: DialogButton[]) {
  const list = buttons?.length ? buttons : [{ text: "OK" }];
  if (present) present({ title, message, buttons: list });
  else console.warn("DialogHost not mounted:", title, message);
}

export function DialogHost() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [dialog, setDialog] = useState<DialogState | null>(null);

  useEffect(() => {
    present = setDialog;
    return () => {
      present = null;
    };
  }, []);

  if (!dialog) return null;

  const close = (button?: DialogButton) => {
    setDialog(null);
    button?.onPress?.();
  };
  const cancel = dialog.buttons.find((b) => b.style === "cancel");
  const danger = dialog.buttons.some((b) => b.style === "destructive");
  const isError = dialog.title === i18n.t("common.error") || dialog.title.toLowerCase().includes("erro");

  const tone = danger || isError ? colors.error : colors.primary;
  const icon = danger ? "warning-outline" : isError ? "alert-circle-outline" : "information-circle-outline";
  // Cancel first (left/top), the committing action last.
  const ordered = [...dialog.buttons].sort(
    (a, b) => Number(b.style === "cancel") - Number(a.style === "cancel")
  );
  const stacked = ordered.length > 2;

  return (
    <Modal transparent visible statusBarTranslucent onRequestClose={() => close(cancel)}>
      <Animated.View entering={FadeIn.duration(180)} style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => cancel && close(cancel)} />
        <Animated.View
          entering={FadeInDown.duration(240)}
          style={styles.card}
          accessibilityRole="alert"
        >
          <View style={[styles.iconWrap, { backgroundColor: tint(tone) }]}>
            <Ionicons name={icon} size={28} color={tone} />
          </View>
          <Text style={styles.title}>{dialog.title}</Text>
          {!!dialog.message && <Text style={styles.message}>{dialog.message}</Text>}

          <View style={[styles.actions, stacked && styles.actionsStacked]}>
            {ordered.map((b) => {
              const isCancel = b.style === "cancel";
              const bg = isCancel
                ? colors.surface
                : b.style === "destructive"
                ? colors.error
                : colors.primary;
              return (
                <Pressable
                  key={b.text}
                  onPress={() => close(b)}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.button,
                    !stacked && { flex: 1 },
                    { backgroundColor: bg },
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <Text
                    style={[
                      styles.buttonText,
                      { color: isCancel ? colors.text : colors.onPrimary },
                      b.style === "destructive" && { color: "#FFFFFF" },
                    ]}
                  >
                    {b.text}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: "rgba(12, 10, 30, 0.55)",
      alignItems: "center",
      justifyContent: "center",
      padding: 24,
    },
    card: {
      width: "100%",
      maxWidth: 380,
      backgroundColor: colors.cardBackground,
      borderRadius: 24,
      padding: 24,
      alignItems: "center",
      gap: 8,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.25,
      shadowRadius: 24,
      elevation: 12,
    },
    iconWrap: {
      width: 56,
      height: 56,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 8,
    },
    title: { fontSize: 19, fontWeight: "800", color: colors.text, textAlign: "center" },
    message: {
      fontSize: 15,
      lineHeight: 22,
      color: colors.textSecondary,
      textAlign: "center",
    },
    actions: { flexDirection: "row", gap: 10, marginTop: 16, alignSelf: "stretch" },
    actionsStacked: { flexDirection: "column-reverse" },
    button: {
      minHeight: 50,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 16,
    },
    buttonText: { fontSize: 16, fontWeight: "700" },
  });
