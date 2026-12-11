// Native Firebase (App Check, Analytics, Crashlytics) needs google-services.json / GoogleService-Info.plist.
// Without them app.config.ts skips its plugins, so the native modules must not be linked either:
// otherwise they try to start a FirebaseApp that was never configured and the app crashes on launch.
const off = (enabled) => (enabled ? undefined : null);
const android = off(!!process.env.GOOGLE_SERVICES_JSON);
const ios = off(!!process.env.GOOGLE_SERVICE_INFO_PLIST);

module.exports = {
  dependencies: Object.fromEntries(
    ["@react-native-firebase/app", "@react-native-firebase/app-check", "@react-native-firebase/analytics", "@react-native-firebase/crashlytics"].map((name) => [
      name,
      { platforms: { ...(android === null && { android: null }), ...(ios === null && { ios: null }) } },
    ])
  ),
};
