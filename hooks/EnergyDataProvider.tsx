import React, { useState, useEffect, useCallback } from "react";
import type { EnergyEntry } from "@/types";
import { StorageService } from "@/services/storage";
import {
  EnergyDataContext,
  type IEnergyDataContext,
} from "./EnergyDataContext";
import { getTodayKey } from "@/utils/dateUtils";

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
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  const addEntry = async (entry: Omit<EnergyEntry, "id" | "timestamp">) => {
    const newEntry: EnergyEntry = {
      ...entry,
      id: Date.now().toString(),
      timestamp: Date.now(),
    };
    await StorageService.saveEnergyEntry(newEntry);
    await loadEntries();
  };

  const getTodayAverage = () => {
    const today = getTodayKey();
    const todayEntries = entries.filter((e) => e.date === today);
    const totalPeriods = 3;

    if (todayEntries.length === 0) return null;

    return todayEntries.reduce((sum, e) => sum + e.score, 0) / totalPeriods;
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
    refresh: loadEntries,
  };

  return (
    <EnergyDataContext.Provider value={value}>
      {children}
    </EnergyDataContext.Provider>
  );
}
