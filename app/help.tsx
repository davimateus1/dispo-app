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
      question: "Como funciona o sistema de ofensiva (streak)?",
      answer:
        "Você precisa registrar sua disposição pelo menos 3 vezes por dia (manhã, tarde e noite) para manter a ofensiva ativa. Se registrar menos de 3 vezes em um dia, a sequência é reiniciada do zero. O contador de ofensiva aparece na home e mostra quantos dias consecutivos você manteve o hábito.",
    },
    {
      question: "Quais são as 15 conquistas disponíveis?",
      answer:
        "Temos conquistas para diferentes marcos: Primeiro Passo (1º registro), Primeira Semana (7 dias de ofensiva), Ofensiva Inicial (30 dias), Lenda em Ascensão (100 dias), Ano Completo (365 dias), Dia de Ouro (pontuação 9+), Pontuação Perfeita (10 pts), Semana Perfeita (3+ registros/dia por 7 dias), Semana Energizada (média 8+), Consistência (3 períodos por 30 dias), Madrugador, Coruja Noturna, Mestre dos Hábitos e Retorno Triunfal.",
    },
    {
      question: "Como funcionam os hábitos diários?",
      answer:
        "O checklist de bem-estar tem 4 hábitos: Hidratação (2L de água), Refeição equilibrada (proteína + fibras), Movimento (10min de alongamento/caminhada) e Bloco de foco (25min sem interrupções). Complete todos diariamente para desbloquear conquistas e melhorar insights.",
    },
    {
      question: "Posso mudar minha meta de energia?",
      answer:
        "Sim! Na home, toque no card 'Meta de Energia' e ajuste o valor desejado (escala 0-10). Recomendamos começar com 7.0 pts e ajustar conforme seu progresso. A meta ajuda a visualizar se você está atingindo seus objetivos diários.",
    },
    {
      question: "Como trocar meu avatar?",
      answer:
        "Vá em Perfil, toque no seu avatar atual e escolha entre 21 opções temáticas de energia como Furacão, Sol, Bateria, Estrela, Raio, Átomo, Plasma e muito mais. Seu avatar é sincronizado entre dispositivos.",
    },
    {
      question: "O que são os insights automáticos?",
      answer:
        "O app analisa automaticamente seus registros para identificar padrões: melhor período do dia, dias com energia baixa, tendências semanais, correlações com hábitos e muito mais. Essas análises aparecem na home e são atualizadas conforme você registra.",
    },
    {
      question: "Como funcionam as dicas por IA?",
      answer:
        "Quando configurado com API da OpenAI, o app gera sugestões personalizadas usando ChatGPT baseadas no seu histórico completo. Sem API configurada, você recebe dicas inteligentes geradas localmente baseadas em padrões dos seus dados.",
    },
    {
      question: "Meus dados são sincronizados?",
      answer:
        "Sim! Ao fazer login, todos os dados são sincronizados em tempo real com Firebase (Google Cloud): registros de energia, hábitos, conquistas, configurações, avatar e tema. Você pode acessar de qualquer dispositivo. Os dados também ficam salvos localmente para uso offline.",
    },
    {
      question: "Como configurar notificações personalizadas?",
      answer:
        "Vá em Perfil > Notificações e defina horários específicos para manhã, tarde e noite. Você pode ativar/desativar notificações e testar cada horário. Os lembretes ajudam a manter a consistência dos registros.",
    },
    {
      question: "O que significam os gráficos de evolução?",
      answer:
        "O app mostra dois gráficos: evolução dos últimos 7 dias e evolução mensal. Você pode alternar entre visualizações e ver médias por período (manhã/tarde/noite), identificar tendências e acompanhar progresso ao longo do tempo.",
    },
    {
      question: "Como funciona o histórico de registros?",
      answer:
        "Na aba Histórico você vê todos os seus registros organizados por data, com pontuação, período e comentários. Perfeito para revisar padrões e entender como sua disposição variou ao longo do tempo.",
    },
    {
      question: "Posso adicionar comentários nos registros?",
      answer:
        "Sim! Ao registrar sua disposição, há um campo opcional para comentários. Use para anotar o que afetou sua energia: 'dormi mal', 'reunião estressante', 'exercício pela manhã', etc. Esses comentários aparecem no histórico.",
    },
    {
      question: "Como funciona o tema escuro/claro?",
      answer:
        "Vá em Perfil > Tema e alterne entre modo claro e escuro. A preferência é sincronizada entre dispositivos e aplicada instantaneamente em todo o app para conforto visual.",
    },
    {
      question: "Como resetar todos os dados?",
      answer:
        "Vá para Perfil > Limpar Todos os Dados. Isso apagará TODOS os registros, conquistas, hábitos, configurações e avatar tanto do celular quanto da nuvem Firebase. Essa ação é irreversível e não pode ser desfeita. Use com cautela!",
    },
    {
      question: "O app consome muitos dados móveis?",
      answer:
        "Não! O app é extremamente leve. A sincronização Firebase é automática mas usa muito pouco dados (apenas texto). Maior consumo é apenas ao solicitar dicas por IA. Funciona perfeitamente offline usando dados locais.",
    },
    {
      question: "Como vejo minhas conquistas desbloqueadas?",
      answer:
        "Vá em Perfil > Conquistas para ver todas as 15 conquistas disponíveis. As desbloqueadas aparecem coloridas com data, e as bloqueadas aparecem em cinza com ícone de cadeado mostrando o que é necessário para desbloquear.",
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
