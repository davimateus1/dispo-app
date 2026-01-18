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
import { useTranslation } from "react-i18next";

export function MotivationLinks() {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const LINKS_BY_LANGUAGE = {
    pt: [
      {
        icon: "play-circle" as const,
        labelKey: "motivation.videoLabel",
        url: "https://www.youtube.com/watch?v=ceQYvwG3Htk",
      },
      {
        icon: "sparkles-outline" as const,
        labelKey: "motivation.breathingLabel",
        url: "https://www.instagram.com/reel/DJzOd-6xXo3/",
      },
      {
        icon: "bulb-outline" as const,
        labelKey: "motivation.focusLabel",
        url: "https://www.instagram.com/reel/DN0GwYM3okx/?hl=pt",
      },
    ],
    en: [
      {
        icon: "play-circle" as const,
        labelKey: "motivation.videoLabel",
        url: "https://www.youtube.com/watch?v=Ef6LwAaB3_E",
      },
      {
        icon: "sparkles-outline" as const,
        labelKey: "motivation.breathingLabel",
        url: "https://www.youtube.com/watch?v=uNeoLT1axSI",
      },
      {
        icon: "bulb-outline" as const,
        labelKey: "motivation.focusLabel",
        url: "https://www.youtube.com/watch?v=_4lHysLTyhY",
      },
    ],
    es: [
      {
        icon: "play-circle" as const,
        labelKey: "motivation.videoLabel",
        url: "https://www.youtube.com/watch?v=ceQYvwG3Htk",
      },
      {
        icon: "sparkles-outline" as const,
        labelKey: "motivation.breathingLabel",
        url: "https://www.instagram.com/reel/DJzOd-6xXo3/",
      },
      {
        icon: "bulb-outline" as const,
        labelKey: "motivation.focusLabel",
        url: "https://www.instagram.com/reel/DN0GwYM3okx/?hl=pt",
      },
    ],
  };

  const currentLanguage = i18n.language as keyof typeof LINKS_BY_LANGUAGE;
  const LINKS = LINKS_BY_LANGUAGE[currentLanguage] || LINKS_BY_LANGUAGE.pt;

  return (
    <View style={styles.section}>
      <Text style={styles.title}>{t("motivation.title")}</Text>
      {LINKS.map((link) => (
        <TouchableOpacity
          key={link.url}
          style={styles.linkCard}
          onPress={() => Linking.openURL(link.url)}
          activeOpacity={0.85}
        >
          <Ionicons name={link.icon} size={22} color={colors.primary} />
          <Text style={styles.linkText}>{t(link.labelKey)}</Text>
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
