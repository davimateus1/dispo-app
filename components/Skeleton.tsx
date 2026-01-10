import { View, StyleSheet, Animated } from "react-native";
import { useEffect, useRef } from "react";
import { useTheme } from "@/theme/ThemeProvider";

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  marginVertical?: number;
  marginHorizontal?: number;
}

export function Skeleton({
  width = "100%",
  height = 16,
  borderRadius = 8,
  marginVertical = 8,
  marginHorizontal = 0,
}: SkeletonProps) {
  const { colors } = useTheme();
  const opacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.5,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [opacity]);

  const numericWidth = typeof width === "number" ? width : undefined;
  const percentWidth = typeof width === "string" ? width : undefined;

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          ...(numericWidth !== undefined && { width: numericWidth }),
          ...(percentWidth !== undefined && { width: percentWidth as any }),
          height,
          borderRadius,
          marginVertical,
          marginHorizontal,
          backgroundColor: colors.border,
          opacity,
        },
      ]}
    />
  );
}

export function SkeletonCard({
  marginVertical = 12,
  marginHorizontal = 24,
}: {
  marginVertical?: number;
  marginHorizontal?: number;
}) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.cardBackground,
          marginVertical,
          marginHorizontal,
        },
      ]}
    >
      <View style={{ flex: 1 }}>
        <Skeleton width="70%" height={16} marginVertical={4} />
        <Skeleton width="50%" height={12} marginVertical={4} />
      </View>
      <Skeleton width={60} height={60} borderRadius={10} />
    </View>
  );
}

export function SkeletonSection({
  lines = 3,
  marginVertical = 12,
}: {
  lines?: number;
  marginVertical?: number;
}) {
  return (
    <View style={{ marginVertical }}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          width={i === lines - 1 ? "70%" : "100%"}
          height={i === 0 ? 24 : 48}
          marginVertical={4}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    overflow: "hidden",
  },
  card: {
    padding: 16,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
  },
});
