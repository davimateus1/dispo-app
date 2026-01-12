import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useMemo } from "react";
import { useTheme } from "@/theme/ThemeProvider";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function HelpScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const insets = useSafeAreaInsets();

  const faqs = [
    {
      question: "Como funciona o sistema de ofensiva?",
      answer:
        "Você precisa registrar sua disposição pelo menos 3 vezes por dia (manhã, tarde e noite) para manter a ofensiva. Se registrar menos de 3 vezes em um dia, a sequência é reiniciada.",
    },
    {
      question: "Por que a IA não gera dicas?",
      answer:
        "Se não há chave de API da OpenAI configurada, o app usa dicas geradas localmente baseadas em padrões dos seus dados. Para usar IA avançada com ChatGPT, você precisaria ter a chave de API configurada no servidor.",
    },
    {
      question: "Posso mudar minha meta de energia?",
      answer:
        "Sim! Na home, clique no card 'Meta de Energia' e ajuste o valor desejado. Recomendamos começar com 7.0 pts.",
    },
    {
      question: "Meus dados são sincronizados?",
      answer:
        "Sim! Quando você está autenticado, seus dados são sincronizados com Firebase (Google Cloud) em tempo real. Isso significa que você pode acessar seus dados de qualquer dispositivo onde fizer login. Seus dados também são salvos localmente no celular para acesso offline.",
    },
    {
      question: "Como resetar todos os dados?",
      answer:
        "Vá para Perfil > Limpar Todos os Dados. Isso apagará todos os registros, metas e configurações tanto do seu celular quanto da nuvem (Firebase). Essa ação não pode ser desfeita.",
    },
    {
      question: "O app consome muitos dados?",
      answer:
        "Não! O app é otimizado para usar poucos dados. A sincronização com Firebase é automática mas muito leve. Você só usa mais dados ao solicitar dicas por IA. Se não tiver internet, tudo funciona offline com os dados locais.",
    },
  ];

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <ScrollView
        style={styles.content}
        contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
      >
        <Text style={styles.introText}>
          Encontre respostas para as perguntas mais frequentes sobre o Dispo.
        </Text>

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
          <Text style={styles.sectionTitle}>Ainda tem dúvidas?</Text>
          <Text style={styles.text}>
            Se você não encontrou a resposta aqui, envie um email para:
          </Text>
          <View style={styles.emailBox}>
            <Text style={styles.email}>support@dispo.app</Text>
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
