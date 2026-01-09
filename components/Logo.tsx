import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { useTheme } from "@/theme/ThemeProvider";

type LogoSize = "large" | "medium" | "small";

interface LogoProps {
  size?: LogoSize;
}

const sizeMap: Record<LogoSize, { icon: number; text: number; gap: number }> = {
  large: { icon: 44, text: 40, gap: 10 },
  medium: { icon: 32, text: 28, gap: 8 },
  small: { icon: 26, text: 22, gap: 6 },
};

export function Logo({ size = "large" }: LogoProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors, size), [colors, size]);

  return (
    <View style={styles.container}>
      <Ionicons name="flash" size={sizeMap[size].icon} color={colors.primary} />
      <Text style={styles.text}>Dispo</Text>
    </View>
  );
}

const createStyles = (
  colors: ReturnType<typeof useTheme>["colors"],
  size: LogoSize
) =>
  StyleSheet.create({
    container: {
      flexDirection: "row",
      alignItems: "center",
      gap: sizeMap[size].gap,
    },
    text: {
      color: colors.text,
      fontSize: sizeMap[size].text,
      fontWeight: "800",
      letterSpacing: 0.5,
    },
  });
