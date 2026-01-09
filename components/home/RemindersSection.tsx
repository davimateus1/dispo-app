import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { useTheme } from "@/theme/ThemeProvider";
import type { ReminderItem } from "@/types";

interface RemindersSectionProps {
  reminders: ReminderItem[];
  reminderText: string;
  onChangeText: (text: string) => void;
  onAdd: () => void;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}

export function RemindersSection({
  reminders,
  reminderText,
  onChangeText,
  onAdd,
  onToggle,
  onRemove,
}: RemindersSectionProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Lembretes rápidos</Text>
      <View style={styles.reminderInputRow}>
        <TextInput
          placeholder="Ex.: beber água às 15h"
          placeholderTextColor={colors.textSecondary}
          style={styles.reminderInput}
          value={reminderText}
          onChangeText={onChangeText}
          onSubmitEditing={onAdd}
          returnKeyType="done"
        />
        <TouchableOpacity
          style={styles.addReminderButton}
          onPress={onAdd}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={20} color={colors.onPrimary} />
        </TouchableOpacity>
      </View>
      {reminders.length === 0 ? (
        <Text style={styles.emptyHint}>
          Sem lembretes ainda. Crie os que fazem sentido para você.
        </Text>
      ) : (
        <View style={styles.cardList}>
          {reminders.map((item) => (
            <View key={item.id} style={styles.reminderItem}>
              <TouchableOpacity
                onPress={() => onToggle(item.id)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={item.completed ? "checkbox" : "square-outline"}
                  size={22}
                  color={
                    item.completed ? colors.primaryDark : colors.textSecondary
                  }
                />
              </TouchableOpacity>
              <Text
                style={[
                  styles.reminderText,
                  item.completed && styles.reminderTextCompleted,
                ]}
              >
                {item.text}
              </Text>
              <TouchableOpacity
                onPress={() => onRemove(item.id)}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    section: { gap: 12 },
    sectionTitle: {
      fontSize: 18,
      fontWeight: "700",
      color: colors.text,
    },
    reminderInputRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    reminderInput: {
      flex: 1,
      backgroundColor: colors.cardBackground,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 14,
      color: colors.text,
    },
    addReminderButton: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    emptyHint: {
      color: colors.textSecondary,
      fontSize: 13,
    },
    cardList: {
      backgroundColor: colors.cardBackground,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 8,
    },
    reminderItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 10,
    },
    reminderText: {
      flex: 1,
      color: colors.text,
      fontSize: 14,
    },
    reminderTextCompleted: {
      color: colors.textSecondary,
      textDecorationLine: "line-through",
    },
  });
