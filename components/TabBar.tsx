import { View, Text, Pressable, StyleSheet } from "react-native";
import { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import type { BottomTabBarProps } from "expo-router/tabs";
import Animated, { FadeIn, LinearTransition } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, tint, type ThemeMode } from "@/theme/colors";
import { useTourTarget } from "@/components/tour/Tour";

const ICONS: Record<string, [keyof typeof Ionicons.glyphMap, keyof typeof Ionicons.glyphMap]> = {
  index: ["home", "home-outline"],
  history: ["stats-chart", "stats-chart-outline"],
  profile: ["person", "person-outline"],
};

// Floating pill bar: the active tab expands into a tinted pill with its label.
export function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const { colors, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);
  const tourTarget = useTourTarget("tabs");

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View ref={tourTarget} collapsable={false} style={styles.bar}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const { options } = descriptors[route.key];
          const label = (options.title ?? route.name) as string;
          const [active, inactive] = ICONS[route.name] ?? ["ellipse", "ellipse-outline"];

          const onPress = () => {
            const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              style={styles.slot}
            >
              <Animated.View
                layout={LinearTransition.duration(220)}
                style={[styles.pill, focused && { backgroundColor: tint(colors.primary, 0.14) }]}
              >
                <Ionicons
                  name={focused ? active : inactive}
                  size={22}
                  color={focused ? colors.primary : colors.textSecondary}
                />
                {focused && (
                  <Animated.View entering={FadeIn.duration(200)}>
                    <Text style={styles.label} numberOfLines={1}>
                      {label}
                    </Text>
                  </Animated.View>
                )}
              </Animated.View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    wrap: { backgroundColor: colors.background, paddingHorizontal: 20, paddingTop: 8 },
    bar: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.cardBackground,
      borderRadius: 28,
      padding: 8,
      ...cardElevation(mode),
      shadowOpacity: mode === "dark" ? 0.45 : 0.16,
      elevation: 8,
    },
    slot: { flex: 1, alignItems: "center" },
    pill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      minHeight: 48,
      paddingHorizontal: 16,
      borderRadius: 22,
    },
    label: { fontSize: 14, fontWeight: "700", color: colors.primary },
  });
