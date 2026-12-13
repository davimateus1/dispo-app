import { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable, ActivityIndicator, Linking, Platform } from "react-native";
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
import { useEnergyDataContext } from "@/hooks/EnergyDataContext";
import { PrimaryButton } from "@/components/PrimaryButton";
import { showToast } from "@/components/Toast";
import { showDialog } from "@/components/Dialog";
import { track } from "@/services/telemetry";

// Free vs Dispo+, row by row. A string is shown as-is; true/false become ✓ / —.
const COMPARE: { icon: keyof typeof Ionicons.glyphMap; key: string; free: string | boolean; plus: string | boolean }[] = [
  { icon: "sparkles-outline", key: "coach", free: "plus.c.weekly", plus: "plus.c.daily" },
  { icon: "chatbubbles-outline", key: "chat", free: "plus.c.three", plus: "plus.c.unlimited" },
  { icon: "notifications-outline", key: "plan", free: false, plus: true },
  { icon: "shield-checkmark-outline", key: "freeze", free: false, plus: "plus.c.weekOne" },
  { icon: "leaf-outline", key: "habits", free: "1", plus: "6" },
  { icon: "time-outline", key: "history", free: "plus.c.days30", plus: "plus.c.all" },
  { icon: "flame-outline", key: "basics", free: true, plus: true },
];

const UNIT_DAYS: Record<string, number> = { DAY: 1, WEEK: 7, MONTH: 30, YEAR: 365 };

/** Free-trial length configured in the store for this plan (0 = no trial). Never hardcoded. */
function trialDays(p: PurchasesPackage): number {
  const free = p.product.defaultOption?.freePhase; // Google Play
  if (free) return free.billingPeriod.value * (UNIT_DAYS[free.billingPeriod.unit] ?? 0);
  const intro = p.product.introPrice; // App Store
  if (intro && intro.price === 0) return intro.periodNumberOfUnits * (UNIT_DAYS[intro.periodUnit] ?? 0);
  return 0;
}

export default function PlusScreen() {
  const { t } = useTranslation();
  const { colors, mode } = useTheme();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isPremium, enabled, packages, purchase, restore } = usePremium();
  const { entries } = useEnergyDataContext();
  useEffect(() => track("paywall_view", { subscribed: isPremium }), []);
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

      {entries.length >= 7 && !(isPremium && enabled) && (
        <Animated.View entering={FadeInDown.delay(40).duration(300)} style={styles.personal}>
          <Ionicons name="sparkles" size={18} color={colors.primary} />
          <Text style={styles.personalText}>{t("plus.personal", { count: entries.length })}</Text>
        </Animated.View>
      )}

      <Animated.View entering={FadeInDown.delay(60).duration(300)} style={styles.card}>
        <View style={styles.row}>
          <View style={{ flex: 1 }} />
          <Text style={[styles.colHead, styles.col]}>{t("plus.free")}</Text>
          <View style={[styles.col, styles.plusHead]}>
            <Text style={[styles.colHead, { color: "#fff" }]}>Dispo+</Text>
          </View>
        </View>
        {COMPARE.map(({ icon, key, free, plus }) => (
          <View key={key} style={[styles.row, styles.rowDivider]}>
            <View style={styles.feature}>
              <Ionicons name={icon} size={18} color={colors.primary} />
              <Text style={styles.featureText}>{t(`plus.f.${key}`)}</Text>
            </View>
            {[free, plus].map((v, i) => (
              <View key={i} style={styles.col}>
                {typeof v === "boolean" ? (
                  <Ionicons
                    name={v ? "checkmark-circle" : "remove"}
                    size={20}
                    color={v ? (i ? colors.primary : colors.success) : colors.muted}
                  />
                ) : (
                  <Text style={[styles.cell, i === 1 && styles.cellPlus]}>{v.startsWith("plus.") ? t(v) : v}</Text>
                )}
              </View>
            ))}
          </View>
        ))}
      </Animated.View>

      {isPremium && enabled && (
        // Subscribers manage/cancel in the store; Google expects an easy way there.
        <Pressable
          onPress={() =>
            Linking.openURL(
              Platform.OS === "ios"
                ? "https://apps.apple.com/account/subscriptions"
                : "https://play.google.com/store/account/subscriptions?package=com.disposoapp.official"
            )
          }
          accessibilityRole="button"
          style={styles.restore}
        >
          <Text style={styles.restoreText}>{t("plus.manage")}</Text>
        </Pressable>
      )}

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
                      {trialDays(p) > 0 && (
                        <Text style={styles.planHint}>{t("plus.trialDays", { count: trialDays(p) })}</Text>
                      )}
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
    personal: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      padding: 14,
      borderRadius: 16,
      backgroundColor: tint(colors.primary, 0.08),
    },
    personalText: { flex: 1, fontSize: 14, lineHeight: 20, fontWeight: "600", color: colors.text },
    row: { flexDirection: "row", alignItems: "center", gap: 8 },
    rowDivider: { paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
    feature: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10 },
    featureText: { flex: 1, fontSize: 14, fontWeight: "600", color: colors.text },
    col: { width: 74, alignItems: "center", justifyContent: "center" },
    colHead: { fontSize: 12, fontWeight: "800", color: colors.textSecondary, textAlign: "center" },
    plusHead: { paddingVertical: 5, borderRadius: 999, backgroundColor: colors.button[0] },
    cell: { fontSize: 12, fontWeight: "600", color: colors.textSecondary, textAlign: "center" },
    cellPlus: { color: colors.primary, fontWeight: "800" },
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
