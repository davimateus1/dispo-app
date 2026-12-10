import { useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable, ActivityIndicator, Linking } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import type { PurchasesPackage } from "react-native-purchases";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, heroGradient, tint, type ThemeMode } from "@/theme/colors";
import { usePremium } from "@/hooks/PremiumContext";
import { PrimaryButton } from "@/components/PrimaryButton";
import { showToast } from "@/components/Toast";
import { showDialog } from "@/components/Dialog";

const BENEFITS = [
  { icon: "chatbubbles-outline", key: "chat" },
  { icon: "shield-checkmark-outline", key: "freeze" },
  { icon: "sparkles-outline", key: "coach" },
  { icon: "heart-outline", key: "support" },
] as const;

export default function PlusScreen() {
  const { t } = useTranslation();
  const { colors, mode } = useTheme();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isPremium, enabled, packages, purchase, restore } = usePremium();
  // Annual first: it's the better deal and the one most people should see selected.
  const sorted = [...packages].sort((a, b) => Number(b.packageType === "ANNUAL") - Number(a.packageType === "ANNUAL"));
  const [selected, setSelected] = useState<PurchasesPackage | undefined>(sorted[0]);
  const [busy, setBusy] = useState(false);

  const buy = async () => {
    const p = selected ?? sorted[0];
    if (!p) return;
    setBusy(true);
    try {
      if (await purchase(p)) {
        showToast(t("plus.welcome"));
        router.back();
      }
    } catch {
      showDialog(t("common.error"), t("plus.purchaseError"));
    } finally {
      setBusy(false);
    }
  };

  const onRestore = async () => {
    setBusy(true);
    try {
      showToast((await restore()) ? t("plus.restored") : t("plus.nothingToRestore"), "info");
    } catch {
      showDialog(t("common.error"), t("plus.purchaseError"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
      <Animated.View entering={FadeInDown.duration(300)}>
        <LinearGradient colors={heroGradient(mode)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <View style={styles.badge}>
            <Ionicons name="flash" size={28} color="#fff" />
          </View>
          <Text style={styles.title}>Dispo+</Text>
          <Text style={styles.subtitle}>{t(isPremium && enabled ? "plus.active" : "plus.subtitle")}</Text>
        </LinearGradient>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(60).duration(300)} style={styles.card}>
        {BENEFITS.map(({ icon, key }) => (
          <View key={key} style={styles.benefit}>
            <View style={[styles.benefitIcon, { backgroundColor: tint(colors.primary) }]}>
              <Ionicons name={icon} size={20} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.benefitTitle}>{t(`plus.b.${key}`)}</Text>
              <Text style={styles.benefitDesc}>{t(`plus.b.${key}Desc`)}</Text>
            </View>
          </View>
        ))}
      </Animated.View>

      {!(isPremium && enabled) && (
        <>
          <Animated.View entering={FadeInDown.delay(120).duration(300)} style={{ gap: 10 }}>
            {sorted.length === 0 ? (
              <Text style={styles.benefitDesc}>{t("plus.unavailable")}</Text>
            ) : (
              sorted.map((p) => {
                const on = (selected ?? sorted[0])?.identifier === p.identifier;
                const annual = p.packageType === "ANNUAL";
                return (
                  <Pressable
                    key={p.identifier}
                    onPress={() => setSelected(p)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: on }}
                    style={[styles.plan, on && { borderColor: colors.primary, backgroundColor: tint(colors.primary, 0.08) }]}
                  >
                    <Ionicons name={on ? "radio-button-on" : "radio-button-off"} size={22} color={on ? colors.primary : colors.muted} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.planTitle}>{t(annual ? "plus.annual" : "plus.monthly")}</Text>
                      {annual && <Text style={styles.planHint}>{t("plus.trial")}</Text>}
                    </View>
                    <Text style={styles.price}>
                      {p.product.priceString}
                      <Text style={styles.per}>{t(annual ? "plus.perYear" : "plus.perMonth")}</Text>
                    </Text>
                  </Pressable>
                );
              })
            )}
          </Animated.View>

          <PrimaryButton title={t("plus.cta")} onPress={buy} loading={busy} disabled={!sorted.length} />
          <Pressable onPress={onRestore} disabled={busy} accessibilityRole="button" style={styles.restore}>
            {busy ? <ActivityIndicator color={colors.primary} /> : <Text style={styles.restoreText}>{t("plus.restore")}</Text>}
          </Pressable>
          <Text style={styles.legal}>{t("plus.legal")}</Text>
          <Text style={[styles.legal, styles.link]} onPress={() => Linking.openURL("https://dispo-app-e25d2.web.app/privacy")}>
            {t("plus.terms")}
          </Text>
        </>
      )}
    </ScrollView>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 24, gap: 16 },
    hero: { borderRadius: 24, padding: 24, gap: 6, alignItems: "flex-start" },
    badge: {
      width: 56,
      height: 56,
      borderRadius: 18,
      backgroundColor: "rgba(255,255,255,0.16)",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 8,
    },
    title: { color: "#fff", fontSize: 32, fontWeight: "800" },
    subtitle: { color: "rgba(255,255,255,0.85)", fontSize: 16, lineHeight: 23 },
    card: { padding: 16, borderRadius: 18, backgroundColor: colors.cardBackground, gap: 16, ...cardElevation(mode) },
    benefit: { flexDirection: "row", alignItems: "center", gap: 12 },
    benefitIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
    benefitTitle: { fontSize: 15, fontWeight: "700", color: colors.text },
    benefitDesc: { fontSize: 13, color: colors.textSecondary, lineHeight: 18, marginTop: 1 },
    plan: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 16,
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.cardBackground,
    },
    planTitle: { fontSize: 16, fontWeight: "700", color: colors.text },
    planHint: { fontSize: 13, color: colors.success, fontWeight: "600", marginTop: 2 },
    price: { fontSize: 16, fontWeight: "800", color: colors.text },
    per: { fontSize: 13, fontWeight: "600", color: colors.textSecondary },
    restore: { alignItems: "center", minHeight: 40, justifyContent: "center" },
    restoreText: { fontSize: 15, fontWeight: "700", color: colors.primary },
    legal: { fontSize: 12, color: colors.textSecondary, textAlign: "center", lineHeight: 17 },
    link: { color: colors.primary, fontWeight: "600" },
  });
