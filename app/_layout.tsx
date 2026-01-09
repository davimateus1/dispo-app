import { Stack } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { View, ActivityIndicator, StyleSheet, Alert } from "react-native";
import { NotificationService } from "@/services/notifications";
import { ThemeProvider, useTheme } from "@/theme/ThemeProvider";
import { EnergyDataProvider } from "@/hooks/EnergyDataProvider";

export default function RootLayout() {
  return (
    <ThemeProvider>
      <EnergyDataProvider>
        <RootLayoutContent />
      </EnergyDataProvider>
    </ThemeProvider>
  );
}

function RootLayoutContent() {
  const { colors } = useTheme();
  const [isReady, setIsReady] = useState(false);
  const styles = useMemo(() => createStyles(colors), [colors]);

  useEffect(() => {
    async function prepare() {
      try {
        await NotificationService.requestPermissions();
        await NotificationService.scheduleDailyReminders();
      } catch (error) {
        console.log("Notificações não totalmente suportadas neste ambiente");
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
      <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      <Stack.Screen name="check-in" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="notifications-settings"
        options={{
          title: "Notificações",
          headerTitleStyle: { fontSize: 18, fontWeight: "600" },
          headerBackVisible: false,
        }}
      />
      <Stack.Screen
        name="about"
        options={{
          title: "Sobre Dispo",
          headerTitleStyle: { fontSize: 18, fontWeight: "600" },
          headerBackVisible: false,
        }}
      />
      <Stack.Screen
        name="help"
        options={{
          title: "Ajuda & FAQ",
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
