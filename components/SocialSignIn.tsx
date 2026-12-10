import { useEffect, useMemo, useState } from "react";
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, type ThemeMode } from "@/theme/colors";
import { AuthService, type SocialResult } from "@/services/auth";
import { showDialog } from "@/components/Dialog";
import { TermsModal } from "@/components/TermsModal";

/** Google / Apple sign-in block shared by Login and Register. Renders nothing in Expo Go. */
export function SocialSignIn() {
  const { t } = useTranslation();
  const router = useRouter();
  const { colors, mode } = useTheme();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);
  const [apple, setApple] = useState(false);
  const [busy, setBusy] = useState<"google" | "apple" | null>(null);
  const [showTerms, setShowTerms] = useState(false);

  useEffect(() => {
    AuthService.appleAvailable().then(setApple).catch(() => setApple(false));
  }, []);

  if (!AuthService.googleAvailable && !apple) return null;

  const run = async (provider: "google" | "apple") => {
    setBusy(provider);
    try {
      const result: SocialResult =
        provider === "google" ? await AuthService.signInWithGoogle() : await AuthService.signInWithApple();
      if (result) router.replace(result.isNewUser ? "/onboarding" : "/(tabs)");
    } catch (error: any) {
      showDialog(t("common.error"), error.message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.divider}>
        <View style={styles.line} />
        <Text style={styles.dividerText}>{t("auth.orContinueWith")}</Text>
        <View style={styles.line} />
      </View>

      {AuthService.googleAvailable && (
        <Pressable
          onPress={() => run("google")}
          disabled={!!busy}
          accessibilityRole="button"
          style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
        >
          {busy === "google" ? (
            <ActivityIndicator color={colors.text} />
          ) : (
            <>
              <Ionicons name="logo-google" size={20} color={colors.text} />
              <Text style={styles.buttonText}>{t("auth.continueWithGoogle")}</Text>
            </>
          )}
        </Pressable>
      )}

      {apple && (
        <Pressable
          onPress={() => run("apple")}
          disabled={!!busy}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: mode === "dark" ? "#FFFFFF" : "#000000" },
            pressed && { opacity: 0.85 },
          ]}
        >
          {busy === "apple" ? (
            <ActivityIndicator color={mode === "dark" ? "#000" : "#FFF"} />
          ) : (
            <>
              <Ionicons name="logo-apple" size={20} color={mode === "dark" ? "#000" : "#FFF"} />
              <Text style={[styles.buttonText, { color: mode === "dark" ? "#000" : "#FFF" }]}>
                {t("auth.continueWithApple")}
              </Text>
            </>
          )}
        </Pressable>
      )}

      <Text style={styles.consent}>
        {t("auth.socialConsent")}{" "}
        <Text style={styles.link} onPress={() => setShowTerms(true)}>
          {t("auth.acceptTermsLink")}
        </Text>
      </Text>
      <TermsModal visible={showTerms} onClose={() => setShowTerms(false)} />
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    wrap: { gap: 12 },
    divider: { flexDirection: "row", alignItems: "center", gap: 12, marginVertical: 4 },
    line: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
    dividerText: { fontSize: 13, color: colors.textSecondary },
    button: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      minHeight: 54,
      borderRadius: 14,
      backgroundColor: colors.cardBackground,
      ...cardElevation(mode),
    },
    buttonText: { fontSize: 16, fontWeight: "700", color: colors.text },
    consent: { fontSize: 12, lineHeight: 18, color: colors.textSecondary, textAlign: "center" },
    link: { color: colors.primary, fontWeight: "600" },
  });
