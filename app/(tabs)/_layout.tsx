import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/theme/ThemeProvider";
import { Logo } from "@/components/Logo";
import { StreakBadge } from "@/components/StreakBadge";
import { TabBar } from "@/components/TabBar";
import { TermsUpdateNotice } from "@/components/TermsUpdateNotice";
import { NotificationScheduler } from "@/components/NotificationScheduler";

export default function TabsLayout() {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <>
    <TermsUpdateNotice />
    <NotificationScheduler />
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        sceneStyle: { backgroundColor: colors.background },
        headerStyle: {
          backgroundColor: colors.background,
        },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        // Tab titles: large and bold, same weight as the pushed-screen header.
        headerTitleAlign: "left",
        headerTitleStyle: { fontSize: 28, fontWeight: "800", color: colors.text },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t("tabs.home"),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color as string} />
          ),
          headerTitle: () => <Logo size="small" />,
          headerTitleAlign: "left",
          headerRight: () => <StreakBadge />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: t("tabs.history"),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="time" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t("tabs.profile"),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color as string} />
          ),
        }}
      />
    </Tabs>
    </>
  );
}
