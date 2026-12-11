import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Pressable,
  TextInput,
  Switch,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import Constants from "expo-constants";
import { Ionicons } from "@expo/vector-icons";
import { useState, useEffect, useMemo } from "react";
import { StorageService } from "@/services/storage";
import { FirestoreService, entriesKey, pendingKey } from "@/services/firestore";
import { useTheme } from "@/theme/ThemeProvider";
import { showDialog } from "@/components/Dialog";
import { cardElevation, heroGradient, tint, type ThemeMode } from "@/theme/colors";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "@/hooks/AuthContext";
import { useLanguage } from "@/hooks/LanguageContext";
import { useTranslation } from "react-i18next";
import Animated, { FadeInDown } from "react-native-reanimated";
import { ProfileSkeleton } from "@/components/Skeleton";
import { AuthService } from "@/services/auth";
import { AvatarSelector } from "@/components/AvatarSelector";
import { AvatarArt } from "@/components/AvatarArt";
import { Sheet } from "@/components/Sheet";
import { PrimaryButton } from "@/components/PrimaryButton";
import { FocusPicker } from "@/components/FocusPicker";
import { usePremium } from "@/hooks/PremiumContext";
import type { Focus } from "@/types";
import { exportUserData } from "@/services/exportData";
import { isTelemetryOn, setTelemetryOn } from "@/services/telemetry";
import { useTour } from "@/components/tour/Tour";
import { showToast } from "@/components/Toast";
import { useEnergyDataContext } from "@/hooks/EnergyDataContext";

