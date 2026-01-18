import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/theme/ThemeProvider";
import {
  AchievementService,
  AchievementDefinitions,
} from "@/services/achievements";
import type { Achievement } from "@/types";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function AchievementsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { colors } = useTheme();
  const [unlockedAchievements, setUnlockedAchievements] = useState<
    Achievement[]
  >([]);
  const styles = useMemo(() => createStyles(colors), [colors]);
  const insets = useSafeAreaInsets();

  (AchievementsScreen as any).options = {
    headerLeft: () => (
      <Pressable onPress={() => router.back()} style={{ paddingLeft: 16 }}>
        <Ionicons name="chevron-back" size={24} color={colors.text} />
      </Pressable>
    ),
  };

  useEffect(() => {
    loadAchievements();
  }, []);

  const loadAchievements = async () => {
    try {
      const achievements = await AchievementService.getAchievements();
      setUnlockedAchievements(achievements);
    } catch (error) {
      console.error("Erro ao carregar conquistas:", error);
    }
  };

  const allAchievements = Object.values(AchievementDefinitions).map((def) => {
    const unlocked = unlockedAchievements.find((a) => a.id === def.id);
    return {
      ...def,
      unlockedAt: unlocked?.unlockedAt,
    };
  });

  const unlockedCount = allAchievements.filter((a) => a.unlockedAt).length;
  const totalCount = allAchievements.length;

  const getIconName = (icon: string): keyof typeof Ionicons.glyphMap => {
    const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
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
    return iconMap[icon] || "trophy";
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom },
        ]}
      >
        {/* Progress Card */}
        <View
          style={[
            styles.progressCard,
            { backgroundColor: colors.cardBackground },
          ]}
        >
          <View style={styles.progressHeader}>
            <Ionicons name="trophy" size={32} color={colors.primary} />
            <View style={styles.progressTextContainer}>
              <Text style={[styles.progressCount, { color: colors.text }]}>
                {t("achievements.progressCount", {
                  count: unlockedCount,
                  total: totalCount,
                })}
              </Text>
              <Text
                style={[styles.progressLabel, { color: colors.textSecondary }]}
              >
                {t("achievements.unlockedAchievements")}
              </Text>
            </View>
          </View>
          <View style={styles.progressBarContainer}>
            <View
              style={[
                styles.progressBar,
                {
                  backgroundColor: colors.border,
                },
              ]}
            >
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${(unlockedCount / totalCount) * 100}%`,
                    backgroundColor: colors.primary,
                  },
                ]}
              />
            </View>
          </View>
        </View>

        {/* Achievements Grid */}
        <View style={styles.grid}>
          {allAchievements.map((achievement) => {
            const isUnlocked = !!achievement.unlockedAt;
            return (
              <View
                key={achievement.id}
                style={[
                  styles.achievementCard,
                  {
                    backgroundColor: colors.cardBackground,
                    borderColor: isUnlocked ? colors.primary : colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconContainer,
                    {
                      backgroundColor: isUnlocked
                        ? `${colors.primary}20`
                        : colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={getIconName(achievement.icon)}
                    size={32}
                    color={isUnlocked ? colors.primary : colors.textSecondary}
                  />
                </View>
                <Text
                  style={[
                    styles.achievementName,
                    {
                      color: isUnlocked ? colors.text : colors.textSecondary,
                    },
                  ]}
                >
                  {t(`achievements.${achievement.id}.name`)}
                </Text>
                <Text
                  style={[
                    styles.achievementDescription,
                    { color: colors.textSecondary },
                  ]}
                >
                  {t(`achievements.${achievement.id}.description`)}
                </Text>
                {isUnlocked && achievement.unlockedAt && (
                  <Text
                    style={[styles.unlockedDate, { color: colors.primary }]}
                  >
                    ✓ {t("achievements.unlocked")}
                  </Text>
                )}
                {!isUnlocked && (
                  <View style={styles.lockedContainer}>
                    <Ionicons
                      name="lock-closed"
                      size={14}
                      color={colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.lockedLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {t("achievements.locked")}
                    </Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    content: {
      paddingHorizontal: 20,
      paddingTop: 20,
    },
    progressCard: {
      padding: 20,
      borderRadius: 16,
      marginBottom: 24,
    },
    progressHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 16,
    },
    progressTextContainer: {
      marginLeft: 12,
      flex: 1,
    },
    progressCount: {
      fontSize: 24,
      fontWeight: "700",
    },
    progressLabel: {
      fontSize: 14,
      marginTop: 2,
    },
    progressBarContainer: {
      width: "100%",
    },
    progressBar: {
      height: 8,
      borderRadius: 4,
      overflow: "hidden",
    },
    progressBarFill: {
      height: "100%",
      borderRadius: 4,
    },
    grid: {
      gap: 16,
    },
    achievementCard: {
      padding: 20,
      borderRadius: 16,
      borderWidth: 2,
      alignItems: "center",
    },
    iconContainer: {
      width: 64,
      height: 64,
      borderRadius: 32,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 12,
    },
    achievementName: {
      fontSize: 18,
      fontWeight: "700",
      marginBottom: 6,
      textAlign: "center",
    },
    achievementDescription: {
      fontSize: 14,
      textAlign: "center",
      marginBottom: 8,
    },
    unlockedDate: {
      fontSize: 12,
      fontWeight: "600",
      marginTop: 4,
    },
    lockedContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      marginTop: 4,
    },
    lockedLabel: {
      fontSize: 12,
    },
  });
