import { useState, useMemo, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Pressable,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { PrimaryButton } from "@/components/PrimaryButton";
import { useAuth } from "@/hooks/AuthContext";
import { useTheme } from "@/theme/ThemeProvider";
import { showDialog } from "@/components/Dialog";
import { cardElevation, heroGradient, type ThemeMode } from "@/theme/colors";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { ZoomIn } from "react-native-reanimated";
import { StorageService } from "@/services/storage";
import { AuthService } from "@/services/auth";
import { Sheet } from "@/components/Sheet";
import { SocialSignIn } from "@/components/SocialSignIn";
import { showToast } from "@/components/Toast";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetting, setResetting] = useState(false);

  const { t } = useTranslation();
  const { signIn, user } = useAuth();
  const router = useRouter();
  const { colors, mode } = useTheme();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);

  useEffect(() => {
    if (user) {
      checkOnboardingAndRedirect();
    }
  }, [user]);

  const checkOnboardingAndRedirect = async () => {
    try {
      const userData = await StorageService.getUserData();

      if (userData?.hasCompletedOnboarding) {
        router.replace("/(tabs)");
      } else {
        router.replace("/onboarding");
      }
    } catch (error) {
      router.replace("/onboarding");
    }
  };

  const handleReset = async () => {
    if (!resetEmail.trim()) {
      showDialog(t("common.error"), t("auth.errors.missing-email"));
      return;
    }
    setResetting(true);
    try {
      await AuthService.resetPassword(resetEmail.trim());
      setShowReset(false);
      showToast(t("auth.resetSent"));
    } catch (error: any) {
      showDialog(t("common.error"), error.message);
    } finally {
      setResetting(false);
    }
  };

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      showDialog(t("common.error"), t("auth.fillAllFields"));
      return;
    }

    setLoading(true);
    try {
      await signIn(email.trim(), password);
    } catch (error: any) {
      showDialog(t("auth.loginError"), error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Animated.View entering={ZoomIn.duration(350)}>
            <LinearGradient
              colors={heroGradient(mode)}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.logoBadge}
            >
              <Ionicons name="flash" size={40} color="#FFFFFF" />
            </LinearGradient>
          </Animated.View>
          <Text style={styles.title}>Dispo</Text>
          <Text style={styles.subtitle}>{t("auth.welcomeBack")}</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>{t("auth.email")}</Text>
            <TextInput
              style={styles.input}
              placeholder={t("auth.emailPlaceholder")}
              placeholderTextColor={colors.textSecondary}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>{t("auth.password")}</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="••••••••"
                placeholderTextColor={colors.textSecondary}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <Pressable
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
              >
                <Ionicons
                  name={showPassword ? "eye-off" : "eye"}
                  size={24}
                  color={colors.textSecondary}
                />
              </Pressable>
            </View>
          </View>

          <Pressable
            onPress={() => {
              setResetEmail(email);
              setShowReset(true);
            }}
            hitSlop={8}
            accessibilityRole="button"
            style={styles.forgot}
          >
            <Text style={styles.linkText}>{t("auth.forgotPassword")}</Text>
          </Pressable>

          <PrimaryButton
            title={t("auth.login")}
            onPress={handleLogin}
            loading={loading}
          />

          <SocialSignIn />

          <View style={styles.footer}>
            <Text style={styles.footerText}>{t("auth.noAccount")}</Text>
            <Pressable onPress={() => router.push("/register")}>
              <Text style={styles.linkText}>{t("auth.createAccount")}</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <Sheet
        visible={showReset}
        title={t("auth.resetTitle")}
        onClose={() => setShowReset(false)}
        footer={<PrimaryButton title={t("auth.resetSend")} onPress={handleReset} loading={resetting} />}
      >
        <Text style={styles.resetText}>{t("auth.resetText")}</Text>
        <TextInput
          style={[styles.input, { marginTop: 16 }]}
          placeholder={t("auth.emailPlaceholder")}
          placeholderTextColor={colors.textSecondary}
          value={resetEmail}
          onChangeText={setResetEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoFocus
        />
      </Sheet>
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      flexGrow: 1,
      justifyContent: "center",
      paddingHorizontal: 24,
      paddingVertical: 40,
    },
    logoBadge: {
      width: 84,
      height: 84,
      borderRadius: 26,
      alignItems: "center",
      justifyContent: "center",
      shadowColor: colors.hero[0],
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.3,
      shadowRadius: 18,
      elevation: 8,
    },
    header: {
      alignItems: "center",
      marginBottom: 48,
    },
    title: {
      fontSize: 32,
      fontWeight: "700",
      color: colors.text,
      marginTop: 16,
    },
    subtitle: {
      fontSize: 16,
      color: colors.textSecondary,
      marginTop: 8,
    },
    form: {
      gap: 24,
    },
    inputContainer: {
      gap: 8,
    },
    label: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.text,
    },
    input: {
      backgroundColor: colors.cardBackground,
      borderRadius: 14,
      ...cardElevation(mode),
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 16,
      color: colors.text,
    },
    passwordContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.cardBackground,
      borderRadius: 14,
      ...cardElevation(mode),
    },
    passwordInput: {
      flex: 1,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 16,
      color: colors.text,
    },
    eyeButton: {
      paddingHorizontal: 16,
    },
    footer: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 8,
      marginTop: 16,
    },
    footerText: {
      fontSize: 14,
      color: colors.textSecondary,
    },
    linkText: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.primary,
    },
    forgot: { alignSelf: "flex-end", marginTop: -8 },
    resetText: { fontSize: 15, lineHeight: 22, color: colors.textSecondary },
  });
