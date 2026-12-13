import AsyncStorage from "@react-native-async-storage/async-storage";
import { hasNativeModule } from "@/utils/nativeModule";

// Usage analytics + crash reports (Firebase Analytics / Crashlytics).
// Privacy rules (privacy policy, sections 2 and 10):
// - never send energy scores, notes, chat text, name or email: only screen names and action names;
// - no advertising ID (blocked in app.config.ts, ad signals off in firebase.json);
// - the user can turn it off in Profile; the choice is applied before anything is sent.
// No-op in Expo Go or builds without the native Firebase config.

const OFF_KEY = "@dispo_telemetry_off";
const available = hasNativeModule("RNFBAnalyticsModule") && hasNativeModule("RNFBCrashlyticsModule");
let enabled = false;

const analytics = () => require("@react-native-firebase/analytics");
const crashlytics = () => require("@react-native-firebase/crashlytics");

async function apply(on: boolean) {
  // Dev builds stay silent unless EXPO_PUBLIC_TELEMETRY_DEBUG=on (to check events in DebugView).
  enabled = on && available && (!__DEV__ || process.env.EXPO_PUBLIC_TELEMETRY_DEBUG === "on");
  if (!available) return;
  try {
    const a = analytics();
    const c = crashlytics();
    await a.setAnalyticsCollectionEnabled(a.getAnalytics(), enabled);
    await c.setCrashlyticsCollectionEnabled(c.getCrashlytics(), enabled);
  } catch (e) {
    console.warn("Telemetry:", e);
  }
}

/** Call once at startup: restores the user's choice (on by default). */
export async function initTelemetry() {
  const off = await AsyncStorage.getItem(OFF_KEY).catch(() => null);
  await apply(off !== "1");
}

export async function isTelemetryOn() {
  return (await AsyncStorage.getItem(OFF_KEY).catch(() => null)) !== "1";
}

export async function setTelemetryOn(on: boolean) {
  await AsyncStorage.setItem(OFF_KEY, on ? "0" : "1").catch(() => {});
  await apply(on);
}

type Params = Record<string, string | number | boolean>;

/** Product event. Params must never carry personal or health content. */
export function track(name: string, params?: Params) {
  if (!enabled) return;
  const a = analytics();
  a.logEvent(a.getAnalytics(), name, params).catch(() => {});
}

export function trackScreen(path: string) {
  if (!enabled) return;
  const a = analytics();
  const screen = path === "/" ? "home" : path.replace(/^\//, "").replace(/\//g, "_");
  a.logScreenView(a.getAnalytics(), { screen_name: screen, screen_class: screen }).catch(() => {});
}
