import { useMemo, useState } from "react";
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

export default function OnboardingScreen() {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const handleContinue = async () => {
    if (name.trim().length < 2) return;

    setLoading(true);
    try {
      await StorageService.saveUserData({
        name: name.trim(),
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
        <Text style={styles.title}>Qual é seu nome?</Text>
        <Text style={styles.description}>
          O app enviará 3 lembretes diários (manhã, tarde e noite) para você
          registrar sua disposição.
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Digite seu nome"
          placeholderTextColor={colors.textSecondary}
          value={name}
          onChangeText={setName}
          autoFocus
          returnKeyType="done"
          onSubmitEditing={handleContinue}
        />
      </View>

      <View style={styles.footer}>
        <PrimaryButton
          title="Continuar"
          onPress={handleContinue}
          loading={loading}
          disabled={name.trim().length < 2}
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
