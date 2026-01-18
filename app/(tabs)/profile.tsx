import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Pressable,
  Modal,
} from "react-native";
import { SvgXml } from "react-native-svg";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useState, useEffect, useMemo } from "react";
import { StorageService } from "@/services/storage";
import { FirestoreService } from "@/services/firestore";
import { useTheme } from "@/theme/ThemeProvider";
import { useAuth } from "@/hooks/AuthContext";
import { useLanguage } from "@/hooks/LanguageContext";
import { useTranslation } from "react-i18next";
import { Skeleton, SkeletonSection } from "@/components/Skeleton";
import { AuthService } from "@/services/auth";
import { AvatarSelector } from "@/components/AvatarSelector";
import { AVATARS } from "@/utils/avatars";

export default function ProfileScreen() {
  const router = useRouter();
  const { colors, mode, toggleTheme } = useTheme();
  const { user, signOut } = useAuth();
  const { t } = useTranslation();
  const { currentLanguage, changeLanguage, availableLanguages } = useLanguage();
  const [userName, setUserName] = useState("");
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [selectedAvatarId, setSelectedAvatarId] = useState("avatar_1");
  const [showAvatarSelector, setShowAvatarSelector] = useState(false);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const styles = useMemo(() => createStyles(colors), [colors]);

  const selectedAvatar = useMemo(
    () => AVATARS.find((a) => a.id === selectedAvatarId) || AVATARS[0],
    [selectedAvatarId]
  );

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

    try {
      const currentUser = AuthService.getCurrentUser();
      if (currentUser) {
        const avatarId = await FirestoreService.getUserAvatarId(
          currentUser.uid
        );
        if (avatarId) {
          setSelectedAvatarId(avatarId);
        }
      }
    } catch (error) {
      console.log("Erro ao carregar avatar:", error);
    }
  };

  const handleAvatarSelect = async (avatarId: string) => {
    setSelectedAvatarId(avatarId);

    try {
      const currentUser = AuthService.getCurrentUser();
      if (currentUser) {
        await FirestoreService.saveUserAvatarId(currentUser.uid, avatarId);
      }
    } catch (error) {
      console.warn("Erro ao salvar avatar:", error);
    }
  };

  const handleLogout = () => {
    Alert.alert(t("profile.logout"), t("profile.logoutConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("profile.logout"),
        style: "destructive",
        onPress: async () => {
          try {
            await signOut();
          } catch {
            Alert.alert(t("common.error"), t("profile.logoutError"));
          }
        },
      },
    ]);
  };

  const handleClearData = () => {
    Alert.alert(t("profile.clearData"), t("profile.clearDataConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("profile.clear"),
        style: "destructive",
        onPress: async () => {
          await StorageService.clearAllData();
          router.replace("/login");
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(t("profile.deleteAccount"), t("profile.deleteAccountConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("profile.delete"),
        style: "destructive",
        onPress: async () => {
          try {
            const currentUser = AuthService.getCurrentUser();
            if (!currentUser) {
              Alert.alert(t("common.error"), t("profile.userNotAuthenticated"));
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
                t("profile.reauthRequired"),
                t("profile.reauthRequiredMessage")
              );
            } else {
              Alert.alert(t("common.error"), t("profile.deleteAccountError"));
            }
          }
        },
      },
    ]);
  };

  const themeLabel =
    mode === "dark" ? t("profile.themeDark") : t("profile.themeLight");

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
              <View style={styles.avatarWrapper}>
                <View style={styles.avatar}>
                  <SvgXml xml={selectedAvatar.svg} width="100%" height="100%" />
                </View>
                <Pressable
                  style={styles.changeAvatarButton}
                  onPress={() => setShowAvatarSelector(true)}
                >
                  <Ionicons name="add" size={20} color="white" />
                </Pressable>
              </View>
              <Text style={styles.name}>{userName}</Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t("profile.settings")}</Text>

              <TouchableOpacity
                style={styles.option}
                activeOpacity={0.7}
                onPress={() => router.push("/achievements")}
              >
                <Ionicons
                  name="trophy-outline"
                  size={24}
                  color={colors.primary}
                />
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>
                    {t("profile.achievements")}
                  </Text>
                  <Text style={styles.optionSubtitle}>
                    {t("profile.achievementsSubtitle")}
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
                onPress={() => router.push("/notifications-settings")}
              >
                <Ionicons
                  name="notifications-outline"
                  size={24}
                  color={colors.primary}
                />
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>
                    {t("profile.notifications")}
                  </Text>
                  <Text style={styles.optionSubtitle}>
                    {t("profile.notificationsSubtitle")}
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
                  <Text style={styles.optionTitle}>{t("profile.theme")}</Text>
                  <Text style={styles.optionSubtitle}>{themeLabel}</Text>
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
                onPress={() => setShowLanguageSelector(true)}
              >
                <Ionicons
                  name="language-outline"
                  size={24}
                  color={colors.primary}
                />
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>
                    {t("profile.language")}
                  </Text>
                  <Text style={styles.optionSubtitle}>
                    {
                      availableLanguages.find((l) => l.code === currentLanguage)
                        ?.nativeName
                    }
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={24}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {t("profile.aboutSection")}
              </Text>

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
                  <Text style={styles.optionTitle}>{t("profile.about")}</Text>
                  <Text style={styles.optionSubtitle}>
                    {t("profile.aboutSubtitle")}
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
                onPress={() => router.push("/help")}
              >
                <Ionicons
                  name="help-circle-outline"
                  size={24}
                  color={colors.primary}
                />
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>{t("profile.help")}</Text>
                  <Text style={styles.optionSubtitle}>
                    {t("profile.helpSubtitle")}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={24}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t("profile.account")}</Text>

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
                    {t("profile.clearData")}
                  </Text>
                  <Text style={styles.optionSubtitle}>
                    {t("profile.clearDataSubtitle")}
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
                    {t("profile.deleteAccount")}
                  </Text>
                  <Text style={styles.optionSubtitle}>
                    {t("profile.deleteAccountSubtitle")}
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
                    {t("profile.logoutButton")}
                  </Text>
                  <Text style={styles.optionSubtitle}>
                    {user?.email || t("profile.disconnect")}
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

      <AvatarSelector
        visible={showAvatarSelector}
        selectedAvatarId={selectedAvatarId}
        onSelectAvatar={handleAvatarSelect}
        onClose={() => setShowAvatarSelector(false)}
      />

      <Modal
        visible={showLanguageSelector}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLanguageSelector(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowLanguageSelector(false)}
        >
          <View style={styles.languageModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {t("profile.languageSelector")}
              </Text>
              <Pressable onPress={() => setShowLanguageSelector(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </Pressable>
            </View>

            {availableLanguages.map((lang) => (
              <TouchableOpacity
                key={lang.code}
                style={[
                  styles.languageOption,
                  currentLanguage === lang.code && styles.languageOptionActive,
                ]}
                onPress={() => {
                  changeLanguage(lang.code);
                  setShowLanguageSelector(false);
                }}
              >
                <View style={styles.languageInfo}>
                  <Text style={styles.languageName}>{lang.nativeName}</Text>
                  <Text style={styles.languageCode}>{lang.name}</Text>
                </View>
                {currentLanguage === lang.code && (
                  <Ionicons name="checkmark" size={24} color={colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>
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
    avatarWrapper: {
      position: "relative",
      width: 80,
      height: 80,
      marginBottom: 16,
    },
    avatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: colors.cardBackground,
      borderWidth: 2,
      borderColor: colors.border,
      overflow: "hidden",
    },
    changeAvatarButton: {
      position: "absolute",
      bottom: 0,
      right: 0,
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
      borderColor: colors.background,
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
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      justifyContent: "flex-end",
    },
    languageModal: {
      backgroundColor: colors.cardBackground,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: 20,
      paddingBottom: 40,
    },
    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 20,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: "700",
      color: colors.text,
    },
    languageOption: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: 16,
      paddingHorizontal: 12,
      borderRadius: 12,
      marginBottom: 8,
    },
    languageOptionActive: {
      backgroundColor: colors.surface,
    },
    languageInfo: {
      flex: 1,
    },
    languageName: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.text,
      marginBottom: 4,
    },
    languageCode: {
      fontSize: 14,
      color: colors.textSecondary,
    },
  });
