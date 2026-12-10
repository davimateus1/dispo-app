import { Pressable, Text, StyleSheet, ActivityIndicator } from "react-native";
import { useMemo } from "react";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useTheme } from "@/theme/ThemeProvider";
import { heroGradient } from "@/theme/colors";

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}

export function PrimaryButton({ title, onPress, loading, disabled }: PrimaryButtonProps) {
  const { colors, mode } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const scale = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const inactive = disabled && !loading;

  return (
    <Animated.View style={[pressStyle, !inactive && styles.glow]}>
      <Pressable
        onPress={onPress}
        onPressIn={() => (scale.value = withSpring(0.97, { damping: 20 }))}
        onPressOut={() => (scale.value = withSpring(1, { damping: 12 }))}
        disabled={disabled || loading}
        accessibilityRole="button"
        accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      >
        {inactive ? (
          // Disabled: flat, neutral and clearly not tappable.
          <Animated.View style={[styles.button, { backgroundColor: colors.surface }]}>
            <Text style={[styles.text, { color: colors.muted }]}>{title}</Text>
          </Animated.View>
        ) : (
          <LinearGradient
            colors={heroGradient(mode)}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.button}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.text}>{title}</Text>
            )}
          </LinearGradient>
        )}
      </Pressable>
    </Animated.View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    glow: {
      borderRadius: 16,
      shadowColor: colors.hero[0],
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.3,
      shadowRadius: 14,
      elevation: 6,
    },
    button: {
      minHeight: 56,
      paddingHorizontal: 32,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
    },
    text: { color: "#FFFFFF", fontSize: 16, fontWeight: "700", letterSpacing: 0.2 },
  });
