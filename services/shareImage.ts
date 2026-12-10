import type { ComponentRef, RefObject } from "react";
import type { View } from "react-native";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";

/** Snapshot a view to PNG and open the system share sheet. */
export async function shareView(ref: RefObject<ComponentRef<typeof View> | null>, dialogTitle: string) {
  if (!ref.current) return;
  try {
    const uri = await captureRef(ref, { format: "png", quality: 1, result: "tmpfile" });
    await Sharing.shareAsync(uri, { mimeType: "image/png", dialogTitle, UTI: "public.png" });
  } catch (e) {
    console.warn("share failed:", e); // user cancelled or no share target
  }
}
