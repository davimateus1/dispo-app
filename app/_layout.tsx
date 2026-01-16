import { Stack, useNavigation } from "expo-router";
import { useEffect, useMemo, useState, useLayoutEffect } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { NotificationService } from "@/services/notifications";
import { ThemeProvider, useTheme } from "@/theme/ThemeProvider";
import { EnergyDataProvider } from "@/hooks/EnergyDataProvider";
import { AuthProvider } from "@/hooks/AuthContext";
import { LanguageProvider } from "@/hooks/LanguageContext";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import "@/config/i18n";

export default function RootLayout() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <EnergyDataProvider>
            <SafeAreaProvider>
              <RootLayoutContent />
            </SafeAreaProvider>
          </EnergyDataProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

function RootLayoutContent() {
  const { colors } = useTheme();
  const [isReady, setIsReady] = useState(false);
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { t } = useTranslation();
  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({
      screenOptions: {
        headerStyle: {
          backgroundColor: colors.background,
        },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        contentStyle: {
          backgroundColor: colors.background,
        },
      },
    });
  }, [colors, t, navigation]);

  useEffect(() => {
    async function prepare() {
      try {
        await NotificationService.requestPermissions();
        await NotificationService.scheduleDailyReminders();
      } finally {
        setIsReady(true);
      }
    }

    prepare();
  }, []);

  if (!isReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.background,
        },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        contentStyle: {
          backgroundColor: colors.background,
        },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="register" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      <Stack.Screen name="check-in" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="notifications-settings"
        options={{
          title: t("notifications.title"),
          headerTitleStyle: { fontSize: 18, fontWeight: "600" },
          headerBackVisible: false,
        }}
      />
      <Stack.Screen
        name="about"
        options={{
          title: t("profile.about"),
          headerTitleStyle: { fontSize: 18, fontWeight: "600" },
          headerBackVisible: false,
        }}
      />
      <Stack.Screen
        name="help"
        options={{
          title: t("profile.help"),
          headerTitleStyle: { fontSize: 18, fontWeight: "600" },
          headerBackVisible: false,
        }}
      />
      <Stack.Screen
        name="achievements"
        options={{
          title: t("achievements.title"),
          headerTitleStyle: { fontSize: 18, fontWeight: "600" },
          headerBackVisible: false,
        }}
      />
    </Stack>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    loading: {
      flex: 1,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
    },
  });
