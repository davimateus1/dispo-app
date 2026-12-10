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

  // Android home-screen widget: streak + today's periods (widgets/StreakWidget.tsx).
  plugins.push([
    "react-native-android-widget",
    {
      widgets: [
        {
          name: "Streak",
          label: "Dispo",
          description: "Sua ofensiva e os registros de hoje",
          minWidth: "250dp",
          minHeight: "110dp",
          targetCellWidth: 4,
          targetCellHeight: 2,
          resizeMode: "horizontal|vertical",
          previewImage: "./assets/widget-preview.png",
          updatePeriodMillis: 1800000, // also redrawn by the app whenever data changes
        },
      ],
    },
  ]);

  // React Native Firebase (App Check) needs the native Firebase config files.
  // Provide them as EAS file secrets or local files; without them the app
  // still builds and simply runs without App Check.
  const googleServicesFile = process.env.GOOGLE_SERVICES_JSON;
  const googleServiceInfoPlist = process.env.GOOGLE_SERVICE_INFO_PLIST;
  const nativeFirebase = !!(googleServicesFile || googleServiceInfoPlist);
  if (nativeFirebase) {
    plugins.push("@react-native-firebase/app", "@react-native-firebase/app-check");
    plugins.push(["expo-build-properties", { ios: { useFrameworks: "static" } }]);
  }

  // Sentry: uploads source maps at build time when org/project are set.
  if (process.env.SENTRY_ORG && process.env.SENTRY_PROJECT) {
    plugins.push([
      "@sentry/react-native/expo",
      { organization: process.env.SENTRY_ORG, project: process.env.SENTRY_PROJECT },
    ]);
  }

  return {
    ...config,
    name: config.name ?? "Dispo",
    slug: config.slug ?? "dispo",
    ios: {
      ...config.ios,
      usesAppleSignIn: true,
      ...(googleServiceInfoPlist && { googleServicesFile: googleServiceInfoPlist }),
    },
    android: {
      ...config.android,
      ...(googleServicesFile && { googleServicesFile }),
    },
    plugins,
  };
};
