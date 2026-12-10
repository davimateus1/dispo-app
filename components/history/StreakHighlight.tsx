import { useEffect, useMemo, useRef } from "react";
import { Animated, View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/theme/ThemeProvider";
import { getStreakColor, getStreakVisuals } from "@/utils/streakUtils";
import { LinearGradient } from "expo-linear-gradient";
import { Flame } from "@/components/streak/Flame";
import { tierFor } from "@/utils/streakTiers";
import { heroGradient } from "@/theme/colors";

type Props = {
  streak: number;
  missingToday: number;
  needsAttention: boolean;
};

export function StreakHighlight({
  streak,
  missingToday,
  needsAttention,
}: Props) {
  const attentionColorAnim = useRef(new Animated.Value(0)).current;
  const { colors, mode } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const visuals = getStreakVisuals(streak, colors);
  const cardColor = getStreakColor(streak, colors);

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

  return (
    <Animated.View
      style={[
        styles.card,
        { backgroundColor: cardColor },
        {
          shadowColor: visuals.shadowColor,
          shadowOpacity: visuals.shadowOpacity,
          shadowRadius: visuals.shadowRadius,
          elevation: Math.ceil(visuals.shadowRadius / 2),
        },
      ]}
    >
      {streak < 10 && (
        // Base tier wears the brand gradient; milestone tiers keep their color.
        <LinearGradient
          colors={heroGradient(mode)}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFill, { borderRadius: 20 }]}
        />
      )}
      <View style={styles.iconWrapper}>
        <View style={styles.flameBox}>
          <Flame palette={tierFor(streak).flame} size={30} />
        </View>
      </View>
      <View style={styles.content}>
        <Text style={styles.value}>{streak}</Text>
        <Text style={styles.label}>
          {streak === 1 ? t("history.singleDay") : t("history.multipleDays")} · {t(`streak.tiers.${tierFor(streak).id}`)}
        </Text>
        {needsAttention && (
          <Text style={styles.warningText}>
            {missingToday === 1
              ? t("history.missingRecords", { count: missingToday })
              : t("history.missingRecordsPlural", { count: missingToday })}
          </Text>
        )}
      </View>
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
          <Ionicons name="alert" size={20} color="#fff" />
        </Animated.View>
      )}
    </Animated.View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    card: {
      borderRadius: 20,
      padding: 20,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    iconWrapper: {
      position: "relative",
    },
    attentionBadge: {
      width: 32,
      height: 32,
      borderRadius: 16,
      borderWidth: 2,
      alignItems: "center",
      justifyContent: "center",
    },
    content: { flex: 1 },
    flameBox: {
      width: 52,
      height: 52,
      borderRadius: 16,
      backgroundColor: "rgba(255,255,255,0.16)",
      alignItems: "center",
      justifyContent: "center",
    },
    value: { fontSize: 24, fontWeight: "700", color: "#fff", marginBottom: 2 },
    label: { fontSize: 13, color: "rgba(255,255,255,0.8)", fontWeight: "500" },
    warningText: {
      fontSize: 11,
      color: "rgba(255,255,255,0.9)",
      fontWeight: "600",
      marginTop: 4,
    },
  });
