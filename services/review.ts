import AsyncStorage from "@react-native-async-storage/async-storage";
import { requireOptionalNativeModule } from "expo";
import { track } from "@/services/telemetry";

const KEY = "@dispo_review_asked";

/** Google Play in-app review, asked at most once per install (Play also rate-limits it). */
export async function askForReview() {
  if (!requireOptionalNativeModule("ExpoStoreReview")) return; // builds before 2.0.1
  try {
    if (await AsyncStorage.getItem(KEY)) return;
    const StoreReview = require("expo-store-review");
    if (!(await StoreReview.hasAction())) return;
    await AsyncStorage.setItem(KEY, "1");
    track("review_prompt");
    await StoreReview.requestReview();
  } catch (e) {
    console.warn("Store review:", e);
  }
}
