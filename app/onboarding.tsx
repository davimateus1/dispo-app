import { useMemo, useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { StorageService } from "@/services/storage";
import { PrimaryButton } from "@/components/PrimaryButton";
import { useTheme } from "@/theme/ThemeProvider";
import { useAuth } from "@/hooks/AuthContext";

export default function OnboardingScreen() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { colors } = useTheme();
  const { user } = useAuth();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const userName = user?.displayName || "Usuário";

  const handleContinue = async () => {
    setLoading(true);
    try {
      await StorageService.saveUserData({
        name: userName,
        hasCompletedOnboarding: true,
      });
      router.replace("/(tabs)");
    } catch (error) {
      Alert.alert(
        "Erro",
        "Não foi possível salvar seus dados. Tente novamente."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <View style={styles.content}>
        <Text style={styles.title}>Bem-vindo, {userName}! 👋</Text>
        <Text style={styles.description}>
          O app enviará 3 lembretes diários (manhã, tarde e noite) para você
          registrar sua disposição.
        </Text>
        <Text style={styles.description}>
          Acompanhe seus níveis de energia ao longo do tempo e identifique
          padrões para melhorar seu bem-estar.
        </Text>
      </View>

      <View style={styles.footer}>
        <PrimaryButton
          title="Começar"
          onPress={handleContinue}
          loading={loading}
        />
      </View>
    </KeyboardAvoidingView>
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
      paddingHorizontal: 24,
      paddingTop: 80,
    },
    title: {
      fontSize: 28,
      fontWeight: "700",
      color: colors.text,
      marginBottom: 12,
    },
    description: {
      fontSize: 16,
      color: colors.textSecondary,
      lineHeight: 24,
      marginBottom: 40,
    },
    input: {
      backgroundColor: colors.cardBackground,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 16,
      fontSize: 16,
      color: colors.text,
    },
    footer: {
      paddingHorizontal: 24,
      paddingBottom: 40,
    },
  });
