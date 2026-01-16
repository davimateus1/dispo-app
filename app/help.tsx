import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/theme/ThemeProvider";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function HelpScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const insets = useSafeAreaInsets();

  const faqs = [
    {
      question: t("help.faq1Q"),
      answer: t("help.faq1A"),
    },
    {
      question: t("help.faq2Q"),
      answer: t("help.faq2A"),
    },
    {
      question: t("help.faq3Q"),
      answer: t("help.faq3A"),
    },
    {
      question: t("help.faq4Q"),
      answer: t("help.faq4A"),
    },
    {
      question: t("help.faq5Q"),
      answer: t("help.faq5A"),
    },
    {
      question: t("help.faq6Q"),
      answer: t("help.faq6A"),
    },
    {
      question: t("help.faq7Q"),
      answer: t("help.faq7A"),
    },
    {
      question: t("help.faq8Q"),
      answer: t("help.faq8A"),
    },
    {
      question: t("help.faq9Q"),
      answer: t("help.faq9A"),
    },
    {
      question: t("help.faq10Q"),
      answer: t("help.faq10A"),
    },
    {
      question: t("help.faq11Q"),
      answer: t("help.faq11A"),
    },
    {
      question: t("help.faq12Q"),
      answer: t("help.faq12A"),
    },
    {
      question: t("help.faq13Q"),
      answer: t("help.faq13A"),
    },
    {
      question: t("help.faq14Q"),
      answer: t("help.faq14A"),
    },
    {
      question: t("help.faq15Q"),
      answer: t("help.faq15A"),
    },
    {
      question: t("help.faq16Q"),
      answer: t("help.faq16A"),
    },
  ];

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <ScrollView
        style={styles.content}
        contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
      >
        <Text style={styles.introText}>{t("help.intro")}</Text>

        {faqs.map((faq, idx) => (
          <View key={idx} style={styles.faqItem}>
            <View style={styles.questionRow}>
              <Ionicons name="help-circle" size={18} color={colors.primary} />
              <Text style={styles.question}>{faq.question}</Text>
            </View>
            <Text style={styles.answer}>{faq.answer}</Text>
          </View>
        ))}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("help.moreQuestions")}</Text>
          <Text style={styles.text}>{t("help.notFoundAnswer")}</Text>
          <View style={styles.emailBox}>
            <Text style={styles.email}>{t("help.supportEmail")}</Text>
          </View>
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
    introText: {
      fontSize: 14,
      color: colors.textSecondary,
      marginBottom: 20,
      lineHeight: 20,
    },
    faqItem: {
      backgroundColor: colors.cardBackground,
      borderRadius: 12,
      padding: 14,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 8,
    },
    questionRow: {
      flexDirection: "row",
      gap: 8,
      alignItems: "flex-start",
    },
    question: {
      fontSize: 14,
      fontWeight: "700",
      color: colors.text,
      flex: 1,
      lineHeight: 20,
    },
    answer: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 18,
      marginLeft: 26,
    },
    section: {
      marginTop: 24,
      marginBottom: 40,
      gap: 12,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: "700",
      color: colors.text,
    },
    text: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
    },
    emailBox: {
      backgroundColor: colors.surface,
      borderRadius: 8,
      padding: 12,
      alignItems: "center",
    },
    email: {
      color: colors.primary,
      fontWeight: "600",
      fontSize: 14,
    },
  });
