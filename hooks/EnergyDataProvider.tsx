import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import type { EnergyEntry } from "@/types";
import { StorageService } from "@/services/storage";
import {
  EnergyDataContext,
  type IEnergyDataContext,
} from "./EnergyDataContext";
import { getTodayKey } from "@/utils/dateUtils";
import { calculateStreak } from "@/utils/streakUtils";
import { AchievementService } from "@/services/achievements";
import { useAuth } from "@/hooks/AuthContext";
import { AuthService } from "@/services/auth";
import { usePremium } from "@/hooks/PremiumContext";
import { tierFor } from "@/utils/streakTiers";
import { showCelebration } from "@/components/streak/Celebration";
import { showToast } from "@/components/Toast";
import { showDialog } from "@/components/Dialog";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { freezeCandidate } from "@/utils/streakFreeze";
import i18n from "@/config/i18n";
import { useTranslation } from "react-i18next";
import { publishSnapshot } from "@/widgets/snapshot";
import { getLocalDateKey } from "@/utils/dateUtils";
import { track } from "@/services/telemetry";

const FREEZES_KEY = "streakFreezes";

async function loadFrozen(): Promise<string[]> {
  try {
    return JSON.parse((await StorageService.getValue(FREEZES_KEY)) ?? "[]");
  } catch {
    return [];
  }
}

