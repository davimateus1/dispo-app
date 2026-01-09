import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  getThemeColors,
  lightColors,
  type ThemeColors,
  type ThemeMode,
} from "./colors";
import { StorageService } from "@/services/storage";

interface ThemeContextValue {
  mode: ThemeMode;
  colors: ThemeColors;
  setTheme: (mode: ThemeMode) => Promise<void>;
  toggleTheme: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>("light");
  const colors = useMemo(() => getThemeColors(mode), [mode]);

  useEffect(() => {
    (async () => {
      const stored = await StorageService.getThemeMode();
      if (stored) {
        setMode(stored);
      }
    })();
  }, []);

  const setTheme = async (next: ThemeMode) => {
    setMode(next);
    await StorageService.saveThemeMode(next);
  };

  const toggleTheme = async () => {
    const next = mode === "light" ? "dark" : "light";
    await setTheme(next);
  };

  const value = useMemo(
    () => ({ mode, colors, setTheme, toggleTheme }),
    [mode, colors]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}

export { lightColors };
