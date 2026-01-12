import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeProvider";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function AboutScreen() {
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
          <Text style={styles.version}>v1.0.0</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>O que é Dispo?</Text>
          <Text style={styles.text}>
            Dispo é um aplicativo completo de monitoramento de disposição e
            bem-estar. Registre sua energia nos 3 períodos do dia (manhã, tarde,
            noite), complete hábitos saudáveis, desbloqueie conquistas e receba
            insights personalizados baseados em IA para transformar seu dia a
            dia.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Funcionalidades Principais</Text>

          <Text style={styles.featureItem}>
            ⚡ <Text style={{ fontWeight: "600" }}>Registro de Energia:</Text>{" "}
            Avalie sua disposição 3x ao dia (escala 0-10) com comentários
            opcionais
          </Text>

          <Text style={styles.featureItem}>
            🔥 <Text style={{ fontWeight: "600" }}>Sistema de Ofensiva:</Text>{" "}
            Mantenha sequência de dias com 3+ registros. Acompanhe seu streak em
            tempo real
          </Text>

          <Text style={styles.featureItem}>
            🏆 <Text style={{ fontWeight: "600" }}>15 Conquistas:</Text>{" "}
            Desbloqueie badges como "Primeira Semana", "Dia de Ouro",
            "Madrugador" e mais
          </Text>

          <Text style={styles.featureItem}>
            ✅{" "}
            <Text style={{ fontWeight: "600" }}>Checklist de Bem-estar:</Text>{" "}
            Complete 4 hábitos diários (hidratação, refeição, movimento, foco)
          </Text>

          <Text style={styles.featureItem}>
            📊{" "}
            <Text style={{ fontWeight: "600" }}>Gráficos e Estatísticas:</Text>{" "}
            Visualize evolução semanal/mensal, médias por período, melhores e
            piores dias
          </Text>

          <Text style={styles.featureItem}>
            🎯 <Text style={{ fontWeight: "600" }}>Meta Personalizada:</Text>{" "}
            Defina sua meta de energia média e acompanhe progresso diário
          </Text>

          <Text style={styles.featureItem}>
            🧠 <Text style={{ fontWeight: "600" }}>Insights Automáticos:</Text>{" "}
            Análise inteligente de padrões com recomendações personalizadas
          </Text>

          <Text style={styles.featureItem}>
            🤖 <Text style={{ fontWeight: "600" }}>Dicas com IA:</Text>{" "}
            Sugestões geradas por ChatGPT baseadas no seu histórico
          </Text>

          <Text style={styles.featureItem}>
            🔔{" "}
            <Text style={{ fontWeight: "600" }}>
              Notificações Inteligentes:
            </Text>{" "}
            Configure lembretes personalizados para cada período do dia
          </Text>

          <Text style={styles.featureItem}>
            🎨 <Text style={{ fontWeight: "600" }}>21 Avatares Temáticos:</Text>{" "}
            Personalize seu perfil com ícones de energia (Furacão, Sol, Raio,
            Átomo...)
          </Text>

          <Text style={styles.featureItem}>
            📱{" "}
            <Text style={{ fontWeight: "600" }}>Sincronização em Nuvem:</Text>{" "}
            Acesse seus dados de qualquer dispositivo com Firebase
          </Text>

          <Text style={styles.featureItem}>
            🌙 <Text style={{ fontWeight: "600" }}>Tema Escuro/Claro:</Text>{" "}
            Interface adaptável para conforto visual em qualquer hora
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Como Usar o Dispo</Text>

          <Text style={styles.text}>
            <Text style={{ fontWeight: "600" }}>1. Configure seu Perfil</Text>
            {"\n"}
            Escolha seu avatar favorito e defina sua meta de energia inicial
          </Text>

          <Text style={styles.text}>
            <Text style={{ fontWeight: "600" }}>
              2. Registre sua Disposição
            </Text>
            {"\n"}
            Faça pelo menos 3 registros por dia (manhã, tarde, noite) para
            manter a ofensiva
          </Text>

          <Text style={styles.text}>
            <Text style={{ fontWeight: "600" }}>3. Complete o Checklist</Text>
            {"\n"}
            Marque hábitos diários: 2L de água, refeição balanceada, 10min de
            movimento, 25min de foco
          </Text>

          <Text style={styles.text}>
            <Text style={{ fontWeight: "600" }}>4. Acompanhe Estatísticas</Text>
            {"\n"}
            Veja gráficos de evolução, identifique padrões e descubra seu melhor
            período
          </Text>

          <Text style={styles.text}>
            <Text style={{ fontWeight: "600" }}>5. Desbloqueie Conquistas</Text>
            {"\n"}
            Alcance metas e ganhe badges especiais conforme progride
          </Text>

          <Text style={styles.text}>
            <Text style={{ fontWeight: "600" }}>6. Use Insights e IA</Text>
            {"\n"}
            Receba dicas automáticas e sugestões personalizadas por inteligência
            artificial
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacidade & Dados</Text>
          <Text style={styles.text}>
            <Text style={{ fontWeight: "600" }}>Armazenamento Local:</Text> Seus
            dados são armazenados localmente no seu celular para acesso rápido e
            offline.
          </Text>
          <Text style={styles.text}>
            <Text style={{ fontWeight: "600" }}>Sincronização na Nuvem:</Text>{" "}
            Quando você está autenticado, seus dados também são sincronizados
            com Firebase (Google Cloud) para backup seguro e acesso entre
            dispositivos.
          </Text>
          <Text style={styles.text}>
            <Text style={{ fontWeight: "600" }}>IA:</Text> Requisições para
            gerar dicas personalizadas com ChatGPT são feitas apenas quando você
            solicita.
          </Text>
          <Text style={styles.text}>
            Todos os dados são criptografados em trânsito. Você controla seu
            acesso através de autenticação segura.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contato & Feedback</Text>
          <Text style={styles.text}>
            Gostaria de enviar feedback ou sugerir uma feature? Envie um email
            para: feedback@dispo.app
          </Text>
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
