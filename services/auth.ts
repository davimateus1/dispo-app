import { Platform } from "react-native";
import Constants from "expo-constants";
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
  getAdditionalUserInfo,
  GoogleAuthProvider,
  OAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  User,
  UserCredential,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, firestore } from "@/firebase/config";
import i18n from "@/config/i18n";
import { hasNativeModule } from "@/utils/nativeModule";

// Bump together with common.terms.date in locales when the terms text changes.
export const TERMS_VERSION = "2026-12-10";

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export type SocialResult = { user: User; isNewUser: boolean } | null; // null = cancelled

// Native sign-in modules don't exist in Expo Go; only offer them when they're in the binary.
const isExpoGo = Constants.executionEnvironment === "storeClient";
const hasGoogleNative = hasNativeModule("RNGoogleSignin");
const googleWebClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
const googleIosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

/** LGPD: keep proof of when and which version of the terms was accepted. */
async function recordConsent(uid: string) {
  await setDoc(
    doc(firestore, "users", uid),
    { termsVersion: TERMS_VERSION, termsAcceptedAt: serverTimestamp() },
    { merge: true }
  );
}

/** Social sign-in accepts the terms by continuing; record it once. */
async function ensureConsent(uid: string) {
  const snap = await getDoc(doc(firestore, "users", uid));
  if (!snap.exists() || !snap.data()?.termsVersion) await recordConsent(uid);
}

export class AuthService {
  static readonly googleAvailable = hasGoogleNative && !!googleWebClientId;

  static async appleAvailable(): Promise<boolean> {
    if (isExpoGo || Platform.OS !== "ios") return false;
    const AppleAuthentication = await import("expo-apple-authentication");
    return AppleAuthentication.isAvailableAsync();
  }

