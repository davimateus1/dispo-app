// Turns Dispo+ on: saves the RevenueCat public SDK key in .env and in every EAS environment.
// Usage: yarn plus:key goog_xxxxxxxx   (Android, from RevenueCat > Project > API keys)
//        yarn plus:key appl_xxxxxxxx   (iOS)
//        yarn plus:key test_xxxxxxxx   (RevenueCat Test Store, works in Expo Go)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";

const key = (process.argv[2] ?? "").trim();
const name = key.startsWith("appl_")
  ? "EXPO_PUBLIC_REVENUECAT_IOS_KEY"
  : key.startsWith("goog_") || key.startsWith("test_")
  ? "EXPO_PUBLIC_REVENUECAT_ANDROID_KEY"
  : null;

if (!name) {
  console.error("Cole a chave pública do RevenueCat (começa com goog_, appl_ ou test_).\nEx.: yarn plus:key goog_AbC123");
  process.exit(1);
}

// .env (local runs)
const env = existsSync(".env") ? readFileSync(".env", "utf8") : "";
const line = `${name}=${key}`;
const next = new RegExp(`^${name}=.*$`, "m").test(env)
  ? env.replace(new RegExp(`^${name}=.*$`, "m"), line)
  : `${env.trimEnd()}\n${line}\n`.trimStart();
writeFileSync(".env", next);
console.log(`✓ .env: ${name}`);

// EAS (builds). The SDK key is public by design (it ships in the app), so plain text is fine.
for (const environment of ["development", "preview", "production"]) {
  execSync(
    `npx eas-cli@latest env:create --environment ${environment} --name ${name} --value ${key} --visibility plaintext --non-interactive --force`,
    { stdio: "inherit" }
  );
}
console.log("\nDispo+ ligado. Gere um build novo (yarn build:preview ou yarn build:prod_android) para valer no app.");
