import { useMemo, useRef, useState } from "react";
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
import { useEnergyDataContext } from "@/hooks/EnergyDataContext";
import type { EnergyEntry } from "@/types";
import { useTheme } from "@/theme/ThemeProvider";
import { getLocalDateKey } from "@/utils/dateUtils";

const REQUIRED_PER_DAY = 3;
const TIERS = [10, 25, 50, 100, 125, 150];

function computeStreak(entries: EnergyEntry[]) {
  const counts: Record<string, number> = {};
  entries.forEach((e) => {
    counts[e.date] = (counts[e.date] || 0) + 1;
  });

  const today = new Date();

  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = getLocalDateKey(d);
    const c = counts[key] || 0;
    if (c >= REQUIRED_PER_DAY) streak++;
    else break;
  }

  const todayKey = getLocalDateKey(today);
  const todayCount = counts[todayKey] || 0;
  const missingToday = Math.max(0, REQUIRED_PER_DAY - todayCount);

  return { streak, todayCount, missingToday };
}

export function StreakBadge() {
  const { entries } = useEnergyDataContext();
  const { colors } = useTheme();
  const { streak, todayCount, missingToday } = useMemo(
    () => computeStreak(entries),
    [entries]
  );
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

  const flameColor = tierIndex >= 0 ? colors.warning : colors.primary;
  const isMilestone = tierIndex >= 0;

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

  const messages = {
    excellent: "Parabéns! 🎉\nVocê já garantiu o 🔥 hoje.",
    keep: `Faltam ${missingToday} ${
      missingToday === 1 ? "registro" : "registros"
    } hoje\npara manter a ofensiva!`,
    milestone: isMilestone
      ? `Você atingiu ${streak} dias!\nMilestone desbloqueado! 🏆`
      : null,
  };

  return (
    <View style={styles.container}>
      <Pressable onPress={onPress} android_ripple={{ color: colors.surface }}>
        <Animated.View style={[styles.badge, { transform: [{ scale }] }]}>
          <Ionicons
            name={streak > 0 ? "flame" : "flame-outline"}
            size={24}
            color={flameColor}
          />
          <Text style={[styles.count, { color: colors.text }]}>{streak}</Text>
        </Animated.View>
      </Pressable>

      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        onRequestClose={onCloseModal}
      >
        <Pressable style={styles.overlay} onPress={onCloseModal}>
          <View style={styles.modalContent}>
            {/* Large flame with pulse */}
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
                size={80}
                color={flameColor}
              />
            </Animated.View>

            {/* Main message */}
            <Text style={[styles.modalTitle, { color: flameColor }]}>
              Ofensiva: {streak} dia{streak !== 1 ? "s" : ""}
            </Text>

            {/* Status message */}
            <Text style={[styles.modalMessage, { color: colors.text }]}>
              {messages.milestone ||
                (missingToday > 0 ? messages.keep : messages.excellent)}
            </Text>

            {/* Progress bar */}
            {missingToday > 0 && (
              <View style={styles.progressContainer}>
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
            )}

            {/* CTA */}
            <Pressable
              style={[styles.ctaButton, { backgroundColor: flameColor }]}
              onPress={onCloseModal}
            >
              <Text style={styles.ctaText}>
                {missingToday > 0
                  ? "Vou registrar agora! 💪"
                  : "Continuar assim! 🚀"}
              </Text>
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
    count: { fontWeight: "700", fontSize: 16 },
    overlay: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.6)",
      justifyContent: "center",
      alignItems: "center",
    },
    modalContent: {
      backgroundColor: colors.cardBackground,
      borderRadius: 24,
      paddingVertical: 40,
      paddingHorizontal: 24,
      width: "85%",
      maxHeight: height * 0.7,
      alignItems: "center",
      gap: 20,
      shadowColor: "#000",
      shadowOpacity: 0.3,
      shadowRadius: 10,
      elevation: 10,
    },
    flameContainer: {
      marginBottom: 8,
    },
    modalTitle: {
      fontSize: 28,
      fontWeight: "800",
      textAlign: "center",
    },
    modalMessage: {
      fontSize: 16,
      textAlign: "center",
      lineHeight: 24,
    },
    progressContainer: {
      width: "100%",
      height: 8,
      backgroundColor: colors.surface,
      borderRadius: 4,
      overflow: "hidden",
    },
    progressBar: {
      height: "100%",
      borderRadius: 4,
    },
    ctaButton: {
      paddingVertical: 12,
      paddingHorizontal: 24,
      borderRadius: 12,
      marginTop: 8,
    },
    ctaText: {
      color: colors.background,
      fontWeight: "700",
      fontSize: 16,
      textAlign: "center",
    },
  });
};
