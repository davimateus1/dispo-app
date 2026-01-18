import { useEffect, useMemo, useRef } from "react";
import { Animated, View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/theme/ThemeProvider";
import { getStreakColor, getStreakVisuals } from "@/utils/streakUtils";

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
  const { colors } = useTheme();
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
      <View style={styles.iconWrapper}>
        <Ionicons
          name={streak > 0 ? "flame" : "flame-outline"}
          size={visuals.size}
          color="#fff"
        />
      </View>
      <View style={styles.content}>
        <Text style={styles.value}>{streak}</Text>
        <Text style={styles.label}>
          {streak === 1 ? t("history.singleDay") : t("history.multipleDays")}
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
      borderRadius: 12,
      padding: 16,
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
    value: { fontSize: 24, fontWeight: "700", color: "#fff", marginBottom: 2 },
    label: { fontSize: 13, color: "rgba(255,255,255,0.8)", fontWeight: "500" },
    warningText: {
      fontSize: 11,
      color: "rgba(255,255,255,0.9)",
      fontWeight: "600",
      marginTop: 4,
    },
  });
