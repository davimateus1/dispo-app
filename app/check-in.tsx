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
} from "react-native";
import { useRouter } from "expo-router";
import { EnergySlider } from "@/components/EnergySlider";
import { PrimaryButton } from "@/components/PrimaryButton";
import { useEnergyData } from "@/hooks/useEnergyData";
import type { Period } from "@/types";
import { useTheme } from "@/theme/ThemeProvider";

export default function CheckInScreen() {
  const [score, setScore] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [canCheckIn, setCanCheckIn] = useState(true);
  const [nextCheckInTime, setNextCheckInTime] = useState<string | null>(null);
  const { addEntry, entries } = useEnergyData();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();

  const getCurrentPeriod = (): Period => {
    const hour = new Date().getHours();
    if (hour < 12) return "morning";
    if (hour < 18) return "afternoon";
    return "night";
  };

  const getNextPeriodTime = (currentPeriod: Period): string => {
    const now = new Date();

    if (currentPeriod === "morning") {
      const afternoon = new Date(now);
      afternoon.setHours(12, 0, 0, 0);
      const diff = afternoon.getTime() - now.getTime();
      const hours = Math.max(0, Math.floor(diff / (1000 * 60 * 60)));
      const minutes = Math.max(
        0,
        Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      );
      return `${hours}h ${minutes}m`;
    }

    if (currentPeriod === "afternoon") {
      const night = new Date(now);
      night.setHours(18, 0, 0, 0);
      const diff = night.getTime() - now.getTime();
      const hours = Math.max(0, Math.floor(diff / (1000 * 60 * 60)));
      const minutes = Math.max(
        0,
        Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      );
      return `${hours}h ${minutes}m`;
    }

    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(6, 0, 0, 0);
    const diff = tomorrow.getTime() - now.getTime();
    const hours = Math.max(0, Math.floor(diff / (1000 * 60 * 60)));
    return `${hours}h`;
  };

  const getPeriodLabel = (period: Period) => {
    const labels = { morning: "Manhã", afternoon: "Tarde", night: "Noite" };
    return labels[period];
  };

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    const currentPeriod = getCurrentPeriod();
    const todayEntries = entries.filter((e) => e.date === today);
    const periodEntry = todayEntries.find((e) => e.period === currentPeriod);

    if (periodEntry) {
      setCanCheckIn(false);
      setNextCheckInTime(getNextPeriodTime(currentPeriod));
    } else {
      setCanCheckIn(true);
      setNextCheckInTime(null);
    }
  }, [entries]);

  const handleSave = async () => {
    if (!canCheckIn) {
      Alert.alert(
        "Check-in já realizado",
        nextCheckInTime
          ? `Você já registrou sua disposição para este período. O próximo check-in estará disponível em ${nextCheckInTime}.`
          : "Você já registrou sua disposição para este período."
      );
      return;
    }

    setLoading(true);
    try {
      await addEntry({
        date: new Date().toISOString().split("T")[0],
        period: getCurrentPeriod(),
        score,
        comment: comment.trim() || undefined,
      });

      const nextTime = getNextPeriodTime(getCurrentPeriod());
      Alert.alert(
        "Sucesso!",
        `Disposição registrada! Próximo check-in disponível em ${nextTime}.`,
        [{ text: "OK", onPress: () => router.back() }]
      );
    } catch {
      Alert.alert(
        "Erro",
        "Não foi possível salvar o registro. Tente novamente."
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
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.title}>Como você está se sentindo?</Text>
        <Text style={styles.subtitle}>
          Período: {getPeriodLabel(getCurrentPeriod())}
        </Text>

        {!canCheckIn && nextCheckInTime && (
          <View style={styles.warningBox}>
            <Text style={styles.warningText}>
              Você já registrou este período.
            </Text>
            <Text style={styles.warningSubtext}>
              Próximo check-in disponível em: {nextCheckInTime}
            </Text>
          </View>
        )}

        <EnergySlider value={score} onValueChange={setScore} />

        <View style={styles.commentSection}>
          <Text style={styles.label}>Notas (Opcional)</Text>
          <TextInput
            style={styles.input}
            placeholder="O que está acontecendo?"
            placeholderTextColor={colors.textSecondary}
            value={comment}
            onChangeText={setComment}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          title="Salvar Avaliação"
          onPress={handleSave}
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
    scrollView: {
      flex: 1,
    },
    content: {
      paddingHorizontal: 24,
      paddingTop: 60,
      paddingBottom: 24,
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
      marginBottom: 16,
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
    warningBox: {
      backgroundColor: "rgba(251, 191, 36, 0.1)",
      borderWidth: 1,
      borderColor: "rgba(251, 191, 36, 0.3)",
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
    },
    warningText: {
      fontSize: 14,
      fontWeight: "700",
      color: "#f59e0b",
      marginBottom: 4,
    },
    warningSubtext: {
      fontSize: 13,
      color: colors.textSecondary,
    },
  });
