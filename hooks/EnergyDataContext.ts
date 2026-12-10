import { createContext, useContext } from "react";
import type { EnergyEntry } from "@/types";

export interface IEnergyDataContext {
  entries: EnergyEntry[];
  loading: boolean;
  streak: number; // already accounts for protected days
  frozenDays: string[];
  addEntry: (entry: Omit<EnergyEntry, "id" | "timestamp">) => Promise<void>;
  getTodayAverage: () => number | null;
  getPeriodComparison: () => {
    morning: number;
    afternoon: number;
    night: number;
  };
  getWeeklyData: () => EnergyEntry[];
  refresh: () => Promise<void>;
}

export const EnergyDataContext = createContext<IEnergyDataContext | null>(null);

export function useEnergyDataContext() {
  const context = useContext(EnergyDataContext);
  if (!context) {
    throw new Error(
      "useEnergyDataContext must be used within EnergyDataProvider"
    );
  }
  return context;
}
