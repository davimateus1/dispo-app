import { Stack, useNavigation, router, usePathname } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as Notifications from "expo-notifications";
import { useEffect, useLayoutEffect } from "react";
import { NotificationService } from "@/services/notifications";
import { ThemeProvider, useTheme } from "@/theme/ThemeProvider";
import { EnergyDataProvider } from "@/hooks/EnergyDataProvider";
import { AuthProvider } from "@/hooks/AuthContext";
import { PremiumProvider } from "@/hooks/PremiumContext";
import { LanguageProvider } from "@/hooks/LanguageContext";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import "@/config/i18n";
import { initTelemetry, trackScreen } from "@/services/telemetry";
import { DialogHost } from "@/components/Dialog";
import { ToastHost } from "@/components/Toast";
import { TourProvider } from "@/components/tour/Tour";
import { CelebrationHost } from "@/components/streak/Celebration";
import { AppHeader } from "@/components/AppHeader";

// Restore the analytics opt-out before the first screen view is sent.
initTelemetry();

function RootLayout() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <PremiumProvider>
            <EnergyDataProvider>
              <SafeAreaProvider>
                <RootLayoutContent />
              </SafeAreaProvider>
            </EnergyDataProvider>
          </PremiumProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default RootLayout;

function RootLayoutContent() {
  const { colors, mode } = useTheme();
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

  // Ask for notification permission in the background; never block the splash on it.
  // Scheduling happens in (tabs) once the user's settings are known.
  useEffect(() => {
    NotificationService.requestPermissions();
  }, []);

  // Screen views (route names only, never content).
  const pathname = usePathname();
  useEffect(() => {
    trackScreen(pathname);
  }, [pathname]);

  // Tapping a notification opens the screen it points to (check-in, weekly report).
  const lastResponse = Notifications.useLastNotificationResponse();
  useEffect(() => {
    const url = lastResponse?.notification.request.content.data?.url;
    if (typeof url === "string") router.push(url as any);
  }, [lastResponse]);

  return (
    <TourProvider>
    {/* The app theme can differ from the system one, so "auto" is not enough. */}
    <StatusBar style={mode === "dark" ? "light" : "dark"} />
    <Stack
      screenOptions={{
        header: ({ route, options }) => <AppHeader route={route} options={options} />,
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
        }}
      />
      <Stack.Screen
        name="coach"
        options={{
          title: t("coach.title"),
        }}
      />
      <Stack.Screen
        name="weekly"
        options={{
          title: t("weekly.title"),
        }}
      />
      <Stack.Screen
        name="plus"
        options={{ title: "Dispo+" }}
      />
      <Stack.Screen
        name="about"
        options={{
          title: t("profile.about"),
        }}
      />
      <Stack.Screen
        name="help"
        options={{
          title: t("profile.help"),
        }}
      />
      <Stack.Screen
        name="achievements"
        options={{
          title: t("achievements.title"),
        }}
      />
    </Stack>
    <DialogHost />
    <ToastHost />
    <CelebrationHost />
    </TourProvider>
  );
}
