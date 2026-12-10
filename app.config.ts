import type { ConfigContext, ExpoConfig } from "expo/config";

// Extends app.json with values that come from the environment (.env / EAS secrets).
// See .env.example for every variable.
export default ({ config }: ConfigContext): ExpoConfig => {
  const plugins = (config.plugins ?? []).filter(
    (p) => (Array.isArray(p) ? p[0] : p) !== "@react-native-google-signin/google-signin"
  );

  // Google Sign-In: iOS needs the reversed iOS client id as a URL scheme.
  const iosUrlScheme = process.env.GOOGLE_IOS_URL_SCHEME;
  plugins.push(
    iosUrlScheme
      ? ["@react-native-google-signin/google-signin", { iosUrlScheme }]
      : "@react-native-google-signin/google-signin"
  );
  plugins.push("expo-apple-authentication");

  return {
    ...config,
    name: config.name ?? "Dispo",
    slug: config.slug ?? "dispo",
    ios: { ...config.ios, usesAppleSignIn: true },
    plugins,
  };
};
