import { View, Text, StyleSheet, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, heroGradient, tint, type ThemeMode } from "@/theme/colors";
import {
  AchievementService,
  AchievementDefinitions,
} from "@/services/achievements";
import type { Achievement } from "@/types";

const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  star: "star",
  sunny: "sunny",
  "checkmark-circle": "checkmark-circle",
  flame: "flame",
  play: "play-circle",
  trophy: "trophy",
  thunderstorm: "thunderstorm",
  sunrise: "sunny-outline",
  moon: "moon",
  rocket: "rocket",
};

export default function AchievementsScreen() {
  const { t } = useTranslation();
  const { colors, mode } = useTheme();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);
  const insets = useSafeAreaInsets();
  const [unlocked, setUnlocked] = useState<Achievement[]>([]);

  useEffect(() => {
    AchievementService.getAchievements()
      .then(setUnlocked)
      .catch((error) => console.error("Erro ao carregar conquistas:", error));
  }, []);

  const all = Object.values(AchievementDefinitions).map((def) => ({
    ...def,
    unlockedAt: unlocked.find((a) => a.id === def.id)?.unlockedAt,
  }));
  const unlockedCount = all.filter((a) => a.unlockedAt).length;
  // Unlocked badges rotate through the period colors so the grid has life.
  const tones = [colors.morning, colors.afternoon, colors.night, colors.success];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
    >
      <Animated.View entering={FadeInDown.duration(300)}>
        <LinearGradient
          colors={heroGradient(mode)}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.heroBadge}>
            <Ionicons name="trophy" size={28} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.heroCount}>
              {t("achievements.progressCount", { count: unlockedCount, total: all.length })}
            </Text>
            <Text style={styles.heroLabel}>{t("achievements.unlockedAchievements")}</Text>
            <View style={styles.bar}>
              <View style={[styles.barFill, { width: `${(unlockedCount / all.length) * 100}%` }]} />
            </View>
          </View>
        </LinearGradient>
      </Animated.View>

      <View style={styles.grid}>
        {all.map((a, i) => {
          const isUnlocked = !!a.unlockedAt;
          const tone = isUnlocked ? tones[i % tones.length] : colors.muted;
          return (
            <Animated.View
              key={a.id}
              entering={FadeInDown.delay(40 + Math.min(i, 8) * 30).duration(300)}
              style={[styles.tile, !isUnlocked && styles.tileLocked]}
            >
              <View style={[styles.icon, { backgroundColor: tint(tone, isUnlocked ? 0.16 : 0.12) }]}>
                <Ionicons name={ICONS[a.icon] ?? "trophy"} size={22} color={tone} />
              </View>
              <Text style={styles.name} numberOfLines={2}>
                {t(`achievements.${a.id}.name`)}
              </Text>
              <Text style={styles.desc} numberOfLines={3}>
                {t(`achievements.${a.id}.description`)}
              </Text>
              <View style={styles.status}>
                <Ionicons
                  name={isUnlocked ? "checkmark-circle" : "lock-closed"}
                  size={13}
                  color={isUnlocked ? colors.success : colors.textSecondary}
                />
                <Text style={[styles.statusText, isUnlocked && { color: colors.success }]}>
                  {t(isUnlocked ? "achievements.unlocked" : "achievements.locked")}
                </Text>
              </View>
            </Animated.View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 20, gap: 20 },
    hero: {
      flexDirection: "row",
      alignItems: "center",
      gap: 16,
      padding: 20,
      borderRadius: 24,
      shadowColor: colors.hero[0],
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.25,
      shadowRadius: 20,
      elevation: 8,
    },
    heroBadge: {
      width: 56,
      height: 56,
      borderRadius: 18,
      backgroundColor: "rgba(255,255,255,0.18)",
      alignItems: "center",
      justifyContent: "center",
    },
    heroCount: { fontSize: 24, fontWeight: "800", color: "#FFFFFF" },
    heroLabel: { fontSize: 14, color: "rgba(255,255,255,0.85)" },
    bar: {
      height: 8,
      borderRadius: 4,
      backgroundColor: "rgba(255,255,255,0.25)",
      marginTop: 8,
      overflow: "hidden",
    },
    barFill: { height: "100%", borderRadius: 4, backgroundColor: "#FFFFFF" },
    grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
    tile: {
      width: "48%",
      flexGrow: 1,
      padding: 16,
      gap: 6,
      borderRadius: 18,
      backgroundColor: colors.cardBackground,
      ...cardElevation(mode),
    },
    tileLocked: { opacity: 0.6 },
    icon: {
      width: 44,
      height: 44,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 4,
    },
    name: { fontSize: 15, fontWeight: "700", color: colors.text },
    desc: { fontSize: 13, lineHeight: 18, color: colors.textSecondary },
    status: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
    statusText: { fontSize: 12, fontWeight: "600", color: colors.textSecondary },
  });
