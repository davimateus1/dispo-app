import { useEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useHeaderHeight } from "expo-router/react-navigation";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import i18n from "@/config/i18n";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, tint, type ThemeMode } from "@/theme/colors";
import { useEnergyDataContext } from "@/hooks/EnergyDataContext";
import { useAuth } from "@/hooks/AuthContext";
import { StorageService } from "@/services/storage";
import { AiService, type ChatMessage } from "@/services/ai";
import type { HabitChecklist, UserSettings } from "@/types";
import { usePremium } from "@/hooks/PremiumContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { PrimaryButton } from "@/components/PrimaryButton";
import { useRouter } from "expo-router";
import { track } from "@/services/telemetry";

type Bubble = ChatMessage & { error?: boolean };

// ponytail: conversation lives in memory for the app session; persist per user if people ask for history.
let session: { uid?: string; messages: Bubble[] } = { messages: [] };

const SUGGESTIONS = ["coach.s1", "coach.s2", "coach.s3"];
const FREE_QUESTIONS = 3;

function TypingDots({ color }: { color: string }) {
  return (
    <View style={{ flexDirection: "row", gap: 5, paddingVertical: 6 }}>
      {[0, 1, 2].map((i) => (
        <Dot key={i} delay={i * 160} color={color} />
      ))}
    </View>
  );
}

function Dot({ delay, color }: { delay: number; color: string }) {
  const v = useSharedValue(0.3);
  useEffect(() => {
    v.value = withDelay(delay, withRepeat(withSequence(withTiming(1, { duration: 380 }), withTiming(0.3, { duration: 380 })), -1));
  }, []);
  const style = useAnimatedStyle(() => ({ opacity: v.value }));
  return <Animated.View style={[{ width: 7, height: 7, borderRadius: 4, backgroundColor: color }, style]} />;
}

