import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { hasNativeModule } from "@/utils/nativeModule";

// What the home-screen widget shows. Written by the app, read by the widget even
// when the app is closed, so the labels are stored already translated.
export interface WidgetSnapshot {
  streak: number;
  date: string; // day the periods refer to
  periods: string[]; // logged today: "morning" | "afternoon" | "night"
  tierId: string;
  labels: { days: string; cta: string; done: string; morning: string; afternoon: string; night: string };
}

const KEY = "@dispo_widget";
export const WIDGET_NAME = "Streak";

export async function loadSnapshot(): Promise<WidgetSnapshot | null> {
  try {
    return JSON.parse((await AsyncStorage.getItem(KEY)) ?? "null");
  } catch {
    return null;
  }
}

/** Saves the snapshot and redraws any placed widget (Android builds only). */
export async function publishSnapshot(s: WidgetSnapshot) {
  await AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {});
  if (Platform.OS !== "android" || !hasNativeModule("AndroidWidget")) return;
  const [{ requestWidgetUpdate }, { StreakWidget }] = await Promise.all([
    import("react-native-android-widget"),
    import("./StreakWidget"),
  ]);
  await requestWidgetUpdate({ widgetName: WIDGET_NAME, renderWidget: () => StreakWidget({ snapshot: s }) }).catch(() => {});
}
