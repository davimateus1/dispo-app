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
  primary: "#0F4C5C",
  primaryDark: "#0B3A45",
  onPrimary: "#FFFFFF",

  background: "#F6F8F7",
  cardBackground: "#FFFFFF",
  surface: "#EEF2F1",

  text: "#1F2933",
  textSecondary: "#4A5D73",
  border: "#D1D5D3",

  success: "#5FA777",
  warning: "#C2A14D",
  error: "#B5655D",
  muted: "#9AA5B1",

  chart: {
    green: "#5FA777",
    darkGreen: "#3F7F5C",
    gradient: ["#5FA777", "#4E9670", "#3F7F5C"],
  },
};

export const darkColors: ThemeColors = {
  primary: "#2F7C8C",
  primaryDark: "#0F4C5C",
  onPrimary: "#E6F2F3",

  background: "#0E1F23",
  cardBackground: "#142B30",
  surface: "#1B3A40",

  text: "#FFFFFF",
  textSecondary: "#9FB4BC",
  border: "#244B52",

  success: "#5FA777",
  warning: "#C2A14D",
  error: "#B5655D",
  muted: "#4A6A72",

  chart: {
    green: "#5FA777",
    darkGreen: "#3F7F5C",
    gradient: ["#5FA777", "#4E9670", "#3F7F5C"],
  },
};

export const getThemeColors = (mode: ThemeMode): ThemeColors =>
  mode === "dark" ? darkColors : lightColors;
