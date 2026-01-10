import { useMemo } from "react";
import { Animated, View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeProvider";
import { getStreakColor, getStreakVisuals } from "@/utils/streakUtils";

type Props = {
  streak: number;
};

export function StreakHighlight({ streak }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const visuals = getStreakVisuals(streak, colors);
  const cardColor = getStreakColor(streak, colors);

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
      <Ionicons
        name={streak > 0 ? "flame" : "flame-outline"}
        size={visuals.size}
        color="#fff"
      />
      <View style={styles.content}>
        <Text style={styles.value}>{streak}</Text>
        <Text style={styles.label}>
          {streak === 1 ? "dia consecutivo" : "dias consecutivos"}
        </Text>
      </View>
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
    content: { flex: 1 },
    value: { fontSize: 24, fontWeight: "700", color: "#fff", marginBottom: 2 },
    label: { fontSize: 13, color: "rgba(255,255,255,0.8)", fontWeight: "500" },
  });
