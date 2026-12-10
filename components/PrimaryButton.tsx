import { Pressable, Text, StyleSheet, ActivityIndicator } from "react-native";
import { useMemo } from "react";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useTheme } from "@/theme/ThemeProvider";

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}

export function PrimaryButton({
  title,
  onPress,
  loading,
  disabled,
}: PrimaryButtonProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const scale = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={pressStyle}>
      <Pressable
        style={[styles.button, disabled && styles.disabled]}
        onPress={onPress}
        onPressIn={() => (scale.value = withSpring(0.97, { damping: 20 }))}
        onPressOut={() => (scale.value = withSpring(1, { damping: 12 }))}
        disabled={disabled || loading}
        accessibilityRole="button"
      >
        {loading ? (
          <ActivityIndicator color={colors.onPrimary} />
        ) : (
          <Text style={styles.text}>{title}</Text>
        )}
      </Pressable>
    </Animated.View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    button: {
      backgroundColor: colors.primary,
      paddingVertical: 16,
      paddingHorizontal: 32,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
      minHeight: 56,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.3,
      shadowRadius: 14,
      elevation: 6,
    },
    disabled: {
      opacity: 0.5,
    },
    text: {
      color: colors.onPrimary,
      fontSize: 16,
      fontWeight: "700",
    },
  });
