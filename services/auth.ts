import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  User,
  UserCredential,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, firestore } from "@/firebase/config";

// Bump together with common.terms.date in locales when the terms text changes.
export const TERMS_VERSION = "2026-12-09";

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export class AuthService {
  /**
   * Registra um novo usuário
   */
  static async register({
    name,
    email,
    password,
  }: RegisterData): Promise<UserCredential> {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      if (userCredential.user) {
        await updateProfile(userCredential.user, {
          displayName: name,
        });
        // LGPD: keep proof of when and which version of the terms was accepted.
        await setDoc(
          doc(firestore, "users", userCredential.user.uid),
          { termsVersion: TERMS_VERSION, termsAcceptedAt: serverTimestamp() },
          { merge: true }
        );
      }

      return userCredential;
    } catch (error: any) {
      throw this.handleAuthError(error);
    }
  }

  /**
   * Faz login do usuário
   */
  static async login({ email, password }: LoginData): Promise<UserCredential> {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      return userCredential;
    } catch (error: any) {
      throw this.handleAuthError(error);
    }
  }

  /**
   * Faz logout do usuário
   */
  static async logout(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error: any) {
      throw new Error("Erro ao fazer logout. Tente novamente.");
    }
  }

  /**
   * Retorna o usuário atualmente autenticado
   */
  static getCurrentUser(): User | null {
    return auth.currentUser;
  }

  /**
   * Observa mudanças no estado de autenticação
   */
  static onAuthStateChange(callback: (user: User | null) => void): () => void {
    return onAuthStateChanged(auth, callback);
  }

  /**
   * Trata erros de autenticação do Firebase
   */
  private static handleAuthError(error: any): Error {
    let message = "Erro ao processar a solicitação.";

    switch (error.code) {
      case "auth/email-already-in-use":
        message = "Este e-mail já está em uso.";
        break;
      case "auth/invalid-email":
        message = "E-mail inválido.";
        break;
      case "auth/operation-not-allowed":
        message = "Operação não permitida.";
        break;
      case "auth/weak-password":
        message = "A senha deve ter pelo menos 6 caracteres.";
        break;
      case "auth/user-disabled":
        message = "Esta conta foi desativada.";
        break;
      case "auth/user-not-found":
        message = "Usuário não encontrado.";
        break;
      case "auth/wrong-password":
        message = "Senha incorreta.";
        break;
      case "auth/invalid-credential":
        message = "Credenciais inválidas.";
        break;
      case "auth/network-request-failed":
        message = "Erro de conexão. Verifique sua internet.";
        break;
      case "auth/too-many-requests":
        message = "Muitas tentativas. Tente novamente mais tarde.";
        break;
      default:
        message = error.message || "Erro desconhecido.";
    }

    return new Error(message);
  }
}
