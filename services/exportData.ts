import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { FirestoreService } from "@/services/firestore";

// Firestore Timestamps -> ISO strings so the file is readable anywhere.
const replacer = (_key: string, value: any) =>
  value && typeof value === "object" && typeof value.toDate === "function"
    ? value.toDate().toISOString()
    : value;

/** Writes the user's data to a JSON file and opens the system share sheet. */
export async function exportUserData(): Promise<void> {
  const data = await FirestoreService.exportUserData();
  const file = new File(Paths.cache, `dispo-export-${new Date().toISOString().slice(0, 10)}.json`);
  if (file.exists) file.delete();
  file.create();
  await file.write(JSON.stringify(data, replacer, 2));
  await Sharing.shareAsync(file.uri, { mimeType: "application/json", dialogTitle: "Dispo" });
}
