import { Stack, useNavigation, router } from "expo-router";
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
import { withMonitoring } from "@/config/monitoring";
import { DialogHost } from "@/components/Dialog";
import { ToastHost } from "@/components/Toast";
import { TourProvider } from "@/components/tour/Tour";
import { CelebrationHost } from "@/components/streak/Celebration";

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

export default withMonitoring(RootLayout);

function RootLayoutContent() {
  const { colors } = useTheme();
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

  // Tapping a notification opens the screen it points to (check-in, weekly report).
  const lastResponse = Notifications.useLastNotificationResponse();
  useEffect(() => {
    const url = lastResponse?.notification.request.content.data?.url;
    if (typeof url === "string") router.push(url as any);
  }, [lastResponse]);

  return (
    <TourProvider>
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
        }}
      />
      <Stack.Screen
        name="coach"
        options={{
          title: t("coach.title"),
          headerTitleStyle: { fontSize: 18, fontWeight: "600" },
        }}
      />
      <Stack.Screen
        name="weekly"
        options={{
          title: t("weekly.title"),
          headerTitleStyle: { fontSize: 18, fontWeight: "600" },
        }}
      />
      <Stack.Screen
        name="plus"
        options={{ title: "Dispo+", headerTitleStyle: { fontSize: 18, fontWeight: "600" } }}
      />
      <Stack.Screen
        name="about"
        options={{
          title: t("profile.about"),
          headerTitleStyle: { fontSize: 18, fontWeight: "600" },
        }}
      />
      <Stack.Screen
        name="help"
        options={{
          title: t("profile.help"),
          headerTitleStyle: { fontSize: 18, fontWeight: "600" },
        }}
      />
      <Stack.Screen
        name="achievements"
        options={{
          title: t("achievements.title"),
          headerTitleStyle: { fontSize: 18, fontWeight: "600" },
        }}
      />
    </Stack>
    <DialogHost />
    <ToastHost />
    <CelebrationHost />
    </TourProvider>
  );
}
