import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useState, useEffect, useMemo } from "react";
import { StorageService } from "@/services/storage";
import { FirestoreService } from "@/services/firestore";
import { useTheme } from "@/theme/ThemeProvider";
import { useAuth } from "@/hooks/AuthContext";
import { Skeleton, SkeletonSection } from "@/components/Skeleton";
import { AuthService } from "@/services/auth";

export default function ProfileScreen() {
  const router = useRouter();
  const { colors, mode, toggleTheme } = useTheme();
  const { user, signOut } = useAuth();
  const [userName, setUserName] = useState("");
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const styles = useMemo(() => createStyles(colors), [colors]);

  useEffect(() => {
    loadUserData();
    setIsInitialLoad(false);
  }, [user]);

  useEffect(() => {
    if (user === null) {
      router.replace("/login");
    }
  }, [user, router]);

  const loadUserData = async () => {
    if (user?.displayName) {
      setUserName(user.displayName);
    } else {
      const userData = await StorageService.getUserData();
      if (userData) {
        setUserName(userData.name);
      }
    }
  };

  const handleLogout = () => {
    Alert.alert("Sair", "Tem certeza que deseja sair da sua conta?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Sair",
        style: "destructive",
        onPress: async () => {
          try {
            await signOut();
          } catch {
            Alert.alert("Erro", "Não foi possível sair da conta.");
          }
        },
      },
    ]);
  };

  const handleClearData = () => {
    Alert.alert(
      "Limpar Dados",
      "Tem certeza que deseja limpar todos os seus dados? Esta ação não pode ser desfeita.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Limpar",
          style: "destructive",
          onPress: async () => {
            await StorageService.clearAllData();
            router.replace("/login");
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Apagar Conta",
      "Tem certeza que deseja apagar sua conta permanentemente? Todos os seus dados serão deletados e esta ação não pode ser desfeita.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Apagar",
          style: "destructive",
          onPress: async () => {
            try {
              const currentUser = AuthService.getCurrentUser();
              if (!currentUser) {
                Alert.alert("Erro", "Usuário não autenticado.");
                return;
              }

              await FirestoreService.deleteAllFirestoreData();

              await AsyncStorage.removeItem("@dispo_energy_entries");
              await AsyncStorage.removeItem("@dispo_theme_mode");
              await AsyncStorage.removeItem("@dispo_user_data");
              await AsyncStorage.removeItem("@dispo_auth_user");

              await currentUser.delete();

              await signOut();

              router.replace("/login");
            } catch (error: any) {
              if (error.code === "auth/requires-recent-login") {
                Alert.alert(
                  "Reauthenticação Necessária",
                  "Por segurança, faça login novamente antes de apagar sua conta."
                );
              } else {
                Alert.alert("Erro", "Não foi possível apagar sua conta.");
              }
            }
          },
        },
      ]
    );
  };

  const themeLabel = mode === "dark" ? "Modo escuro" : "Modo claro";

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {isInitialLoad ? (
          <>
            <View style={styles.header}>
              <Skeleton
                width={80}
                height={80}
                borderRadius={40}
                marginVertical={16}
              />
              <SkeletonSection lines={1} marginVertical={16} />
            </View>
            <View style={styles.section}>
              <SkeletonSection lines={4} marginVertical={16} />
            </View>
            <View style={styles.section}>
              <SkeletonSection lines={3} marginVertical={16} />
            </View>
          </>
        ) : (
          <>
            <View style={styles.header}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {userName.charAt(0).toUpperCase()}
                </Text>
              </View>
              <Text style={styles.name}>{userName}</Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Configurações</Text>

              <TouchableOpacity
                style={styles.option}
                activeOpacity={0.7}
                onPress={() => router.push("/notifications-settings")}
              >
                <Ionicons
                  name="notifications-outline"
                  size={24}
                  color={colors.primary}
                />
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>Notificações</Text>
                  <Text style={styles.optionSubtitle}>
                    Gerenciar lembretes diários
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={24}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.option}
                activeOpacity={0.7}
                onPress={toggleTheme}
              >
                <Ionicons
                  name={mode === "dark" ? "moon" : "sunny-outline"}
                  size={24}
                  color={colors.primary}
                />
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>Tema</Text>
                  <Text style={styles.optionSubtitle}>{themeLabel}</Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={24}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Sobre</Text>

              <TouchableOpacity
                style={styles.option}
                activeOpacity={0.7}
                onPress={() => router.push("/about")}
              >
                <Ionicons
                  name="information-circle-outline"
                  size={24}
                  color={colors.primary}
                />
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>Sobre o Dispo</Text>
                  <Text style={styles.optionSubtitle}>Versão 1.0.0</Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={24}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.option}
                activeOpacity={0.7}
                onPress={() => router.push("/help")}
              >
                <Ionicons
                  name="help-circle-outline"
                  size={24}
                  color={colors.primary}
                />
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>Ajuda</Text>
                  <Text style={styles.optionSubtitle}>Dúvidas e suporte</Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={24}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Conta</Text>

              <TouchableOpacity
                style={styles.option}
                activeOpacity={0.7}
                onPress={handleClearData}
              >
                <Ionicons
                  name="trash-outline"
                  size={24}
                  color={colors.warning}
                />
                <View style={styles.optionText}>
                  <Text style={[styles.optionTitle, { color: colors.warning }]}>
                    Limpar Dados
                  </Text>
                  <Text style={styles.optionSubtitle}>
                    Zerar registros e configurações
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={24}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.option}
                activeOpacity={0.7}
                onPress={handleDeleteAccount}
              >
                <Ionicons
                  name="close-circle-outline"
                  size={24}
                  color={colors.error}
                />
                <View style={styles.optionText}>
                  <Text style={[styles.optionTitle, { color: colors.error }]}>
                    Apagar Conta
                  </Text>
                  <Text style={styles.optionSubtitle}>
                    Deletar permanentemente
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={24}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.option}
                activeOpacity={0.7}
                onPress={handleLogout}
              >
                <Ionicons
                  name="log-out-outline"
                  size={24}
                  color={colors.error}
                />
                <View style={styles.optionText}>
                  <Text style={[styles.optionTitle, { color: colors.error }]}>
                    Sair da conta
                  </Text>
                  <Text style={styles.optionSubtitle}>
                    {user?.email || "Desconectar"}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={24}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>
          </>
        )}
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
    },
    contentContainer: {
      paddingBottom: 32,
    },
    header: {
      alignItems: "center",
      paddingVertical: 32,
    },
    avatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 16,
    },
    avatarText: {
      fontSize: 32,
      fontWeight: "700",
      color: colors.onPrimary,
    },
    name: {
      fontSize: 24,
      fontWeight: "700",
      color: colors.text,
    },
    section: {
      paddingHorizontal: 24,
      marginBottom: 32,
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.textSecondary,
      marginBottom: 12,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    option: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.cardBackground,
      padding: 16,
      borderRadius: 12,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    optionText: {
      flex: 1,
      marginLeft: 12,
    },
    optionTitle: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.text,
      marginBottom: 2,
    },
    optionSubtitle: {
      fontSize: 14,
      color: colors.textSecondary,
    },
  });
