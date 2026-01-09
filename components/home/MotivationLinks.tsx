import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { useTheme } from "@/theme/ThemeProvider";

const LINKS = [
  {
    icon: "play-circle" as const,
    label: "Vídeo rápido: 5 minutos de alongamento guiado",
    url: "https://www.youtube.com/watch?v=ceQYvwG3Htk",
  },
  {
    icon: "sparkles-outline" as const,
    label: "Respiração para recuperar energia em 2 minutos",
    url: "https://www.instagram.com/reel/DJzOd-6xXo3/",
  },
  {
    icon: "bulb-outline" as const,
    label: "Como planejar um bloco de foco curto",
    url: "https://www.instagram.com/reel/DN0GwYM3okx/?hl=pt",
  },
];

export function MotivationLinks() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.section}>
      <Text style={styles.title}>Motivação e prática</Text>
      {LINKS.map((link) => (
        <TouchableOpacity
          key={link.url}
          style={styles.linkCard}
          onPress={() => Linking.openURL(link.url)}
          activeOpacity={0.85}
        >
          <Ionicons name={link.icon} size={22} color={colors.primaryDark} />
          <Text style={styles.linkText}>{link.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    section: { gap: 12 },
    title: {
      fontSize: 18,
      fontWeight: "700",
      color: colors.text,
    },
    linkCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 14,
      backgroundColor: colors.cardBackground,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    linkText: {
      color: colors.text,
      fontSize: 14,
      flex: 1,
    },
  });
