import { useEffect, useMemo, useRef } from "react";
import { Text, StyleSheet, Animated } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/theme/ThemeProvider";
import { useAuth } from "@/hooks/AuthContext";
import { Logo } from "@/components/Logo";

export default function SplashScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { colors } = useTheme();
  const { user, loading: authLoading } = useAuth();
  const fadeAnim = new Animated.Value(0);
  const hasNavigated = useRef(false);
  const styles = useMemo(() => createStyles(colors), [colors]);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!user) {
      hasNavigated.current = false;
    }

    if (hasNavigated.current) {
      return;
    }

    hasNavigated.current = true;

    if (!user) {
      router.replace("/login");
      return;
    }

    router.replace("/(tabs)");
  }, [user, authLoading]);

  return (
    <LinearGradient
      colors={[colors.background, colors.surface]}
      style={styles.container}
    >
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <Logo />
        <Text style={styles.slogan}>{t("common.slogan")}</Text>
      </Animated.View>
    </LinearGradient>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    container: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
    },
    content: {
      alignItems: "center",
      gap: 8,
    },
    slogan: {
      fontSize: 16,
      color: colors.textSecondary,
      textAlign: "center",
    },
  });
