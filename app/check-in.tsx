import { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Pressable,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { EnergySlider } from "@/components/EnergySlider";
import { PrimaryButton } from "@/components/PrimaryButton";
import { useEnergyDataContext } from "@/hooks/EnergyDataContext";
import type { Period } from "@/types";
import { useTheme } from "@/theme/ThemeProvider";
import { getTodayKey } from "@/utils/dateUtils";

export default function CheckInScreen() {
  const [score, setScore] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<Period | null>(null);
  const { addEntry, entries } = useEnergyDataContext();
  const { colors } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colors), [colors]);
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
        setSelectedPeriod(getCurrentPeriod());
      }
    }
  }, [selectedPeriod]);

  const handleSave = async () => {
    if (!selectedPeriod) {
      Alert.alert(t("common.error"), t("checkIn.selectPeriod"));
      return;
    }

    if (isPeriodRegistered(selectedPeriod)) {
      Alert.alert(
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

      Alert.alert(
        t("common.success"),
        `${t("checkIn.registered")} ${getPeriodLabel(
          selectedPeriod
        ).toLowerCase()}!`,
        [{ text: "OK", onPress: () => router.back() }]
      );
    } catch {
      Alert.alert(t("common.error"), t("checkIn.saveError"));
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
        style={styles.scrollView}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.title}>{t("checkIn.title")}</Text>
        <Text style={styles.subtitle}>{t("checkIn.selectPeriodLabel")}</Text>

        <View
          style={[
            styles.periodSelector,
            allPeriodsCompleted && styles.disabled,
          ]}
        >
          {(["morning", "afternoon", "night"] as const).map((period) => {
            const isRegistered = isPeriodRegistered(period);
            const isAvailable = isPeriodAvailable(period);
            const isLocked = !isAvailable && !isRegistered;
            const isSelected = selectedPeriod === period;
            return (
              <Pressable
                key={period}
                onPress={() =>
                  !isRegistered && !isLocked && setSelectedPeriod(period)
                }
                disabled={isRegistered || isLocked || allPeriodsCompleted}
                style={[
                  styles.periodButton,
                  isSelected && styles.periodButtonActive,
                  (isRegistered || isLocked) && styles.periodButtonDisabled,
                  allPeriodsCompleted && styles.periodButtonDisabled,
                ]}
              >
                <Ionicons
                  name={getPeriodIcon(period) as any}
                  size={28}
                  color={
                    isSelected
                      ? "white"
                      : isRegistered || isLocked
                      ? colors.textSecondary
                      : colors.primary
                  }
                  style={styles.periodIcon}
                />
                <Text
                  style={[
                    styles.periodLabel,
                    isSelected && styles.periodLabelActive,
                    (isRegistered || isLocked) && styles.periodLabelDisabled,
                  ]}
                >
                  {getPeriodLabel(period)}
                </Text>
                {isRegistered && (
                  <Ionicons
                    name="checkmark-circle"
                    size={18}
                    color={colors.success || "#10b981"}
                    style={styles.periodCheck}
                  />
                )}
                {isLocked && (
                  <>
                    <Ionicons
                      name="lock-closed"
                      size={18}
                      color={colors.textSecondary}
                      style={styles.lockIcon}
                    />
                    <Text style={styles.lockedText}>
                      {t("checkIn.availableAt")} {getNextPeriodTime(period)}
                    </Text>
                  </>
                )}
              </Pressable>
            );
          })}
        </View>

        <View style={allPeriodsCompleted && styles.disabled}>
          <EnergySlider
            value={score}
            onValueChange={setScore}
            disabled={allPeriodsCompleted}
          />
        </View>

        <View
          style={[
            styles.commentSection,
            allPeriodsCompleted && styles.disabled,
          ]}
        >
          <Text style={styles.label}>{t("checkIn.notes")}</Text>
          <TextInput
            style={styles.input}
            placeholder={t("checkIn.notesPlaceholder")}
            placeholderTextColor={colors.textSecondary}
            value={comment}
            onChangeText={setComment}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            editable={!allPeriodsCompleted}
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {allPeriodsCompleted ? (
          <View style={styles.completedContainer}>
            <Ionicons
              name="checkmark-circle"
              size={48}
              color={colors.success || "#10b981"}
              style={styles.completedIcon}
            />
            <Text style={styles.completedTitle}>
              {t("checkIn.congratulations")}
            </Text>
            <Text style={styles.completedMessage}>
              {t("checkIn.allPeriodsCompleted")}
            </Text>
            <Text style={styles.completedSubtext}>
              {t("checkIn.comeBackTomorrow")}
            </Text>
            <Pressable style={styles.backButton} onPress={() => router.back()}>
              <Ionicons
                name="chevron-back"
                size={20}
                color={colors.primary}
                style={styles.backIcon}
              />
              <Text style={styles.backButtonText}>{t("common.back")}</Text>
            </Pressable>
          </View>
        ) : (
          <PrimaryButton
            title={t("checkIn.saveButton")}
            onPress={handleSave}
            loading={loading}
          />
        )}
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
    scrollView: {
      flex: 1,
    },
    content: {
      paddingHorizontal: 24,
      paddingTop: 60,
      paddingBottom: 24,
    },
    contentCompleted: {
      justifyContent: "center",
      flex: 1,
    },
    disabled: {
      opacity: 0.5,
      pointerEvents: "none" as const,
    },
    title: {
      fontSize: 24,
      fontWeight: "700",
      color: colors.text,
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 14,
      color: colors.textSecondary,
      marginBottom: 20,
    },
    periodSelector: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 32,
      gap: 12,
    },
    periodButton: {
      flex: 1,
      paddingVertical: 16,
      paddingHorizontal: 12,
      borderRadius: 12,
      backgroundColor: colors.cardBackground,
      borderWidth: 2,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    periodButtonActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    periodButtonDisabled: {
      opacity: 0.5,
    },
    periodEmoji: {
      fontSize: 24,
      marginBottom: 6,
    },
    periodIcon: {
      marginBottom: 8,
    },
    periodLabel: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.text,
    },
    periodLabelActive: {
      color: "white",
    },
    periodLabelDisabled: {
      opacity: 0.6,
    },
    periodCheck: {
      position: "absolute",
      top: 8,
      right: 8,
    },
    lockIcon: {
      position: "absolute",
      top: 8,
      right: 8,
    },
    lockedText: {
      fontSize: 10,
      color: colors.textSecondary,
      fontWeight: "500",
      marginTop: 6,
      textAlign: "center",
    },
    commentSection: {
      marginTop: 24,
    },
    label: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.text,
      marginBottom: 12,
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
      minHeight: 100,
    },
    footer: {
      paddingHorizontal: 24,
      paddingBottom: 40,
      backgroundColor: colors.background,
    },
    completedContainer: {
      alignItems: "center",
      paddingVertical: 32,
      paddingHorizontal: 24,
      backgroundColor: colors.cardBackground,
      borderRadius: 16,
      borderWidth: 2,
      borderColor: colors.success || "#10b981",
      gap: 12,
    },
    completedIcon: {
      marginBottom: 8,
    },
    completedTitle: {
      fontSize: 20,
      fontWeight: "700",
      color: colors.text,
    },
    completedMessage: {
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: "center",
      fontWeight: "500",
    },
    completedSubtext: {
      fontSize: 12,
      color: colors.textSecondary,
      textAlign: "center",
      fontStyle: "italic",
    },
    backButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.cardBackground,
      borderWidth: 2,
      borderColor: colors.primary,
      paddingVertical: 12,
      paddingHorizontal: 24,
      borderRadius: 12,
      marginTop: 16,
      gap: 8,
    },
    backIcon: {
      marginRight: 4,
    },
    backButtonText: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: "600",
    },
  });
