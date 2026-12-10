import { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Animated, { FadeIn, FadeInDown, ZoomIn } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import Slider from "@react-native-community/slider";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PrimaryButton } from "@/components/PrimaryButton";
import { useEnergyDataContext } from "@/hooks/EnergyDataContext";
import type { Period } from "@/types";
import { useTheme } from "@/theme/ThemeProvider";
import { showDialog } from "@/components/Dialog";
import { getTodayKey } from "@/utils/dateUtils";
import { cardElevation, tint, type ThemeMode } from "@/theme/colors";

export default function CheckInScreen() {
  const [score, setScore] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const { period: requested } = useLocalSearchParams<{ period?: Period }>();
  const insets = useSafeAreaInsets();
  const [savedLabel, setSavedLabel] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<Period | null>(
    requested ?? null
  );
  const { addEntry, entries } = useEnergyDataContext();
  const { colors, mode } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);
  const router = useRouter();

  const today = getTodayKey();
  const todayEntries = entries.filter((e) => e.date === today);
  const allPeriodsCompleted =
    todayEntries.some((e) => e.period === "morning") &&
    todayEntries.some((e) => e.period === "afternoon") &&
    todayEntries.some((e) => e.period === "night");

  const getCurrentPeriod = (): Period => {
    const hour = new Date().getHours();
    if (hour < 12) return "morning";
    if (hour < 18) return "afternoon";
    return "night";
  };

  const getNextPeriodTime = (period: Period): string => {
    if (period === "afternoon") return "12:00";
    if (period === "night") return "18:00";
    return "06:00";
  };

  const isPeriodAvailable = (period: Period): boolean => {
    const currentPeriod = getCurrentPeriod();

    if (currentPeriod === "morning") {
      return period === "morning";
    }

    if (currentPeriod === "afternoon") {
      return period === "morning" || period === "afternoon";
    }

    return true;
  };

  const getPeriodLabel = (period: Period) => {
    const labels = {
      morning: t("checkIn.morning"),
      afternoon: t("checkIn.afternoon"),
      night: t("checkIn.night"),
    };
    return labels[period];
  };

  const getPeriodIcon = (period: Period) => {
    const icons = {
      morning: "alarm-outline",
      afternoon: "sunny",
      night: "moon",
    };
    return icons[period];
  };

  const isPeriodRegistered = (period: Period) => {
    return todayEntries.some((e) => e.period === period);
  };

  useEffect(() => {
    if (!selectedPeriod) {
      const allPeriodsRegistered =
        isPeriodRegistered("morning") &&
        isPeriodRegistered("afternoon") &&
        isPeriodRegistered("night");

      if (!allPeriodsRegistered) {
        // Current period if still open, otherwise the first open one.
        const open = (["morning", "afternoon", "night"] as Period[]).filter(
          (p) => !isPeriodRegistered(p) && isPeriodAvailable(p)
        );
        const current = getCurrentPeriod();
        setSelectedPeriod(open.includes(current) ? current : open[0] ?? null);
      }
    }
  }, [selectedPeriod]);

  const handleSave = async () => {
    if (!selectedPeriod) {
      showDialog(t("common.error"), t("checkIn.selectPeriod"));
      return;
    }

    if (isPeriodRegistered(selectedPeriod)) {
      showDialog(
        t("checkIn.alreadyChecked"),
        `${t("checkIn.alreadyCheckedMessage")} ${getPeriodLabel(
          selectedPeriod
        ).toLowerCase()}.`
      );
      return;
    }

    setLoading(true);
    try {
      await addEntry({
        date: today,
        period: selectedPeriod,
        score,
        comment: comment.trim() || undefined,
      });

      setSavedLabel(
        `${t("checkIn.registered")} ${getPeriodLabel(selectedPeriod).toLowerCase()}!`
      );
      setTimeout(() => router.back(), 1200);
    } catch {
      showDialog(t("common.error"), t("checkIn.saveError"));
    } finally {
      setLoading(false);
    }
  };

  const level = score <= 3 ? "low" : score <= 6 ? "medium" : "high";
  const levelColor =
    level === "low" ? colors.afternoon : level === "medium" ? colors.morning : colors.success;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={[styles.container, { paddingTop: insets.top }]}
    >
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel={t("common.back")}
          hitSlop={8}
        >
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Animated.View entering={FadeInDown.duration(300)}>
          <Text style={styles.title}>{t("checkIn.title")}</Text>
          <Text style={styles.subtitle}>{t("checkIn.selectPeriodLabel")}</Text>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(40).duration(300)}
          style={styles.periodRow}
        >
          {(["morning", "afternoon", "night"] as const).map((period) => {
            const done = isPeriodRegistered(period);
            const locked = !done && !isPeriodAvailable(period);
            const selected = selectedPeriod === period && !done;
            const tone = colors[period];
            // Light: filled card. Dark: tinted card with a colored outline (keeps contrast).
            const filled = selected && mode === "light";
            const outlined = selected && mode === "dark";
            return (
              <Pressable
                key={period}
                onPress={() => setSelectedPeriod(period)}
                disabled={done || locked}
                accessibilityRole="radio"
                accessibilityState={{ selected, disabled: done || locked }}
                style={[
                  styles.periodCard,
                  filled && { backgroundColor: tone },
                  outlined && { backgroundColor: tint(tone, 0.16), borderWidth: 1.5, borderColor: tone, elevation: 0, shadowOpacity: 0 },
                  (done || locked) && styles.periodCardOff,
                ]}
              >
                <View
                  style={[
                    styles.periodIcon,
                    { backgroundColor: filled ? "rgba(255,255,255,0.22)" : tint(tone) },
                  ]}
                >
                  <Ionicons
                    name={getPeriodIcon(period) as any}
                    size={22}
                    color={filled ? "#FFFFFF" : tone}
                  />
                </View>
                <Text
                  style={[
                    styles.periodLabel,
                    filled && { color: "#FFFFFF" },
                    outlined && { color: tone },
                  ]}
                >
                  {getPeriodLabel(period)}
                </Text>
                {done ? (
                  <View style={styles.periodMeta}>
                    <Ionicons name="checkmark-circle" size={14} color={colors.success} />
                    <Text style={[styles.periodMetaText, { color: colors.success }]}>
                      {t("checkIn.done")}
                    </Text>
                  </View>
                ) : locked ? (
                  <View style={styles.periodMeta}>
                    <Ionicons name="lock-closed" size={12} color={colors.textSecondary} />
                    <Text style={styles.periodMetaText}>{getNextPeriodTime(period)}</Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(80).duration(300)}
          style={[styles.card, allPeriodsCompleted && styles.dimmed]}
        >
          <Text style={styles.cardTitle}>{t("checkIn.energy")}</Text>
          <View style={styles.scoreRow}>
            <Text style={[styles.score, { color: levelColor }]}>{score}</Text>
            <View style={[styles.levelChip, { backgroundColor: tint(levelColor) }]}>
              <Text style={[styles.levelText, { color: levelColor }]}>
                {t(`checkIn.${level}`)}
              </Text>
            </View>
          </View>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={10}
            step={1}
            value={score}
            onValueChange={setScore}
            minimumTrackTintColor={levelColor}
            maximumTrackTintColor={colors.border}
            thumbTintColor={levelColor}
            disabled={allPeriodsCompleted}
          />
          <View style={styles.scaleRow}>
            <Text style={styles.scaleText}>0 · {t("checkIn.low")}</Text>
            <Text style={styles.scaleText}>{t("checkIn.high")} · 10</Text>
          </View>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(120).duration(300)}
          style={[styles.card, allPeriodsCompleted && styles.dimmed]}
        >
          <Text style={styles.cardTitle}>{t("checkIn.notes")}</Text>
          <TextInput
            style={styles.input}
            placeholder={t("checkIn.notesPlaceholder")}
            placeholderTextColor={colors.muted}
            value={comment}
            onChangeText={setComment}
            multiline
            textAlignVertical="top"
            editable={!allPeriodsCompleted}
          />
        </Animated.View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        {allPeriodsCompleted ? (
          <View style={styles.completed}>
            <Ionicons name="checkmark-circle" size={40} color={colors.success} />
            <Text style={styles.completedTitle}>{t("checkIn.congratulations")}</Text>
            <Text style={styles.completedText}>
              {t("checkIn.allPeriodsCompleted")} {t("checkIn.comeBackTomorrow")}
            </Text>
          </View>
        ) : (
          <PrimaryButton
            title={t("checkIn.saveButton")}
            onPress={handleSave}
            loading={loading}
            disabled={!selectedPeriod}
          />
        )}
      </View>

      {savedLabel && (
        <Animated.View
          entering={FadeIn.duration(200)}
          style={[styles.successOverlay, { backgroundColor: colors.background }]}
        >
          <Animated.View
            entering={ZoomIn.duration(300)}
            style={[styles.successBadge, { backgroundColor: tint(colors.success, 0.18) }]}
          >
            <Ionicons name="checkmark" size={56} color={colors.success} />
          </Animated.View>
          <Animated.Text
            entering={FadeInDown.delay(100).duration(250)}
            style={[styles.successText, { color: colors.text }]}
          >
            {savedLabel}
          </Animated.Text>
        </Animated.View>
      )}
    </KeyboardAvoidingView>
  );
}

const createStyles = (
  colors: ReturnType<typeof useTheme>["colors"],
  mode: ThemeMode
) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    topBar: { paddingHorizontal: 16, paddingTop: 8 },
    backButton: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: colors.cardBackground,
      alignItems: "center",
      justifyContent: "center",
      ...cardElevation(mode),
    },
    content: { padding: 24, paddingTop: 16, gap: 20 },
    title: { fontSize: 28, fontWeight: "800", color: colors.text },
    subtitle: { fontSize: 15, color: colors.textSecondary, marginTop: 4 },
    periodRow: { flexDirection: "row", gap: 10 },
    periodCard: {
      flex: 1,
      alignItems: "center",
      gap: 8,
      paddingVertical: 16,
      borderRadius: 18,
      backgroundColor: colors.cardBackground,
      ...cardElevation(mode),
    },
    periodCardOff: { opacity: 0.55 },
    periodIcon: {
      width: 44,
      height: 44,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
    },
    periodLabel: { fontSize: 14, fontWeight: "700", color: colors.text },
    periodMeta: { flexDirection: "row", alignItems: "center", gap: 4 },
    periodMetaText: { fontSize: 12, fontWeight: "600", color: colors.textSecondary },
    card: {
      backgroundColor: colors.cardBackground,
      borderRadius: 20,
      padding: 20,
      gap: 12,
      ...cardElevation(mode),
    },
    dimmed: { opacity: 0.5 },
    cardTitle: { fontSize: 16, fontWeight: "700", color: colors.text },
    scoreRow: { flexDirection: "row", alignItems: "center", gap: 14 },
    score: { fontSize: 64, fontWeight: "800", fontVariant: ["tabular-nums"] },
    levelChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
    levelText: { fontSize: 14, fontWeight: "700" },
    slider: { height: 40, marginHorizontal: -8 },
    scaleRow: { flexDirection: "row", justifyContent: "space-between" },
    scaleText: { fontSize: 12, color: colors.textSecondary },
    input: {
      minHeight: 96,
      borderRadius: 14,
      backgroundColor: colors.surface,
      padding: 14,
      fontSize: 15,
      color: colors.text,
    },
    footer: { paddingHorizontal: 24, paddingTop: 8 },
    completed: { alignItems: "center", gap: 6 },
    completedTitle: { fontSize: 18, fontWeight: "700", color: colors.text },
    completedText: { fontSize: 14, color: colors.textSecondary, textAlign: "center" },
    successOverlay: {
      ...StyleSheet.absoluteFill,
      alignItems: "center",
      justifyContent: "center",
      gap: 20,
    },
    successBadge: {
      width: 112,
      height: 112,
      borderRadius: 56,
      alignItems: "center",
      justifyContent: "center",
    },
    successText: { fontSize: 20, fontWeight: "700", textAlign: "center", paddingHorizontal: 24 },
  });
