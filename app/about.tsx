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
            Dispo é um app que ajuda você a monitorar, entender e melhorar sua
            disposição diária. Registre sua energia nos 3 períodos do dia
            (manhã, tarde, noite) e receba insights personalizados baseados em
            IA para potencializar seu bem-estar.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Funcionalidades</Text>
          <Text style={styles.featureItem}>
            🔥 Sistema de Ofensiva: Mantenha uma sequência de dias com registros
          </Text>
          <Text style={styles.featureItem}>
            📊 Análises Inteligentes: Padrões correlacionados com seus hábitos
          </Text>
          <Text style={styles.featureItem}>
            🏆 Conquistas: Desbloqueie badges especiais
          </Text>
          <Text style={styles.featureItem}>
            🎯 Metas Personalizadas: Defina e acompanhe sua meta de energia
          </Text>
          <Text style={styles.featureItem}>
            🔔 Notificações: Lembretes nos horários que você escolher
          </Text>
          <Text style={styles.featureItem}>
            🤖 Dicas com IA: Sugestões personalizadas por ChatGPT
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Como Usar?</Text>
          <Text style={styles.text}>
            1. Registre sua disposição nos 3 períodos do dia (mínimo 3 registros
            para manter a ofensiva)
          </Text>
          <Text style={styles.text}>
            2. Complete seus hábitos diários (hidratação, movimento, etc)
          </Text>
          <Text style={styles.text}>
            3. Acompanhe seus padrões e insights na home
          </Text>
          <Text style={styles.text}>
            4. Defina uma meta de energia e bata ela todos os dias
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
