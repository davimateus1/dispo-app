import { useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown, ZoomIn } from "react-native-reanimated";
import { StorageService } from "@/services/storage";
import { PrimaryButton } from "@/components/PrimaryButton";
import { useTheme } from "@/theme/ThemeProvider";
import { showDialog } from "@/components/Dialog";
import { cardElevation, heroGradient, tint, type ThemeMode } from "@/theme/colors";
import { useAuth } from "@/hooks/AuthContext";
import { FocusPicker } from "@/components/FocusPicker";
import type { Focus } from "@/types";

const FEATURES = [
  { icon: "time-outline", title: "onboarding.f1Title", desc: "onboarding.f1Desc", tone: "morning" },
  { icon: "analytics-outline", title: "onboarding.f2Title", desc: "onboarding.f2Desc", tone: "afternoon" },
  { icon: "sparkles-outline", title: "onboarding.f3Title", desc: "onboarding.f3Desc", tone: "night" },
] as const;

export default function OnboardingScreen() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [focus, setFocus] = useState<Focus>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, mode } = useTheme();
  const { user } = useAuth();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);

  const userName = user?.displayName || t("common.user");

  const handleContinue = async () => {
    setLoading(true);
    try {
      await StorageService.saveUserData({
        name: userName,
        hasCompletedOnboarding: true,
      });
      if (focus) {
        const settings = await StorageService.getUserSettings();
        await StorageService.saveUserSettings({ ...settings, focus });
      }
      router.replace("/(tabs)");
    } catch {
      showDialog(t("common.error"), t("onboarding.saveError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 24 }]}
      >
        <Animated.View entering={FadeInDown.duration(350)}>
          <LinearGradient
            colors={heroGradient(mode)}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.hero}
          >
            <Animated.View
              entering={ZoomIn.delay(150).duration(300)}
              style={styles.badge}
            >
              <Ionicons name="flash" size={32} color="#FFFFFF" />
            </Animated.View>
            <Text style={styles.title}>
              {t("onboarding.welcome", { name: userName })}
            </Text>
            <Text style={styles.subtitle}>{t("onboarding.subtitle")}</Text>
          </LinearGradient>
        </Animated.View>

        {FEATURES.map((f, i) => (
          <Animated.View
            key={f.title}
            entering={FadeInDown.delay(150 + i * 60).duration(300)}
            style={styles.card}
          >
            <View style={[styles.iconWrap, { backgroundColor: tint(colors[f.tone]) }]}>
              <Ionicons name={f.icon} size={24} color={colors[f.tone]} />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.cardTitle}>{t(f.title)}</Text>
              <Text style={styles.cardDesc}>{t(f.desc)}</Text>
            </View>
          </Animated.View>
        ))}

        <Animated.View entering={FadeInDown.delay(350).duration(300)} style={styles.focus}>
          <Text style={styles.focusTitle}>{t("focus.title")}</Text>
          <Text style={styles.cardDesc}>{t("focus.hint")}</Text>
          <View style={{ marginTop: 6 }}>
            <FocusPicker value={focus} onChange={setFocus} />
          </View>
        </Animated.View>
      </ScrollView>

      <Animated.View
        entering={FadeInDown.delay(350).duration(300)}
        style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}
      >
        <PrimaryButton
          title={t("onboarding.start")}
          onPress={handleContinue}
          loading={loading}
        />
      </Animated.View>
    </View>
  );
}

const createStyles = (
  colors: ReturnType<typeof useTheme>["colors"],
  mode: ThemeMode
) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { paddingHorizontal: 24, paddingBottom: 24, gap: 16 },
    hero: {
      borderRadius: 24,
      padding: 24,
      gap: 10,
      marginBottom: 8,
      shadowColor: colors.hero[0],
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.25,
      shadowRadius: 20,
      elevation: 8,
    },
    badge: {
      width: 60,
      height: 60,
      borderRadius: 18,
      backgroundColor: "rgba(255,255,255,0.15)",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 8,
    },
    title: { fontSize: 28, fontWeight: "800", color: "#FFFFFF" },
    subtitle: { fontSize: 16, lineHeight: 23, color: "rgba(255,255,255,0.85)" },
    card: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      padding: 16,
      borderRadius: 16,
      backgroundColor: colors.cardBackground,
      ...cardElevation(mode),
    },
    iconWrap: {
      width: 48,
      height: 48,
      borderRadius: 14,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
    },
    focus: { marginTop: 8, gap: 6 },
    focusTitle: { fontSize: 18, fontWeight: "800", color: colors.text },
    cardTitle: { fontSize: 16, fontWeight: "700", color: colors.text },
    cardDesc: { fontSize: 14, lineHeight: 20, color: colors.textSecondary },
    footer: { paddingHorizontal: 24, paddingTop: 8 },
  });