  static async register({ name, email, password }: RegisterData): Promise<UserCredential> {
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName: name });
      await recordConsent(credential.user.uid);
      return credential;
    } catch (error: any) {
      throw this.handleAuthError(error);
    }
  }

  static async login({ email, password }: LoginData): Promise<UserCredential> {
    try {
      return await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      throw this.handleAuthError(error);
    }
  }

  static async resetPassword(email: string): Promise<void> {
    try {
      auth.languageCode = i18n.language;
      await sendPasswordResetEmail(auth, email);
    } catch (error: any) {
      // Don't reveal whether an account exists for this email.
      if (error?.code === "auth/user-not-found") return;
      throw this.handleAuthError(error);
    }
  }

  static async signInWithGoogle(): Promise<SocialResult> {
    const { GoogleSignin, isSuccessResponse, isErrorWithCode, statusCodes } = await import(
      "@react-native-google-signin/google-signin"
    );
    try {
      GoogleSignin.configure({ webClientId: googleWebClientId, iosClientId: googleIosClientId });
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const response = await GoogleSignin.signIn();
      if (!isSuccessResponse(response) || !response.data.idToken) return null;

      const result = await signInWithCredential(
        auth,
        GoogleAuthProvider.credential(response.data.idToken)
      );
      await ensureConsent(result.user.uid);
      return { user: result.user, isNewUser: !!getAdditionalUserInfo(result)?.isNewUser };
    } catch (error: any) {
      if (isErrorWithCode(error) && error.code === statusCodes.IN_PROGRESS) return null;
      throw this.handleAuthError(error);
    }
  }

  /** How the current user signs in: decides how to confirm identity before deleting the account. */
  static signInMethod(): "password" | "google" | "apple" | null {
    const ids = auth.currentUser?.providerData.map((p) => p.providerId) ?? [];
    if (ids.includes("password")) return "password";
    if (ids.includes("google.com")) return "google";
    if (ids.includes("apple.com")) return "apple";
    return null;
  }

  /**
   * Confirms the user's identity again (Firebase requires a recent sign-in to delete an account).
   * Returns false if the user cancelled. Throws with a translated message on a wrong password etc.
   */
  static async reauthenticate(password?: string): Promise<boolean> {
    const user = auth.currentUser;
    if (!user) return false;
    try {
      const method = this.signInMethod();
      if (method === "password") {
        if (!password || !user.email) return false;
        await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));
        return true;
      }
      if (method === "google") {
        const { GoogleSignin, isSuccessResponse } = await import("@react-native-google-signin/google-signin");
        GoogleSignin.configure({ webClientId: googleWebClientId, iosClientId: googleIosClientId });
        const response = await GoogleSignin.signIn();
        if (!isSuccessResponse(response) || !response.data.idToken) return false;
        await reauthenticateWithCredential(user, GoogleAuthProvider.credential(response.data.idToken));
        return true;
      }
      if (method === "apple") {
        const AppleAuthentication = await import("expo-apple-authentication");
        const Crypto = await import("expo-crypto");
        const rawNonce = Crypto.randomUUID();
        const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce);
        const apple = await AppleAuthentication.signInAsync({ nonce: hashedNonce });
        if (!apple.identityToken) return false;
        await reauthenticateWithCredential(
          user,
          new OAuthProvider("apple.com").credential({ idToken: apple.identityToken, rawNonce })
        );
        return true;
      }
      return false;
    } catch (error: any) {
      if (error?.code === "ERR_REQUEST_CANCELED" || error?.code === "SIGN_IN_CANCELLED" || error?.code === "-5") return false;
      throw this.handleAuthError(error);
    }
  }

  static async signInWithApple(): Promise<SocialResult> {
    const AppleAuthentication = await import("expo-apple-authentication");
    const Crypto = await import("expo-crypto");
    try {
      // The nonce ties Apple's token to this request (replay protection).
      const rawNonce = Crypto.randomUUID();
      const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce);
      const apple = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
        nonce: hashedNonce,
      });
      if (!apple.identityToken) return null;

      const result = await signInWithCredential(
        auth,
        new OAuthProvider("apple.com").credential({ idToken: apple.identityToken, rawNonce })
      );
      // Apple only sends the name on the very first sign-in.
      const name = [apple.fullName?.givenName, apple.fullName?.familyName].filter(Boolean).join(" ");
      if (name && !result.user.displayName) await updateProfile(result.user, { displayName: name });
      await ensureConsent(result.user.uid);
      return { user: result.user, isNewUser: !!getAdditionalUserInfo(result)?.isNewUser };
    } catch (error: any) {
      if (error?.code === "ERR_REQUEST_CANCELED") return null;
      throw this.handleAuthError(error);
    }
  }

  static async logout(): Promise<void> {
    try {
      if (this.googleAvailable) {
        const { GoogleSignin } = await import("@react-native-google-signin/google-signin");
        await GoogleSignin.signOut().catch(() => {});
      }
      await signOut(auth);
    } catch (error: any) {
      throw this.handleAuthError(error);
    }
  }

  /** True when the signed-in user accepted an older version of the terms. */
  static async needsTermsUpdate(): Promise<boolean> {
    const user = auth.currentUser;
    if (!user) return false;
    const snap = await getDoc(doc(firestore, "users", user.uid));
    const accepted = snap.data()?.termsVersion;
    return !!accepted && accepted < TERMS_VERSION;
  }

  static async acceptCurrentTerms(): Promise<void> {
    if (auth.currentUser) await recordConsent(auth.currentUser.uid);
  }

  static getCurrentUser(): User | null {
    return auth.currentUser;
  }

  static onAuthStateChange(callback: (user: User | null) => void): () => void {
    return onAuthStateChanged(auth, callback);
  }

  /** Firebase error code -> translated, user-facing message. */
  private static handleAuthError(error: any): Error {
    const code = String(error?.code ?? "").replace("auth/", "");
    const key = `auth.errors.${code}`;
    return new Error(i18n.exists(key) ? i18n.t(key) : i18n.t("auth.errors.default"));
  }
}
