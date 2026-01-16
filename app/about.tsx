import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/theme/ThemeProvider";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function AboutScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const insets = useSafeAreaInsets();

  (AboutScreen as any).options = {
    headerLeft: () => (
      <Pressable onPress={() => router.back()} style={{ paddingLeft: 16 }}>
        <Ionicons name="chevron-back" size={24} color={colors.text} />
      </Pressable>
    ),
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <ScrollView
        style={styles.content}
        contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
      >
        <View style={styles.logoSection}>
          <Ionicons name="flash" size={64} color={colors.primary} />
          <Text style={styles.appName}>Dispo</Text>
          <Text style={styles.version}>{t("about.version")}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("about.whatIs")}</Text>
          <Text style={styles.text}>{t("about.description")}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("about.mainFeatures")}</Text>

          <Text style={styles.featureItem}>
            {t("about.energyTracking")}{" "}
            <Text style={{ fontWeight: "600" }}></Text>{" "}
            {t("about.energyTrackingDesc")}
          </Text>

          <Text style={styles.featureItem}>
            {t("about.streakSystem")}{" "}
            <Text style={{ fontWeight: "600" }}></Text>{" "}
            {t("about.streakSystemDesc")}
          </Text>

          <Text style={styles.featureItem}>
            {t("about.achievements")}{" "}
            <Text style={{ fontWeight: "600" }}></Text>{" "}
            {t("about.achievementsDesc")}
          </Text>

          <Text style={styles.featureItem}>
            {t("about.wellnessChecklist")}{" "}
            <Text style={{ fontWeight: "600" }}></Text>{" "}
            {t("about.wellnessChecklistDesc")}
          </Text>

          <Text style={styles.featureItem}>
            {t("about.chartsStats")} <Text style={{ fontWeight: "600" }}></Text>{" "}
            {t("about.chartsStatsDesc")}
          </Text>

          <Text style={styles.featureItem}>
            {t("about.customGoal")} <Text style={{ fontWeight: "600" }}></Text>{" "}
            {t("about.customGoalDesc")}
          </Text>

          <Text style={styles.featureItem}>
            {t("about.autoInsights")}{" "}
            <Text style={{ fontWeight: "600" }}></Text>{" "}
            {t("about.autoInsightsDesc")}
          </Text>

          <Text style={styles.featureItem}>
            {t("about.aiTips")} <Text style={{ fontWeight: "600" }}></Text>{" "}
            {t("about.aiTipsDesc")}
          </Text>

          <Text style={styles.featureItem}>
            {t("about.smartNotifications")}{" "}
            <Text style={{ fontWeight: "600" }}></Text>{" "}
            {t("about.smartNotificationsDesc")}
          </Text>

          <Text style={styles.featureItem}>
            {t("about.avatars")} <Text style={{ fontWeight: "600" }}></Text>{" "}
            {t("about.avatarsDesc")}
          </Text>

          <Text style={styles.featureItem}>
            {t("about.cloudSync")} <Text style={{ fontWeight: "600" }}></Text>{" "}
            {t("about.cloudSyncDesc")}
          </Text>

          <Text style={styles.featureItem}>
            {t("about.darkLight")} <Text style={{ fontWeight: "600" }}></Text>{" "}
            {t("about.darkLightDesc")}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("about.howToUse")}</Text>

          <Text style={styles.text}>
            <Text style={{ fontWeight: "600" }}>{t("about.step1")}</Text>
            {"\n"}
            {t("about.step1Desc")}
          </Text>

          <Text style={styles.text}>
            <Text style={{ fontWeight: "600" }}>{t("about.step2")}</Text>
            {"\n"}
            {t("about.step2Desc")}
          </Text>

          <Text style={styles.text}>
            <Text style={{ fontWeight: "600" }}>{t("about.step3")}</Text>
            {"\n"}
            {t("about.step3Desc")}
          </Text>

          <Text style={styles.text}>
            <Text style={{ fontWeight: "600" }}>{t("about.step4")}</Text>
            {"\n"}
            {t("about.step4Desc")}
          </Text>

          <Text style={styles.text}>
            <Text style={{ fontWeight: "600" }}>{t("about.step5")}</Text>
            {"\n"}
            {t("about.step5Desc")}
          </Text>

          <Text style={styles.text}>
            <Text style={{ fontWeight: "600" }}>{t("about.step6")}</Text>
            {"\n"}
            {t("about.step6Desc")}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("about.privacyData")}</Text>
          <Text style={styles.text}>
            <Text style={{ fontWeight: "600" }}>{t("about.localStorage")}</Text>{" "}
            {t("about.localStorageDesc")}
          </Text>
          <Text style={styles.text}>
            <Text style={{ fontWeight: "600" }}>{t("about.cloudSync2")}</Text>{" "}
            {t("about.cloudSyncDesc2")}
          </Text>
          <Text style={styles.text}>
            <Text style={{ fontWeight: "600" }}>{t("about.aiData")}</Text>{" "}
            {t("about.aiDataDesc")}
          </Text>
          <Text style={styles.text}>{t("about.dataEncryption")}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("about.contactFeedback")}</Text>
          <Text style={styles.text}>{t("about.feedbackText")}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      flex: 1,
      padding: 16,
    },
    logoSection: {
      alignItems: "center",
      paddingVertical: 24,
      gap: 8,
    },
    appName: {
      fontSize: 32,
      fontWeight: "800",
      color: colors.text,
    },
    version: {
      fontSize: 14,
      color: colors.textSecondary,
    },
    section: {
      marginBottom: 24,
      gap: 8,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: "700",
      color: colors.primary,
      marginBottom: 8,
    },
    text: {
      fontSize: 14,
      color: colors.text,
      lineHeight: 20,
      marginBottom: 6,
    },
    featureItem: {
      fontSize: 14,
      color: colors.text,
      lineHeight: 22,
      marginBottom: 6,
    },
  });