export default function CoachScreen() {
  const { t } = useTranslation();
  const { colors, mode } = useTheme();
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { user } = useAuth();
  const { entries } = useEnergyDataContext();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  if (session.uid !== user?.uid) session = { uid: user?.uid, messages: [] };
  const [messages, setMessages] = useState<Bubble[]>(session.messages);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [habits, setHabits] = useState<HabitChecklist[]>([]);
  const [settings, setSettings] = useState<UserSettings>();

  useEffect(() => {
    StorageService.getHabitHistory().then(setHabits).catch(() => {});
    StorageService.getUserSettings().then(setSettings).catch(() => {});
  }, [user?.uid]); // reload once the session is restored (deep link / notification on cold start)

  useEffect(() => {
    session.messages = messages;
  }, [messages]);

  // Free plan: a few questions to try the chat, then the invite to Dispo+.
  const { isPremium } = usePremium();
  const router = useRouter();
  const freeKey = `@dispo_chat_free:${user?.uid ?? "anon"}`;
  const [freeUsed, setFreeUsed] = useState(0);
  useEffect(() => {
    AsyncStorage.getItem(freeKey).then((v) => setFreeUsed(Number(v) || 0)).catch(() => {});
  }, [freeKey]);
  const outOfFree = !isPremium && freeUsed >= FREE_QUESTIONS;

  const send = async (text: string) => {
    const message = text.trim();
    if (!message || thinking || outOfFree) return;
    setInput("");
    track("coach_message", { plan: isPremium ? "plus" : "free" }); // never the text
    // Failed replies never go back to the model.
    const history = messages.filter((m) => !m.error);
    setMessages((m) => [...m, { role: "user", text: message }]);
    setThinking(true);
    try {
      const reply = await AiService.chat(history, message, {
        entries,
        habits,
        language: i18n.language,
        goal: settings?.energyGoal,
        focus: settings?.focus,
        custom: settings?.customHabits,
      });
      setMessages((m) => [...m, { role: "model", text: reply }]);
      if (!isPremium) {
        setFreeUsed(freeUsed + 1);
        AsyncStorage.setItem(freeKey, String(freeUsed + 1)).catch(() => {});
      }
    } catch {
      setMessages((m) => [...m, { role: "model", text: t("coach.error"), error: true }]);
    } finally {
      setThinking(false);
    }
  };

  const empty = messages.length === 0;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? headerHeight : 0}
    >
      <ScrollView
        ref={scroll}
        contentContainerStyle={styles.list}
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View entering={FadeInDown.duration(300)} style={[styles.bubble, styles.coach]}>
          <View style={styles.coachHeader}>
            <Ionicons name="sparkles" size={14} color={colors.primary} />
            <Text style={styles.coachName}>{t("coach.name")}</Text>
          </View>
          <Text style={styles.coachText}>{t("coach.greeting")}</Text>
        </Animated.View>

        {empty && (
          <Animated.View entering={FadeInDown.delay(150).duration(300)} style={styles.suggestions}>
            {SUGGESTIONS.map((k) => (
              <Pressable
                key={k}
                onPress={() => send(t(k))}
                accessibilityRole="button"
                style={({ pressed }) => [styles.suggestion, pressed && { opacity: 0.7 }]}
              >
                <Text style={styles.suggestionText}>{t(k)}</Text>
                <Ionicons name="arrow-forward" size={16} color={colors.primary} />
              </Pressable>
            ))}
          </Animated.View>
        )}

        {messages.map((m, i) =>
          m.role === "user" ? (
            <Animated.View key={i} entering={FadeInUp.duration(220)} style={[styles.bubble, styles.user]}>
              <Text style={styles.userText}>{m.text}</Text>
            </Animated.View>
          ) : (
            <Animated.View
              key={i}
              entering={FadeInUp.duration(260)}
              style={[styles.bubble, styles.coach, m.error && { backgroundColor: tint(colors.error, 0.1), elevation: 0, shadowOpacity: 0 }]}
            >
              <Text style={[styles.coachText, m.error && { color: colors.error }]}>{m.text}</Text>
            </Animated.View>
          )
        )}

        {thinking && (
          <Animated.View entering={FadeInUp.duration(200)} style={[styles.bubble, styles.coach]}>
            <TypingDots color={colors.primary} />
          </Animated.View>
        )}
      </ScrollView>

      {outOfFree ? (
        <View style={[styles.upsell, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <Text style={styles.lockTitle}>{t("plus.chatLockedTitle")}</Text>
          <Text style={styles.lockText}>{t("plus.chatLockedText")}</Text>
          <PrimaryButton title={t("plus.seePlans")} onPress={() => router.push("/plus")} />
        </View>
      ) : (
        <>
          {!isPremium && (
            <Text style={styles.freeLeft}>
              {t("plus.freeQuestions", { count: FREE_QUESTIONS - freeUsed })}
            </Text>
          )}
        <View style={[styles.composer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder={t("coach.placeholder")}
            placeholderTextColor={colors.textSecondary}
            style={styles.input}
            multiline
            maxLength={500}
            accessibilityLabel={t("coach.placeholder")}
          />
          <Pressable
            onPress={() => send(input)}
            disabled={!input.trim() || thinking}
            accessibilityRole="button"
            accessibilityLabel={t("coach.send")}
            style={({ pressed }) => [
              styles.send,
              { backgroundColor: input.trim() && !thinking ? colors.button[0] : colors.surface },
              pressed && { opacity: 0.8 },
            ]}
          >
            <Ionicons name="arrow-up" size={22} color={input.trim() && !thinking ? "#fff" : colors.textSecondary} />
          </Pressable>
        </View>
        </>
      )}
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    upsell: {
      padding: 20,
      gap: 8,
      backgroundColor: colors.cardBackground,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
    },
    freeLeft: { textAlign: "center", fontSize: 12, fontWeight: "700", color: colors.textSecondary, paddingTop: 6 },
    lockTitle: { fontSize: 22, fontWeight: "800", color: colors.text, textAlign: "center" },
    lockText: { fontSize: 15, lineHeight: 22, color: colors.textSecondary, textAlign: "center", marginBottom: 12 },
    list: { padding: 16, gap: 10, flexGrow: 1 },
    bubble: { maxWidth: "86%", borderRadius: 20, paddingHorizontal: 16, paddingVertical: 12 },
    coach: {
      alignSelf: "flex-start",
      backgroundColor: colors.cardBackground,
      borderBottomLeftRadius: 6,
      ...cardElevation(mode),
    },
    user: { alignSelf: "flex-end", backgroundColor: colors.button[0], borderBottomRightRadius: 6 },
    coachHeader: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 },
    coachName: { fontSize: 12, fontWeight: "800", color: colors.primary, letterSpacing: 0.5, textTransform: "uppercase" },
    coachText: { fontSize: 15, lineHeight: 22, color: colors.text },
    userText: { fontSize: 15, lineHeight: 22, color: "#fff" },
    suggestions: { gap: 8, marginTop: 4 },
    suggestion: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      paddingHorizontal: 16,
      minHeight: 48,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: tint(colors.primary, 0.25),
      backgroundColor: tint(colors.primary, 0.06),
    },
    suggestionText: { flex: 1, fontSize: 15, fontWeight: "600", color: colors.text },
    composer: {
      flexDirection: "row",
      alignItems: "flex-end",
      gap: 10,
      paddingHorizontal: 16,
      paddingTop: 10,
      backgroundColor: colors.background,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    input: {
      flex: 1,
      minHeight: 48,
      maxHeight: 120,
      borderRadius: 16,
      paddingHorizontal: 16,
      paddingTop: 13,
      paddingBottom: 13,
      fontSize: 15,
      color: colors.text,
      backgroundColor: colors.cardBackground,
      borderWidth: 1,
      borderColor: colors.border,
    },
    send: { width: 48, height: 48, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  });
