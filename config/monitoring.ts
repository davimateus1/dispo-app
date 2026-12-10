import * as Sentry from "@sentry/react-native";

// Crash and error reporting. Off unless EXPO_PUBLIC_SENTRY_DSN is set.
// Privacy: no default PII, no user id/email, no replays; only stack traces
// and device/app metadata (disclosed in the privacy policy, section 10).
const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN;

export const monitoringEnabled = !!dsn;

if (dsn) {
  Sentry.init({
    dsn,
    sendDefaultPii: false,
    environment: __DEV__ ? "development" : "production",
    tracesSampleRate: __DEV__ ? 0 : 0.1,
    enabled: !__DEV__,
  });
}

/** Wrap the root component so render crashes are reported. */
export const withMonitoring = (Component: () => React.JSX.Element) =>
  dsn ? Sentry.wrap(Component) : Component;
