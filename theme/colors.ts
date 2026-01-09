export type ThemeMode = "light" | "dark";

export type ThemeColors = {
  primary: string;
  primaryDark: string;
  onPrimary: string;
  background: string;
  cardBackground: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  success: string;
  warning: string;
  error: string;
  muted: string;
  chart: {
    green: string;
    darkGreen: string;
    gradient: string[];
  };
};

export const lightColors: ThemeColors = {
  primary: "#22C55E",
  primaryDark: "#15803D",
  onPrimary: "#FFFFFF",
  background: "#F6F7F2",
  cardBackground: "#FFFFFF",
  surface: "#E8F0E6",
  text: "#0F172A",
  textSecondary: "#475569",
  border: "#E2E8F0",
  success: "#16A34A",
  warning: "#F59E0B",
  error: "#EF4444",
  muted: "#CBD5E1",
  chart: {
    green: "#22C55E",
    darkGreen: "#15803D",
    gradient: ["#22C55E", "#16A34A", "#0D8A3A"],
  },
};

export const darkColors: ThemeColors = {
  primary: "#4ADE80",
  primaryDark: "#22C55E",
  onPrimary: "#0F2922",
  background: "#0F2922",
  cardBackground: "#1A3A33",
  surface: "#234039",
  text: "#FFFFFF",
  textSecondary: "#9CA3AF",
  border: "#2D4A42",
  success: "#4ADE80",
  warning: "#FCD34D",
  error: "#EF4444",
  muted: "#3B6156",
  chart: {
    green: "#4ADE80",
    darkGreen: "#22C55E",
    gradient: ["#4ADE80", "#22C55E", "#16A34A"],
  },
};

export const getThemeColors = (mode: ThemeMode): ThemeColors =>
  mode === "dark" ? darkColors : lightColors;
