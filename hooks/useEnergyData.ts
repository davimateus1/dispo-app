import { useState, useEffect, useCallback } from "react";
import type { EnergyEntry } from "@/types";
import { StorageService } from "@/services/storage";
import { getTodayKey } from "@/utils/dateUtils";

export function useEnergyData() {
  const [entries, setEntries] = useState<EnergyEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const loadEntries = useCallback(async () => {
    setLoading(true);
    const data = await StorageService.getEnergyEntries();
    setEntries(data);
    setLoading(false);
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
    if (todayEntries.length === 0) return null;
    return (
      todayEntries.reduce((sum, e) => sum + e.score, 0) / todayEntries.length
    );
  };

  const getPeriodComparison = () => {
    const recentEntries = entries.slice(-21);
    const periods = { morning: 0, afternoon: 0, night: 0 };
    const counts = { morning: 0, afternoon: 0, night: 0 };

    recentEntries.forEach((entry) => {
      periods[entry.period] += entry.score;
      counts[entry.period]++;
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

  return {
    entries,
    loading,
    addEntry,
    getTodayAverage,
    getPeriodComparison,
    getWeeklyData,
    refresh: loadEntries,
  };
}
