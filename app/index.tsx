"use client";

import { useEffect } from "react";
import * as SplashScreen from "expo-splash-screen";
import { Text, StyleSheet, Animated } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { StorageService } from "@/services/storage";
import { colors } from "@/theme/colors";

SplashScreen.preventAutoHideAsync();

export default function SplashScreenComponent() {
  const router = useRouter();
  const fadeAnim = new Animated.Value(0);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(async () => {
      try {
        const userData = await StorageService.getUserData();

        if (userData?.hasCompletedOnboarding) {
          await SplashScreen.hideAsync();
          router.replace("/(tabs)");
        } else {
          await SplashScreen.hideAsync();
          router.replace("/onboarding");
        }
      } catch (error) {
        console.error("[v0] Error in splash screen:", error);
        await SplashScreen.hideAsync();
        router.replace("/(tabs)");
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <LinearGradient
      colors={[colors.background, "#1A3A33"]}
      style={styles.container}
    >
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <Text style={styles.logo}>Dispo</Text>
        <Text style={styles.slogan}>Sua disposição, no seu tempo.</Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    alignItems: "center",
  },
  logo: {
    fontSize: 48,
    fontWeight: "700",
    color: colors.primary,
    marginBottom: 8,
  },
  slogan: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: "center",
  },
});
