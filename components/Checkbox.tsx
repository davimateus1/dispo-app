import React, { ReactNode } from "react";
import { Pressable, View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface CheckboxProps {
  checked: boolean;
  onPress: () => void;
  label: ReactNode;
  labelStyle?: any;
  containerStyle?: any;
  color?: string;
  backgroundColor?: string;
  checkedColor?: string;
  checkmarkColor?: string;
  textColor?: string;
}

export const Checkbox: React.FC<CheckboxProps> = ({
  checked,
  onPress,
  label,
  labelStyle,
  containerStyle,
  color = "#007AFF",
  backgroundColor = "#fff",
  checkedColor = "#007AFF",
  checkmarkColor = "#fff",
  textColor = "#222",
}) => {
  return (
    <Pressable
      style={[styles.container, containerStyle]}
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
    >
      <View
        style={[
          styles.box,
          {
            borderColor: checked ? checkedColor : color,
            backgroundColor: checked ? checkedColor : backgroundColor,
          },
        ]}
      >
        {checked && (
          <Ionicons name="checkmark" size={18} color={checkmarkColor} />
        )}
      </View>
      <View style={{ flex: 1 }}>
        {typeof label === "string" ? (
          <Text style={[styles.label, { color: textColor }, labelStyle]}>
            {label}
          </Text>
        ) : (
          label
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginVertical: 8,
  },
  box: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 14,
    flex: 1,
    flexWrap: "wrap",
  },
});
