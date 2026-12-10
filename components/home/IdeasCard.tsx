import { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, tint, type ThemeMode } from "@/theme/colors";

/** Observations and habit ideas in one compact card; the icon color tells them apart. */
export function IdeasCard({ insights, habits }: { insights: string[]; habits: string[] }) {
  const { colors, mode } = useTheme();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);
  const rows = [
    ...insights.map((text) => ({ text, icon: "bulb-outline" as const, tone: colors.morning })),
    ...habits.map((text) => ({ text, icon: "leaf-outline" as const, tone: colors.success })),
  ];
  if (!rows.length) return null;

  return (
    <View style={styles.card}>
      {rows.map((r, i) => (
        <View key={i} style={[styles.row, i > 0 && styles.divider]}>
          <View style={[styles.icon, { backgroundColor: tint(r.tone, 0.16) }]}>
            <Ionicons name={r.icon} size={18} color={r.tone} />
          </View>
          <Text style={styles.text}>{r.text}</Text>
        </View>
      ))}
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    card: { backgroundColor: colors.cardBackground, borderRadius: 20, paddingHorizontal: 16, ...cardElevation(mode) },
    row: { flexDirection: "row", alignItems: "flex-start", gap: 12, paddingVertical: 14 },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
    icon: { width: 34, height: 34, borderRadius: 11, alignItems: "center", justifyContent: "center" },
    text: { flex: 1, fontSize: 14, lineHeight: 20, color: colors.text, paddingTop: 1 },
  });
