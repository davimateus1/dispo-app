import React, { useState, useEffect, useCallback } from "react";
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
import { tierFor } from "@/utils/streakTiers";
import { showCelebration } from "@/components/streak/Celebration";

export function EnergyDataProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [entries, setEntries] = useState<EnergyEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const loadEntries = useCallback(async () => {
    setLoading(true);
    try {
      const data = await StorageService.getEnergyEntries();
      setEntries(data);
      return data;
    } finally {
      setLoading(false);
    }
  }, []);

  // Reload whenever the signed-in user changes (session restore, login, logout).
  const { user } = useAuth();
  useEffect(() => {
    loadEntries();
  }, [loadEntries, user?.uid]);

  const addEntry = async (entry: Omit<EnergyEntry, "id" | "timestamp">) => {
    const newEntry: EnergyEntry = {
      ...entry,
      id: Date.now().toString(),
      timestamp: Date.now(),
    };
    const before = tierFor(calculateStreak(entries));
    await StorageService.saveEnergyEntry(newEntry);
    const after = calculateStreak(await loadEntries());
    // Celebrate only a climb caused by this check-in, never on load.
    if (tierFor(after).min > before.min) showCelebration(tierFor(after), after);
  };

  // Single place that unlocks achievements, whatever screen is mounted.
  useEffect(() => {
    if (entries.length === 0) return;
    const ids = AchievementService.checkAchievements(
      entries,
      calculateStreak(entries)
    );
    (async () => {
      for (const id of ids) await AchievementService.unlockAchievement(id);
    })().catch((e) => console.warn("Erro ao verificar conquistas:", e));
  }, [entries]);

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
    addEntry,
    getTodayAverage,
    getPeriodComparison,
    getWeeklyData,
    refresh: async () => void (await loadEntries()),
  };

  return (
    <EnergyDataContext.Provider value={value}>
      {children}
    </EnergyDataContext.Provider>
  );
}
