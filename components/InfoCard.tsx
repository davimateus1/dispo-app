import { ReactNode, useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, tint, type ThemeMode } from "@/theme/colors";

interface InfoCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  tone: string;
  label: string;
  children: ReactNode;
}

// Small highlight: tinted icon square + caption + content.
export function InfoCard({ icon, tone, label, children }: InfoCardProps) {
  const { colors, mode } = useTheme();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);
  return (
    <View style={styles.card}>
      <View style={[styles.icon, { backgroundColor: tint(tone) }]}>
        <Ionicons name={icon} size={22} color={tone} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={styles.label}>{label}</Text>
        {children}
      </View>
    </View>
  );
}

export const infoTextStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    main: { fontSize: 15, fontWeight: "600", color: colors.text, lineHeight: 21 },
    sub: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  });

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    card: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      padding: 16,
      borderRadius: 18,
      backgroundColor: colors.cardBackground,
      ...cardElevation(mode),
    },
    icon: {
      width: 44,
      height: 44,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
    },
    label: {
      fontSize: 12,
      fontWeight: "700",
      color: colors.textSecondary,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
  });
