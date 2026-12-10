import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeProvider";
import { tint } from "@/theme/colors";

/** Groups the Home into labelled sections, with an optional colored link on the right. */
export function SectionHeader({
  title,
  action,
}: {
  title: string;
  action?: { label: string; icon: keyof typeof Ionicons.glyphMap; tone: string; onPress: () => void };
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.title, { color: colors.text }]} accessibilityRole="header">
        {title}
      </Text>
      {action && (
        <Pressable
          onPress={action.onPress}
          accessibilityRole="button"
          hitSlop={6}
          style={({ pressed }) => [styles.action, { backgroundColor: tint(action.tone, 0.14) }, pressed && { opacity: 0.7 }]}
        >
          <Ionicons name={action.icon} size={15} color={action.tone} />
          <Text style={[styles.actionText, { color: action.tone }]}>{action.label}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 8 },
  title: { fontSize: 20, fontWeight: "800", flexShrink: 1 },
  action: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    minHeight: 32,
    borderRadius: 999,
  },
  actionText: { fontSize: 13, fontWeight: "800" },
});
