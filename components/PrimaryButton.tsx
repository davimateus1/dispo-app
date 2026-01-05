import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from "react-native"
import { colors } from "@/theme/colors"

interface PrimaryButtonProps {
  title: string
  onPress: () => void
  loading?: boolean
  disabled?: boolean
}

export function PrimaryButton({ title, onPress, loading, disabled }: PrimaryButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.button, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? <ActivityIndicator color={colors.background} /> : <Text style={styles.text}>{title}</Text>}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 56,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    color: colors.background,
    fontSize: 16,
    fontWeight: "600",
  },
})
