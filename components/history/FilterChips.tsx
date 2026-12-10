import { useMemo } from "react";
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
} from "react-native";
import { useTheme } from "@/theme/ThemeProvider";

type Option<T> = {
  label: string;
  value: T;
};

type Props<T> = {
  title: string;
  options: Array<Option<T>>;
  value: T;
  onChange: (v: T) => void;
};

export function FilterChips<T>({ title, options, value, onChange }: Props<T>) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.section}>
      <Text style={styles.title}>{title}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        {options.map((opt) => {
          const isActive = opt.value === value;
          return (
            <TouchableOpacity
              key={String(opt.value)}
              style={[
                styles.chip,
                isActive && {
                  backgroundColor: colors.primary,
                  borderColor: colors.primary,
                },
              ]}
              onPress={() => onChange(opt.value)}
            >
              <Text style={[styles.chipText, isActive && { color: "#fff" }]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    section: { marginBottom: 18 },
    title: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.text,
      marginBottom: 10,
      marginLeft: 0,
    },
    container: {
      marginHorizontal: -24,
      paddingHorizontal: 24,
    },
    content: {
      gap: 8,
      paddingRight: 24,
    },
    chip: {
      paddingHorizontal: 16,
      minHeight: 40,
      justifyContent: "center",
      borderRadius: 20,
      backgroundColor: colors.cardBackground,
      borderWidth: 1,
      borderColor: colors.border,
    },
    chipText: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.textSecondary,
    },
  });
