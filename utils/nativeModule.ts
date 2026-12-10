import { NativeModules, TurboModuleRegistry } from "react-native";

/**
 * Whether a native module is compiled into this binary. Safer than guessing the
 * environment (Expo Go, dev build, config files present or not): feature-detect it.
 */
export const hasNativeModule = (name: string) =>
  TurboModuleRegistry.get(name) != null || NativeModules[name] != null;
