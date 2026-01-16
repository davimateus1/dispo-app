import { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  Modal,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useEnergyDataContext } from "@/hooks/EnergyDataContext";
import { getStreakColor, getStreakVisuals } from "@/utils/streakUtils";
import type { EnergyEntry } from "@/types";
import { useTheme } from "@/theme/ThemeProvider";
import { getLocalDateKey } from "@/utils/dateUtils";
import { NotificationService } from "@/services/notifications";

const REQUIRED_PER_DAY = 3;
const TIERS = [10, 25, 50, 100, 125, 150];

function computeStreak(entries: EnergyEntry[]) {
  const counts: Record<string, number> = {};
  const periodCounts: Record<string, Set<string>> = {};

  entries.forEach((e) => {
    counts[e.date] = (counts[e.date] || 0) + 1;
    if (!periodCounts[e.date]) {
      periodCounts[e.date] = new Set();
    }
    periodCounts[e.date].add(e.period);
  });

  const today = new Date();

  const todayKey = getLocalDateKey(today);
  const todayCount = counts[todayKey] || 0;
  const todayPeriods = periodCounts[todayKey] || new Set();
  const hasMorning = todayPeriods.has("morning");
  const hasAfternoon = todayPeriods.has("afternoon");
  const hasNight = todayPeriods.has("night");
  const todayCompleted = hasMorning && hasAfternoon && hasNight;

  const missingToday = [
    !hasMorning ? 1 : 0,
    !hasAfternoon ? 1 : 0,
    !hasNight ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  let streak = todayCompleted ? 1 : 0;
  for (let i = 1; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = getLocalDateKey(d);
    const dayPeriods = periodCounts[key] || new Set();
    const dayComplete =
      dayPeriods.has("morning") &&
      dayPeriods.has("afternoon") &&
      dayPeriods.has("night");
    if (dayComplete) streak++;
    else break;
  }

  const needsAttention = !todayCompleted && streak > 0;

  return { streak, todayCount, missingToday, needsAttention };
}

export function StreakBadge({
  overrideStreak,
}: { overrideStreak?: number } = {}) {
  const { entries } = useEnergyDataContext();
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const attentionColorAnim = useRef(new Animated.Value(0)).current;
  const {
    streak: computedStreak,
    todayCount,
    missingToday,
    needsAttention,
  } = useMemo(() => computeStreak(entries), [entries]);
  const streak = overrideStreak !== undefined ? overrideStreak : computedStreak;
  const scale = useRef(new Animated.Value(1)).current;
  const flameScale = useRef(new Animated.Value(0.5)).current;
  const flameOpacity = useRef(new Animated.Value(0)).current;
  const [showModal, setShowModal] = useState(false);

  const tierIndex = useMemo(() => {
    let idx = -1;
    for (let i = 0; i < TIERS.length; i++) {
      if (streak >= TIERS[i]) idx = i;
    }
    return idx;
  }, [streak]);

  const flameColor = getStreakColor(streak, colors);
  const streakVisuals = getStreakVisuals(streak, colors);
  const isMilestone = tierIndex >= 0;

  useEffect(() => {
    if (!needsAttention) {
      attentionColorAnim.stopAnimation();
      attentionColorAnim.setValue(0);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(attentionColorAnim, {
          toValue: 1,
          duration: 700,
          useNativeDriver: false,
        }),
        Animated.timing(attentionColorAnim, {
          toValue: 2,
          duration: 700,
          useNativeDriver: false,
        }),
        Animated.timing(attentionColorAnim, {
          toValue: 0,
          duration: 700,
          useNativeDriver: false,
        }),
      ])
    );

    loop.start();
    return () => loop.stop();
  }, [needsAttention, attentionColorAnim]);

  const attentionColor = attentionColorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["#f87171", "#fb923c"],
  });

  useEffect(() => {
    const updateAlerts = async () => {
      try {
        if (missingToday <= 0) {
          await NotificationService.clearStreakAlerts();
        } else {
          await NotificationService.scheduleStreakAlerts(streak, missingToday, {
            title: t("notifications.streakAlert"),
            body: t("notifications.missingRecords", {
              count: missingToday,
              streak,
            }),
          });
        }
      } catch (error) {
        console.warn("Error scheduling streak alerts:", error);
      }
    };

    updateAlerts();
  }, [streak, missingToday, t]);

  const pulseAnim = useRef(new Animated.Value(1)).current;

  useMemo(() => {
    if (streakVisuals.shouldPulse && !showModal) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      return () => pulse.stop();
    }
  }, [streakVisuals.shouldPulse, showModal]);

  const onPress = () => {
    setShowModal(true);

    Animated.sequence([
      Animated.timing(scale, {
        toValue: 1.15,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
    ]).start();

    flameScale.setValue(0.3);
    flameOpacity.setValue(0);
    Animated.parallel([
      Animated.spring(flameScale, {
        toValue: 1.3,
        friction: 5,
        useNativeDriver: true,
      }),
      Animated.timing(flameOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    const pulsing = Animated.loop(
      Animated.sequence([
        Animated.timing(flameScale, {
          toValue: 1.4,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(flameScale, {
          toValue: 1.2,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    );

    const timer = setTimeout(() => pulsing.stop(), 3000);
    return () => clearTimeout(timer);
  };

  const onCloseModal = () => {
    setShowModal(false);
    flameScale.setValue(0.5);
    flameOpacity.setValue(0);
  };

  const styles = useMemo(() => createStyles(colors), [colors]);

  if (!i18n.isInitialized) {
    return null;
  }

  const messages = {
    excellent: t("streak.congratulations") + "\n" + t("streak.fireSecured"),
    keep: t("streak.missingToday", {
      count: missingToday,
      type: missingToday === 1 ? t("streak.record") : t("streak.records"),
    }),
    milestone: isMilestone
      ? t("streak.milestoneUnlocked", { count: streak })
      : null,
  };

  return (
    <View style={styles.container}>
      <Pressable onPress={onPress} android_ripple={{ color: colors.surface }}>
        <Animated.View
          style={[
            styles.badge,
            {
              transform: [
                { scale },
                streakVisuals.shouldPulse ? { scale: pulseAnim } : { scale: 1 },
              ],
              shadowColor: streakVisuals.shadowColor,
              shadowOpacity: streakVisuals.shadowOpacity,
              shadowRadius: streakVisuals.shadowRadius,
              elevation: streakVisuals.shadowRadius,
            },
          ]}
        >
          <Ionicons
            name={streak > 0 ? "flame" : "flame-outline"}
            size={streakVisuals.size}
            color={flameColor}
          />
          <Text style={[styles.count, { color: colors.text }]}>{streak}</Text>

          {needsAttention && (
            <Animated.View
              style={[
                styles.attentionBadge,
                {
                  borderColor: attentionColor,
                  backgroundColor: attentionColor,
                },
              ]}
            >
              <Ionicons name="alert" size={12} color={colors.background} />
            </Animated.View>
          )}
        </Animated.View>
      </Pressable>

      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        onRequestClose={onCloseModal}
      >
        <Pressable style={styles.overlay} onPress={onCloseModal}>
          <View
            style={[
              styles.modalContent,
              {
                backgroundColor: colors.cardBackground,
                borderColor: flameColor,
              },
            ]}
          >
            <View style={styles.flameWrapper}>
              {streak >= 50 && (
                <View style={styles.decorativeContainer}>
                  <View
                    style={[
                      styles.decorativeIconWrapper,
                      styles.decorativeTopLeft,
                    ]}
                  >
                    <Ionicons name="star" size={20} color={flameColor} />
                  </View>

                  <View
                    style={[styles.decorativeIconWrapper, styles.decorativeTop]}
                  >
                    <Ionicons name="sparkles" size={28} color={flameColor} />
                  </View>

                  <View
                    style={[
                      styles.decorativeIconWrapper,
                      styles.decorativeTopRight,
                    ]}
                  >
                    <Ionicons name="star" size={20} color={flameColor} />
                  </View>

                  <View
                    style={[
                      styles.decorativeIconWrapper,
                      styles.decorativeLeft,
                    ]}
                  >
                    <Ionicons name="sparkles" size={18} color={flameColor} />
                  </View>

                  <View
                    style={[
                      styles.decorativeIconWrapper,
                      styles.decorativeRight,
                    ]}
                  >
                    <Ionicons name="sparkles" size={18} color={flameColor} />
                  </View>
                </View>
              )}

              <Animated.View
                style={[
                  styles.flameContainer,
                  {
                    transform: [{ scale: flameScale }],
                    opacity: flameOpacity,
                  },
                ]}
              >
                <Ionicons
                  name={streak > 0 ? "flame" : "flame-outline"}
                  size={100}
                  color={flameColor}
                />
              </Animated.View>
            </View>

            {streak > 0 && (
              <View style={[styles.tierBadge, { backgroundColor: flameColor }]}>
                <View style={styles.tierBadgeContent}>
                  <Ionicons
                    name={
                      streak >= 100
                        ? "trophy"
                        : streak >= 50
                        ? "flash"
                        : streak >= 25
                        ? "diamond"
                        : "sparkles"
                    }
                    size={14}
                    color="white"
                  />
                  <Text style={styles.tierBadgeText}>
                    {streak >= 100
                      ? t("streak.legendary").toUpperCase()
                      : streak >= 50
                      ? t("streak.epic").toUpperCase()
                      : streak >= 25
                      ? t("streak.rare").toUpperCase()
                      : streak >= 10
                      ? t("streak.uncommon").toUpperCase()
                      : t("streak.common").toUpperCase()}
                  </Text>
                </View>
              </View>
            )}

            <Text style={[styles.modalTitle, { color: flameColor }]}>
              {streak !== 1
                ? t("streak.streakLabelPlural", { count: streak })
                : t("streak.streakLabel", { count: streak })}
            </Text>

            {isMilestone && (
              <View style={styles.milestoneBox}>
                <Ionicons
                  name={
                    streak >= 100
                      ? "trophy"
                      : streak >= 50
                      ? "flash"
                      : streak >= 25
                      ? "diamond"
                      : "sparkles"
                  }
                  size={40}
                  color={flameColor}
                />
                <Text style={[styles.milestoneText, { color: flameColor }]}>
                  {t("streak.milestoneUnlocked")}
                </Text>
              </View>
            )}

            <Text style={[styles.modalMessage, { color: colors.text }]}>
              {messages.milestone ||
                (missingToday > 0 ? messages.keep : messages.excellent)}
            </Text>

            {missingToday > 0 && (
              <View style={styles.progressSection}>
                <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
                  {t("streak.todayProgress", {
                    current: todayCount,
                    total: REQUIRED_PER_DAY,
                  })}
                </Text>
                <View
                  style={[
                    styles.progressContainer,
                    { backgroundColor: colors.surface },
                  ]}
                >
                  <View
                    style={[
                      styles.progressBar,
                      {
                        width: `${(todayCount / REQUIRED_PER_DAY) * 100}%`,
                        backgroundColor: flameColor,
                      },
                    ]}
                  />
                </View>
              </View>
            )}

            {streak >= 10 && (
              <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                  <Text
                    style={{
                      color: flameColor,
                      fontSize: 20,
                      fontWeight: "700",
                    }}
                  >
                    {streak}
                  </Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 11 }}>
                    {t("streak.daysLabel")}
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <Text
                    style={{
                      color: flameColor,
                      fontSize: 20,
                      fontWeight: "700",
                    }}
                  >
                    {streak * 3}
                  </Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 11 }}>
                    Registros
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <Text
                    style={{
                      color: flameColor,
                      fontSize: 20,
                      fontWeight: "700",
                    }}
                  >
                    {Math.floor(streak / 7)}
                  </Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 11 }}>
                    Semanas
                  </Text>
                </View>
              </View>
            )}

            <Pressable
              style={[styles.ctaButton, { backgroundColor: flameColor }]}
              onPress={onCloseModal}
            >
              <View style={styles.ctaButtonContent}>
                <Ionicons
                  name={missingToday > 0 ? "add-circle" : "checkmark-circle"}
                  size={20}
                  color={colors.background}
                />
                <Text style={styles.ctaText}>
                  {missingToday > 0
                    ? t("streak.registerNow")
                    : t("streak.keepItUp")}
                </Text>
              </View>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) => {
  const { height } = Dimensions.get("window");
  return StyleSheet.create({
    container: { paddingRight: 12 },
    badge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      backgroundColor: colors.cardBackground,
      borderRadius: 999,
      paddingVertical: 4,
      paddingHorizontal: 14,
      borderWidth: 1.5,
      borderColor: colors.border,
    },
    attentionBadge: {
      width: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: colors.cardBackground,
      borderWidth: 1,
      alignItems: "center",
      justifyContent: "center",
    },
    count: { fontWeight: "700", fontSize: 16 },
    overlay: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.7)",
      justifyContent: "center",
      alignItems: "center",
    },
    modalContent: {
      borderRadius: 28,
      paddingVertical: 32,
      paddingHorizontal: 24,
      width: "88%",
      maxHeight: height * 0.75,
      alignItems: "center",
      gap: 16,
      shadowColor: "#000",
      shadowOpacity: 0.4,
      shadowRadius: 12,
      elevation: 15,
      borderWidth: 2,
    },
    flameWrapper: {
      width: 140,
      height: 140,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 6,
    },
    decorativeContainer: {
      position: "absolute",
      width: "100%",
      height: "100%",
      alignItems: "center",
      justifyContent: "center",
    },
    decorativeIconWrapper: {
      position: "absolute",
      alignItems: "center",
      justifyContent: "center",
    },
    decorativeTop: {
      top: 0,
      left: "50%",
      marginLeft: -14,
    },
    decorativeTopLeft: {
      top: 12,
      left: 8,
      opacity: 0.8,
    },
    decorativeTopRight: {
      top: 12,
      right: 8,
      opacity: 0.8,
    },
    decorativeLeft: {
      top: "50%",
      left: 0,
      marginTop: -9,
      opacity: 0.7,
    },
    decorativeRight: {
      top: "50%",
      right: 0,
      marginTop: -9,
      opacity: 0.7,
    },
    flameContainer: {
      alignItems: "center",
      justifyContent: "center",
      marginTop: 42,
    },
    tierBadge: {
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 20,
      marginBottom: 8,
    },
    tierBadgeContent: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      justifyContent: "center",
    },
    tierBadgeText: {
      color: "white",
      fontWeight: "800",
      fontSize: 13,
      letterSpacing: 0.5,
    },
    modalTitle: {
      fontSize: 32,
      fontWeight: "800",
      textAlign: "center",
      letterSpacing: 0.3,
    },
    milestoneBox: {
      width: "100%",
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 12,
      backgroundColor: colors.surface,
      alignItems: "center",
      gap: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    milestoneEmoji: {
      fontSize: 32,
    },
    milestoneText: {
      fontWeight: "700",
      fontSize: 14,
      textAlign: "center",
    },
    modalMessage: {
      fontSize: 16,
      textAlign: "center",
      lineHeight: 24,
    },
    progressSection: {
      width: "100%",
      gap: 8,
    },
    progressContainer: {
      width: "100%",
      height: 10,
      borderRadius: 5,
      overflow: "hidden",
    },
    progressBar: {
      height: "100%",
      borderRadius: 5,
    },
    statsContainer: {
      flexDirection: "row",
      justifyContent: "space-around",
      width: "100%",
      paddingVertical: 12,
      paddingHorizontal: 16,
      backgroundColor: colors.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    statItem: {
      alignItems: "center",
      gap: 4,
    },
    ctaButton: {
      paddingVertical: 14,
      paddingHorizontal: 28,
      borderRadius: 14,
      marginTop: 8,
      width: "100%",
    },
    ctaButtonContent: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },
    ctaText: {
      color: colors.background,
      fontWeight: "700",
      fontSize: 16,
      textAlign: "center",
    },
    motivationalContainer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },
  });
};