export function EnergyDataProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [entries, setEntries] = useState<EnergyEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [frozenDays, setFrozenDays] = useState<string[]>([]);
  // Whose data is in `entries` (undefined = nothing loaded yet). Guards the widget
  // from showing a previous/empty user's numbers while a load is in flight.
  const [loadedFor, setLoadedFor] = useState<string | null | undefined>(undefined);
  const { isPremium } = usePremium(); // Dispo+ benefit (everyone, while monetization is off)
  const applying = useRef<string | null>(null); // two loads can race on start; apply once

  const loadEntries = useCallback(async () => {
    setLoading(true);
    try {
      const [data, frozen] = await Promise.all([StorageService.getEnergyEntries(), loadFrozen()]);
      // Streak protection: if yesterday's gap is about to end a streak, spend the weekly protection.
      const candidate = data.length ? freezeCandidate(data, frozen) : null;
      // Free plan: say once what Dispo+ would have saved (the streak itself is lost).
      if (candidate && !isPremium) {
        const seenKey = `@dispo_freeze_missed:${candidate}`;
        if (!(await AsyncStorage.getItem(seenKey).catch(() => null))) {
          AsyncStorage.setItem(seenKey, "1").catch(() => {});
          showDialog(
            i18n.t("plus.missedTitle"),
            i18n.t("plus.missedText", { count: calculateStreak(data, [...frozen, candidate]) }),
            [
              { text: i18n.t("plus.notNow"), style: "cancel" },
              { text: i18n.t("plus.seePlans"), onPress: () => router.push("/plus") },
            ]
          );
        }
      }
      const day = isPremium ? candidate : null;
      if (day) {
        frozen.push(day);
        if (applying.current !== day) {
          applying.current = day;
          await StorageService.saveValue(FREEZES_KEY, JSON.stringify(frozen));
          showToast(i18n.t("streak.freezeUsed", { count: calculateStreak(data, frozen) }), "info");
        }
      }
      setFrozenDays(frozen);
      setEntries(data);
      setLoadedFor(AuthService.getCurrentUser()?.uid ?? null);
      return { data, frozen };
    } finally {
      setLoading(false);
    }
  }, [isPremium]);

  // Reload whenever the signed-in user changes (session restore, login, logout).
  const { user, loading: authLoading } = useAuth();
  useEffect(() => {
    loadEntries();
  }, [loadEntries, user?.uid]);

  const addEntry = async (entry: Omit<EnergyEntry, "id" | "timestamp">) => {
    const newEntry: EnergyEntry = {
      ...entry,
      id: Date.now().toString(),
      timestamp: Date.now(),
    };
    const before = tierFor(calculateStreak(entries, frozenDays));
    await StorageService.saveEnergyEntry(newEntry);
    track("checkin_saved", { period: entry.period }); // never the score or the note
    const { data, frozen } = await loadEntries();
    const after = calculateStreak(data, frozen);
    // Celebrate only a climb caused by this check-in, never on load.
    if (tierFor(after).min > before.min) showCelebration(tierFor(after), after);
  };

  // Stable identity: screens refresh in useFocusEffect([refresh]); a new function per
  // render made every load trigger the next one (endless Firestore reads).
  const refresh = useCallback(async () => void (await loadEntries()), [loadEntries]);

  const streak = useMemo(() => calculateStreak(entries, frozenDays), [entries, frozenDays]);

  // Re-render on language change so the widget's stored labels follow it.
  const { i18n: i18nState } = useTranslation();
  // Keep the home-screen widget in sync with the data (no-op without the widget module).
  useEffect(() => {
    // Before the session is restored there's no data yet: don't wipe the widget to 0.
    if (loading || authLoading || loadedFor !== (user?.uid ?? null)) return;
    const today = getLocalDateKey(new Date());
    publishSnapshot({
      streak,
      date: today,
      periods: [...new Set(entries.filter((e) => e.date === today).map((e) => e.period))],
      tierId: tierFor(streak).id,
      labels: {
        days: i18n.t("celebrate.daysLabel", { count: streak }),
        cta: i18n.t("widget.cta"),
        done: i18n.t("streak.statusDone"),
        morning: i18n.t("checkIn.morning"),
        afternoon: i18n.t("checkIn.afternoon"),
        night: i18n.t("checkIn.night"),
      },
    });
  }, [entries, streak, loading, authLoading, loadedFor, user?.uid, i18nState.language]);

  // Single place that unlocks achievements, whatever screen is mounted.
  useEffect(() => {
    if (entries.length === 0) return;
    const ids = AchievementService.checkAchievements(entries, streak);
    (async () => {
      for (const id of ids) await AchievementService.unlockAchievement(id);
    })().catch((e) => console.warn("Erro ao verificar conquistas:", e));
  }, [entries, streak]);

  const getTodayAverage = () => {
    const today = getTodayKey();
    const todayEntries = entries.filter((e) => e.date === today);
    if (todayEntries.length === 0) return null;
    // Mean of what was logged; missing periods are not zeros.
    return todayEntries.reduce((sum, e) => sum + e.score, 0) / todayEntries.length;
  };

  const getPeriodComparison = (): {
    morning: number;
    afternoon: number;
    night: number;
  } => {
    const recentEntries = entries.slice(-21);
    const periods: { morning: number; afternoon: number; night: number } = {
      morning: 0,
      afternoon: 0,
      night: 0,
    };
    const counts: { morning: number; afternoon: number; night: number } = {
      morning: 0,
      afternoon: 0,
      night: 0,
    };

    recentEntries.forEach((entry) => {
      const period = entry.period as keyof typeof periods;
      periods[period] += entry.score;
      counts[period]++;
    });

    return {
      morning: counts.morning > 0 ? periods.morning / counts.morning : 0,
      afternoon:
        counts.afternoon > 0 ? periods.afternoon / counts.afternoon : 0,
      night: counts.night > 0 ? periods.night / counts.night : 0,
    };
  };

  const getWeeklyData = () => {
    const lastWeek = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return entries.filter((e) => e.timestamp >= lastWeek);
  };

  const value: IEnergyDataContext = {
    entries,
    loading,
    streak,
    frozenDays,
    addEntry,
    getTodayAverage,
    getPeriodComparison,
    getWeeklyData,
    refresh,
  };

  return (
    <EnergyDataContext.Provider value={value}>
      {children}
    </EnergyDataContext.Provider>
  );
}