export default function ProfileScreen() {
  const router = useRouter();
  const { colors, mode, toggleTheme } = useTheme();
  const { refresh: refreshEntries } = useEnergyDataContext();
  const { user, signOut } = useAuth();
  const { t } = useTranslation();
  const { currentLanguage, changeLanguage, availableLanguages } = useLanguage();
  const [userName, setUserName] = useState("");
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [selectedAvatarId, setSelectedAvatarId] = useState("avatar_1");
  const [showAvatarSelector, setShowAvatarSelector] = useState(false);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [usageData, setUsageData] = useState(true);
  useEffect(() => {
    isTelemetryOn().then(setUsageData);
  }, []);
  const toggleUsageData = (on: boolean) => {
    setUsageData(on);
    setTelemetryOn(on);
  };
  // Account deletion: identity is confirmed first, nothing is deleted before that.
  const [reauthOpen, setReauthOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [reauthError, setReauthError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [focus, setFocus] = useState<Focus>();
  const [showFocus, setShowFocus] = useState(false);
  const premium = usePremium();

  useEffect(() => {
    StorageService.getUserSettings().then((s) => setFocus(s.focus));
  }, [user?.uid]);

  const saveFocus = async (f: Focus) => {
    setFocus(f);
    setShowFocus(false);
    try {
      await StorageService.saveUserSettings({ focus: f });
      showToast(t("focus.saved"));
    } catch {
      showToast(t("common.saveError"), "error");
    }
  };
  const tour = useTour();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);


  useEffect(() => {
    loadUserData().finally(() => setIsInitialLoad(false));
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
      showToast(t("toast.avatarSaved"));
    } catch (error) {
      console.warn("Erro ao salvar avatar:", error);
      showToast(t("common.saveError"), "error");
    }
  };

  const handleLogout = () => {
    showDialog(t("profile.logout"), t("profile.logoutConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("profile.logout"),
        style: "destructive",
        onPress: async () => {
          try {
            await signOut();
          } catch {
            showDialog(t("common.error"), t("profile.logoutError"));
          }
        },
      },
    ]);
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportUserData();
    } catch (error) {
      console.warn("Export failed:", error);
      showToast(t("profile.exportError"), "error");
    } finally {
      setExporting(false);
    }
  };

  const handleClearData = () => {
    showDialog(t("profile.clearData"), t("profile.clearDataConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("profile.clear"),
        style: "destructive",
        onPress: async () => {
          try {
            await StorageService.clearAllData();
            await refreshEntries();
            showToast(t("toast.dataCleared"));
          } catch {
            showToast(t("common.saveError"), "error");
          }
        },
      },
    ]);
  };

  // Runs only after the identity was confirmed: deleting data first and then failing
  // the account deletion used to leave users with an account and no data.
  const performDelete = async () => {
    const currentUser = AuthService.getCurrentUser();
    if (!currentUser) return;
    setDeleting(true);
    try {
      await FirestoreService.deleteAllFirestoreData();
      await AsyncStorage.multiRemove([
        entriesKey(),
        pendingKey(),
        "@dispo_theme_mode",
        "@dispo_user_data",
        "@dispo_auth_user",
      ]);
      await currentUser.delete();
      await signOut();
      setReauthOpen(false);
      showToast(t("profile.accountDeleted"));
      router.replace("/login");
    } catch {
      showDialog(t("common.error"), t("profile.deleteAccountError"));
    } finally {
      setDeleting(false);
    }
  };

  const confirmIdentity = async (pwd?: string) => {
    setReauthError("");
    try {
      if (await AuthService.reauthenticate(pwd)) await performDelete();
    } catch (e: any) {
      setReauthError(e?.message ?? t("profile.deleteAccountError"));
    }
  };

  const handleDeleteAccount = () => {
    showDialog(t("profile.deleteAccount"), t("profile.deleteAccountConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("profile.delete"),
        style: "destructive",
        onPress: () => {
          if (AuthService.signInMethod() === "password") {
            setPassword("");
            setReauthError("");
            setReauthOpen(true);
          } else {
            confirmIdentity().catch(() => {});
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
          <ProfileSkeleton />
        ) : (
          <>
            <Animated.View entering={FadeInDown.duration(300)} style={styles.headerWrap}>
            <LinearGradient
              colors={heroGradient(mode)}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.header}
            >
              <View style={styles.avatarWrapper}>
                <View style={styles.avatar}>
                  <AvatarArt id={selectedAvatarId} size={74} />
                </View>
                <Pressable
                  style={styles.changeAvatarButton}
                  onPress={() => setShowAvatarSelector(true)}
                >
                  <Ionicons name="add" size={20} color="white" />
                </Pressable>
              </View>
              <Text style={styles.name}>{userName}</Text>
              {user?.email ? <Text style={styles.email}>{user.email}</Text> : null}
            </LinearGradient>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(60).duration(300)} style={styles.section}>
              <Text style={styles.sectionTitle}>{t("profile.settings")}</Text>

              <View style={styles.group}>
              {premium.setPreview && (
                <TouchableOpacity
                  style={styles.option}
                  activeOpacity={0.7}
                  onPress={() => {
                    const next = { off: "free", free: "plus", plus: "off" } as const;
                    const mode = next[premium.preview ?? "off"];
                    premium.setPreview?.(mode);
                    showToast(t(`plus.preview.${mode}`), "info");
                  }}
                >
                  <View style={[styles.optionIcon, { backgroundColor: tint(colors.afternoon) }]}>
                    <Ionicons name="flask-outline" size={20} color={colors.afternoon} />
                  </View>
                  <View style={styles.optionText}>
                    <Text style={styles.optionTitle}>{t("plus.preview.title")}</Text>
                    <Text style={styles.optionSubtitle}>{t(`plus.preview.${premium.preview ?? "off"}`)}</Text>
                  </View>
                  <Ionicons name="swap-horizontal" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              )}
              {premium.enabled && (
                <TouchableOpacity style={styles.option} activeOpacity={0.7} onPress={() => router.push("/plus")}>
                  <View style={[styles.optionIcon, { backgroundColor: tint(colors.primary) }]}>
                    <Ionicons name="flash" size={20} color={colors.primary} />
                  </View>
                  <View style={styles.optionText}>
                    <Text style={styles.optionTitle}>{t("plus.profile")}</Text>
                    <Text style={styles.optionSubtitle}>
                      {premium.isPremium ? t("plus.profileActive") : t("plus.profileFree")}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={styles.option}
                activeOpacity={0.7}
                onPress={() => router.push("/achievements")}
              >
                <View style={[styles.optionIcon, { backgroundColor: tint(colors.morning) }]}>
                  <Ionicons
                  name="trophy-outline"
                  size={20}
                  color={colors.morning}
                />
                </View>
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
                  size={20}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.option}
                activeOpacity={0.7}
                onPress={() => router.push("/notifications-settings")}
              >
                <View style={[styles.optionIcon, { backgroundColor: tint(colors.afternoon) }]}>
                  <Ionicons
                  name="notifications-outline"
                  size={20}
                  color={colors.afternoon}
                />
                </View>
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
                  size={20}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.option}
                activeOpacity={0.7}
                onPress={() => setShowFocus(true)}
              >
                <View style={[styles.optionIcon, { backgroundColor: tint(colors.success) }]}>
                  <Ionicons name="compass-outline" size={20} color={colors.success} />
                </View>
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>{t("focus.profile")}</Text>
                  <Text style={styles.optionSubtitle}>{focus ? t(`focus.${focus}`) : t("focus.none")}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.option}
                activeOpacity={0.7}
                onPress={toggleTheme}
              >
                <View style={[styles.optionIcon, { backgroundColor: tint(colors.night) }]}>
                  <Ionicons
                  name={mode === "dark" ? "moon" : "sunny-outline"}
                  size={20}
                  color={colors.night}
                />
                </View>
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>{t("profile.theme")}</Text>
                  <Text style={styles.optionSubtitle}>{themeLabel}</Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.option}
                activeOpacity={0.7}
                onPress={() => setShowLanguageSelector(true)}
              >
                <View style={[styles.optionIcon, { backgroundColor: tint(colors.primary) }]}>
                  <Ionicons
                  name="language-outline"
                  size={20}
                  color={colors.primary}
                />
                </View>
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
                  size={20}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
              </View>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(90).duration(300)} style={styles.section}>
              <Text style={styles.sectionTitle}>
                {t("profile.aboutSection")}
              </Text>

              <View style={styles.group}>
              <TouchableOpacity
                style={styles.option}
                activeOpacity={0.7}
                onPress={() => router.push("/about")}
              >
                <View style={[styles.optionIcon, { backgroundColor: tint(colors.primary) }]}>
                  <Ionicons
                  name="information-circle-outline"
                  size={20}
                  color={colors.primary}
                />
                </View>
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>{t("profile.about")}</Text>
                  <Text style={styles.optionSubtitle}>
                    {t("profile.aboutSubtitle", { version: Constants.expoConfig?.version })}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.option}
                activeOpacity={0.7}
                onPress={() => {
                  router.navigate("/(tabs)");
                  setTimeout(() => tour.start(), 700);
                }}
              >
                <View style={[styles.optionIcon, { backgroundColor: tint(colors.morning) }]}>
                  <Ionicons name="compass-outline" size={20} color={colors.morning} />
                </View>
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>{t("tour.replay")}</Text>
                  <Text style={styles.optionSubtitle}>{t("tour.replaySubtitle")}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.option}
                activeOpacity={0.7}
                onPress={() => router.push("/help")}
              >
                <View style={[styles.optionIcon, { backgroundColor: tint(colors.accent) }]}>
                  <Ionicons
                  name="help-circle-outline"
                  size={20}
                  color={colors.accent}
                />
                </View>
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>{t("profile.help")}</Text>
                  <Text style={styles.optionSubtitle}>
                    {t("profile.helpSubtitle")}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
              </View>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(120).duration(300)} style={styles.section}>
              <Text style={styles.sectionTitle}>{t("profile.account")}</Text>

              <View style={styles.group}>
              <Pressable
                style={styles.option}
                onPress={() => toggleUsageData(!usageData)}
                accessibilityRole="switch"
                accessibilityState={{ checked: usageData }}
              >
                <View style={[styles.optionIcon, { backgroundColor: tint(colors.primary) }]}>
                  <Ionicons name="analytics-outline" size={20} color={colors.primary} />
                </View>
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>{t("profile.usageData")}</Text>
                  <Text style={styles.optionSubtitle}>{t("profile.usageDataSubtitle")}</Text>
                </View>
                <Switch
                  value={usageData}
                  onValueChange={toggleUsageData}
                  trackColor={{ true: colors.primary, false: colors.border }}
                  thumbColor="#FFFFFF"
                />
              </Pressable>

              <TouchableOpacity
                style={styles.option}
                activeOpacity={0.7}
                onPress={handleExport}
                disabled={exporting}
              >
                <View style={[styles.optionIcon, { backgroundColor: tint(colors.primary) }]}>
                  {exporting ? (
                    <ActivityIndicator size="small" color={colors.primary} />
                  ) : (
                    <Ionicons name="download-outline" size={20} color={colors.primary} />
                  )}
                </View>
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>{t("profile.exportData")}</Text>
                  <Text style={styles.optionSubtitle}>{t("profile.exportDataSubtitle")}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.option}
                activeOpacity={0.7}
                onPress={handleClearData}
              >
                <View style={[styles.optionIcon, { backgroundColor: tint(colors.warning) }]}>
                  <Ionicons
                  name="trash-outline"
                  size={20}
                  color={colors.warning}
                />
                </View>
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
                  size={20}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.option}
                activeOpacity={0.7}
                onPress={handleDeleteAccount}
              >
                <View style={[styles.optionIcon, { backgroundColor: tint(colors.error) }]}>
                  <Ionicons
                  name="close-circle-outline"
                  size={20}
                  color={colors.error}
                />
                </View>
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
                  size={20}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.option}
                activeOpacity={0.7}
                onPress={handleLogout}
              >
                <View style={[styles.optionIcon, { backgroundColor: tint(colors.error) }]}>
                  <Ionicons
                  name="log-out-outline"
                  size={20}
                  color={colors.error}
                />
                </View>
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
                  size={20}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
              </View>
            </Animated.View>
          </>
        )}
      </ScrollView>

      <AvatarSelector
        visible={showAvatarSelector}
        selectedAvatarId={selectedAvatarId}
        onSelectAvatar={handleAvatarSelect}
        onClose={() => setShowAvatarSelector(false)}
      />

      <Sheet
        visible={reauthOpen}
        title={t("profile.reauthTitle")}
        onClose={() => !deleting && setReauthOpen(false)}
        footer={
          <PrimaryButton
            title={t("profile.reauthConfirm")}
            onPress={() => confirmIdentity(password)}
            loading={deleting}
            disabled={!password}
          />
        }
      >
        <Text style={[styles.optionSubtitle, { marginBottom: 14 }]}>{t("profile.reauthHint")}</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder={t("auth.password")}
          placeholderTextColor={colors.textSecondary}
          secureTextEntry
          autoFocus
          style={styles.reauthInput}
          onSubmitEditing={() => password && confirmIdentity(password)}
        />
        {!!reauthError && <Text style={styles.reauthError}>{reauthError}</Text>}
      </Sheet>

      <Sheet visible={showFocus} title={t("focus.title")} onClose={() => setShowFocus(false)}>
        <Text style={[styles.optionSubtitle, { marginBottom: 14 }]}>{t("focus.hintShort")}</Text>
        <FocusPicker value={focus} onChange={saveFocus} />
      </Sheet>

      <Sheet
        visible={showLanguageSelector}
        title={t("profile.languageSelector")}
        onClose={() => setShowLanguageSelector(false)}
      >
        <View style={styles.langList}>
          {availableLanguages.map((lang) => {
            const active = currentLanguage === lang.code;
            return (
              <Pressable
                key={lang.code}
                onPress={() => {
                  changeLanguage(lang.code);
                  setShowLanguageSelector(false);
                  showToast(t("toast.languageChanged", { lng: lang.code }));
                }}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [
                  styles.langRow,
                  active && { backgroundColor: tint(colors.primary, 0.12), borderColor: colors.primary },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <View style={[styles.langCode, { backgroundColor: active ? colors.primary : colors.surface }]}>
                  <Text style={[styles.langCodeText, { color: active ? colors.onPrimary : colors.textSecondary }]}>
                    {lang.code.toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.languageName}>{lang.nativeName}</Text>
                  <Text style={styles.languageCode}>{lang.name}</Text>
                </View>
                {active && <Ionicons name="checkmark-circle" size={24} color={colors.primary} />}
              </Pressable>
            );
          })}
        </View>
      </Sheet>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    reauthInput: {
      minHeight: 52,
      borderRadius: 14,
      paddingHorizontal: 16,
      fontSize: 16,
      color: colors.text,
      backgroundColor: colors.surface,
    },
    reauthError: { color: colors.error, fontSize: 13, fontWeight: "600", marginTop: 8 },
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
    headerWrap: { paddingHorizontal: 24, paddingTop: 16, marginBottom: 28 },
    header: {
      alignItems: "center",
      paddingVertical: 28,
      borderRadius: 24,
      shadowColor: colors.hero[0],
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.25,
      shadowRadius: 20,
      elevation: 8,
    },
    email: { fontSize: 14, color: "rgba(255,255,255,0.8)", marginTop: 4 },
    group: {
      backgroundColor: colors.cardBackground,
      borderRadius: 16,
      overflow: "hidden",
      ...cardElevation(mode),
    },
    optionIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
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
      borderWidth: 3,
      borderColor: "rgba(255,255,255,0.45)",
      alignItems: "center",
      justifyContent: "center",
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
      borderColor: "#FFFFFF",
    },
    avatarText: {
      fontSize: 32,
      fontWeight: "700",
      color: colors.onPrimary,
    },
    name: {
      fontSize: 24,
      fontWeight: "700",
      color: "#FFFFFF",
    },
    section: {
      paddingHorizontal: 24,
      marginBottom: 28,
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
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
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
    langList: { gap: 10, paddingBottom: 8 },
    langRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      padding: 14,
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: "transparent",
      backgroundColor: colors.background,
    },
    langCode: {
      width: 44,
      height: 44,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
    },
    langCodeText: { fontSize: 14, fontWeight: "800" },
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
