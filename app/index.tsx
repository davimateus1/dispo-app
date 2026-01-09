import { useEffect, useMemo } from "react";
import { Text, StyleSheet, Animated } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { StorageService } from "@/services/storage";
import { useTheme } from "@/theme/ThemeProvider";
import { Logo } from "@/components/Logo";

export default function SplashScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const fadeAnim = new Animated.Value(0);
  const styles = useMemo(() => createStyles(colors), [colors]);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(async () => {
      const userData = await StorageService.getUserData();

      if (userData?.hasCompletedOnboarding) {
        router.replace("/(tabs)");
      } else {
        router.replace("/onboarding");
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <LinearGradient
      colors={[colors.background, colors.surface]}
      style={styles.container}
    >
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <Logo />
        <Text style={styles.slogan}>Sua disposição, no seu tempo.</Text>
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
