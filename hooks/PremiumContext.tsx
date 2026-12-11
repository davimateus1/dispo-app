import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { Platform } from "react-native";
import Purchases, { type CustomerInfo, type PurchasesPackage } from "react-native-purchases";
import { useAuth } from "@/hooks/AuthContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { track } from "@/services/telemetry";

// Dispo+ via RevenueCat. Without a key the whole system is off: nothing is gated
// and no paywall is shown, so the app can ship before monetization is set up.
const API_KEY = Platform.select({
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY,
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY,
});
export const ENTITLEMENT = "plus";

// Dev-only preview of the monetized app (no store, no RevenueCat): see how free
// and paying users experience it before turning Dispo+ on. Never active in release builds.
export type PremiumPreview = "off" | "free" | "plus";
const PREVIEW_KEY = "@dispo_premium_preview";
const MOCK_PACKAGES = [
  {
    identifier: "$rc_annual",
    packageType: "ANNUAL",
    product: { priceString: "R$ 59,90", defaultOption: { freePhase: { billingPeriod: { unit: "DAY", value: 7 } } } },
  },
  { identifier: "$rc_monthly", packageType: "MONTHLY", product: { priceString: "R$ 9,90" } },
] as unknown as PurchasesPackage[];

type Premium = {
  enabled: boolean; // monetization configured
  isPremium: boolean; // true when enabled is false: everything stays free
  packages: PurchasesPackage[];
  purchase: (p: PurchasesPackage) => Promise<boolean>;
  restore: () => Promise<boolean>;
  preview?: PremiumPreview; // dev builds only
  setPreview?: (p: PremiumPreview) => void;
};

const PremiumContext = createContext<Premium>({
  enabled: false,
  isPremium: true,
  packages: [],
  purchase: async () => false,
  restore: async () => false,
});

const active = (info: CustomerInfo) => !!info.entitlements.active[ENTITLEMENT];

export function PremiumProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [enabled, setEnabled] = useState(false); // only once configure succeeded
  const [isPremium, setIsPremium] = useState(false);
  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [preview, setPreviewState] = useState<PremiumPreview>("off");

  useEffect(() => {
    if (!__DEV__) return;
    AsyncStorage.getItem(PREVIEW_KEY).then((v) => v && setPreviewState(v as PremiumPreview)).catch(() => {});
  }, []);
  const setPreview = (p: PremiumPreview) => {
    setPreviewState(p);
    AsyncStorage.setItem(PREVIEW_KEY, p).catch(() => {});
  };

  useEffect(() => {
    if (!API_KEY) return;
    try {
      Purchases.configure({ apiKey: API_KEY });
    } catch (e) {
      // e.g. a store key inside Expo Go: stay free instead of crashing the app.
      console.warn("RevenueCat disabled:", e);
      return;
    }
    setEnabled(true);
    Purchases.addCustomerInfoUpdateListener((info) => setIsPremium(active(info)));
    Purchases.getOfferings()
      .then((o) => setPackages(o.current?.availablePackages ?? []))
      .catch((e) => console.warn("RevenueCat offerings:", e));
  }, []);

  // The subscription follows the Firebase account, not the device.
  useEffect(() => {
    if (!enabled) return;
    // logOut on an anonymous user (fresh start, signed out) is an SDK error: skip it.
    (user
      ? Purchases.logIn(user.uid).then((r) => r.customerInfo)
      : Purchases.isAnonymous().then((anon) => (anon ? null : Purchases.logOut())).catch(() => null))
      .then((info) => setIsPremium(info ? active(info) : false))
      .catch((e) => console.warn("RevenueCat login:", e));
  }, [user?.uid, enabled]);

  const purchase = useCallback(async (p: PurchasesPackage) => {
    try {
      track("purchase_start", { plan: p.packageType });
      const { customerInfo } = await Purchases.purchasePackage(p);
      setIsPremium(active(customerInfo));
      if (active(customerInfo)) track("purchase_success", { plan: p.packageType });
      return active(customerInfo);
    } catch (e: any) {
      if (!e?.userCancelled) throw e;
      track("purchase_cancel", { plan: p.packageType });
      return false;
    }
  }, []);

  const restore = useCallback(async () => {
    const info = await Purchases.restorePurchases();
    setIsPremium(active(info));
    return active(info);
  }, []);

  const real = enabled
    ? { enabled: true, isPremium, packages, purchase, restore }
    : { enabled: false, isPremium: true, packages: [], purchase, restore };
  const value: Premium =
    __DEV__ && preview !== "off"
      ? {
          enabled: true,
          isPremium: preview === "plus",
          packages: MOCK_PACKAGES,
          // Simulated purchase: flips to subscriber so the whole flow can be walked through.
          purchase: async () => (setPreview("plus"), true),
          restore: async () => preview === "plus",
          preview,
          setPreview,
        }
      : { ...real, ...(__DEV__ && { preview, setPreview }) };
  return <PremiumContext.Provider value={value}>{children}</PremiumContext.Provider>;
}

export const usePremium = () => useContext(PremiumContext);
