export type ThemeMode = "light" | "dark";

export type ThemeColors = {
  primary: string;
  onPrimary: string;
  accent: string; // warm counterpoint to the primary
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
  // Each period of the day owns a color: icons, chips and charts.
  morning: string;
  afternoon: string;
  night: string;
  hero: readonly [string, string];
  button: readonly [string, string]; // brighter than hero: reads well at button size
  chart: {
    green: string;
    darkGreen: string;
    gradient: string[];
  };
};

const base = (p: {
  primary: string;
  onPrimary: string;
  accent: string;
  success: string;
  warning: string;
  error: string;
}) => ({
  ...p,
  chart: { green: p.primary, darkGreen: p.primary, gradient: [p.primary, p.accent] },
});

// Aurora identity: indigo with coral, lavender days and deep violet nights.
export const lightColors: ThemeColors = {
  ...base({ primary: "#5B4BDB", onPrimary: "#FFFFFF", accent: "#F2667A", success: "#2E9E6B", warning: "#D9932B", error: "#D9485C" }),
  background: "#F5F4FB",
  cardBackground: "#FFFFFF",
  surface: "#ECEAF7",
  text: "#1E1B39",
  textSecondary: "#625F7D",
  border: "#E2E0F0",
  muted: "#A3A0BC",
  morning: "#F0A030",
  afternoon: "#F2667A",
  night: "#5B4BDB",
  hero: ["#5B4BDB", "#8657F0"],
  button: ["#5B4BDB", "#7352E8"],
};

export const darkColors: ThemeColors = {
  ...base({ primary: "#8B7CFF", onPrimary: "#140F3A", accent: "#FF8D9A", success: "#4CC58C", warning: "#F0B45A", error: "#FF7A8C" }),
  background: "#0F0E1A",
  cardBackground: "#1A1828",
  surface: "#242238",
  text: "#F1F0FA",
  textSecondary: "#A7A4C2",
  border: "#2C2A42",
  muted: "#5E5B7A",
  morning: "#FFBE5C",
  afternoon: "#FF8D9A",
  night: "#8B7CFF",
  hero: ["#3D2FB0", "#6A3FD0"],
  button: ["#6655F0", "#8A5CF5"],
};

export const getThemeColors = (mode: ThemeMode): ThemeColors =>
  mode === "dark" ? darkColors : lightColors;

// Soft elevation for cards, tinted by the brand instead of plain black.
export const cardElevation = (mode: ThemeMode) => ({
  shadowColor: getThemeColors(mode).hero[1],
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: mode === "dark" ? 0.35 : 0.12,
  shadowRadius: 16,
  elevation: 3,
});

// Hero gradient shared by the home hero, welcome and profile headers.
export const heroGradient = (mode: ThemeMode) => getThemeColors(mode).hero;

// Soft tinted background behind a colored icon (hex + alpha).
export const tint = (hex: string, alpha = 0.15) =>
  hex + Math.round(alpha * 255).toString(16).padStart(2, "0");
