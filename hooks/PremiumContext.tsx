import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { Platform } from "react-native";
import Purchases, { type CustomerInfo, type PurchasesPackage } from "react-native-purchases";
import { useAuth } from "@/hooks/AuthContext";

// Dispo+ via RevenueCat. Without a key the whole system is off: nothing is gated
// and no paywall is shown, so the app can ship before monetization is set up.
const API_KEY = Platform.select({
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY,
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY,
});
export const ENTITLEMENT = "plus";

type Premium = {
  enabled: boolean; // monetization configured
  isPremium: boolean; // true when enabled is false: everything stays free
  packages: PurchasesPackage[];
  purchase: (p: PurchasesPackage) => Promise<boolean>;
  restore: () => Promise<boolean>;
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
    (user ? Purchases.logIn(user.uid).then((r) => r.customerInfo) : Purchases.logOut().catch(() => null))
      .then((info) => setIsPremium(info ? active(info) : false))
      .catch((e) => console.warn("RevenueCat login:", e));
  }, [user?.uid, enabled]);

  const purchase = useCallback(async (p: PurchasesPackage) => {
    try {
      const { customerInfo } = await Purchases.purchasePackage(p);
      setIsPremium(active(customerInfo));
      return active(customerInfo);
    } catch (e: any) {
      if (!e?.userCancelled) throw e;
      return false;
    }
  }, []);

  const restore = useCallback(async () => {
    const info = await Purchases.restorePurchases();
    setIsPremium(active(info));
    return active(info);
  }, []);

  const value = enabled
    ? { enabled: true, isPremium, packages, purchase, restore }
    : { enabled: false, isPremium: true, packages: [], purchase, restore };
  return <PremiumContext.Provider value={value}>{children}</PremiumContext.Provider>;
}

export const usePremium = () => useContext(PremiumContext);
