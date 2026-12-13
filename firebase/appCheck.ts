import { hasNativeModule } from "@/utils/nativeModule";
import type { FirebaseApp } from "firebase/app";
import { CustomProvider, initializeAppCheck } from "firebase/app-check";

/**
 * App Check: proves requests come from the genuine Dispo app, so nobody can
 * spend the Gemini/Firestore quota with the (public) Firebase config.
 *
 * The web SDK has no native attestation on React Native, so the token is
 * minted by @react-native-firebase/app-check (Play Integrity / App Attest)
 * and handed to the web SDK through a CustomProvider.
 *
 * Runs only in native builds that ship google-services.json /
 * GoogleService-Info.plist (see app.config.ts). Expo Go is skipped.
 */
export async function setupAppCheck(app: FirebaseApp) {
  if (!hasNativeModule("RNFBAppCheckModule") || process.env.EXPO_PUBLIC_APP_CHECK !== "on") return;

  try {
    const native = require("@react-native-firebase/app-check");
    const provider = new native.ReactNativeFirebaseAppCheckProvider();
    provider.configure({
      android: {
        provider: __DEV__ ? "debug" : "playIntegrity",
        debugToken: process.env.EXPO_PUBLIC_APP_CHECK_DEBUG_TOKEN,
      },
      apple: {
        provider: __DEV__ ? "debug" : "appAttestWithDeviceCheckFallback",
        debugToken: process.env.EXPO_PUBLIC_APP_CHECK_DEBUG_TOKEN,
      },
    });
    const appCheck = await native.initializeAppCheck(undefined, {
      provider,
      isTokenAutoRefreshEnabled: true,
    });

    initializeAppCheck(app, {
      provider: new CustomProvider({
        getToken: async () => {
          const { token } = await native.getToken(appCheck);
          // The native SDK may return a cached token, but only with more than 5 min left. Keep it
          // for less than that and ask again (cheap: native caches and renews it), otherwise the
          // app would send expired tokens.
          return { token, expireTimeMillis: Date.now() + 4 * 60 * 1000 };
        },
      }),
      isTokenAutoRefreshEnabled: false, // native already does it
    });
  } catch (error) {
    console.warn("App Check not initialized:", error);
  }
}
