import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  User,
  UserCredential,
} from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { auth } from "@/firebase/config";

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

        // Salva credenciais em AsyncStorage para persistência
        await AsyncStorage.setItem(
          "@dispo_auth_user",
          JSON.stringify({
            uid: userCredential.user.uid,
            email: userCredential.user.email,
            displayName: name,
          })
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

      // Salva credenciais em AsyncStorage para persistência
      await AsyncStorage.setItem(
        "@dispo_auth_user",
        JSON.stringify({
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          displayName: userCredential.user.displayName,
        })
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
      // Remove dados salvos em AsyncStorage
      await AsyncStorage.removeItem("@dispo_auth_user");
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
   * Restaura dados do usuário do AsyncStorage
   */
  static async getStoredUser(): Promise<any | null> {
    try {
      const stored = await AsyncStorage.getItem("@dispo_auth_user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }

  /**
   * Restaura autenticação a partir do token salvo
   * Chamado na inicialização para recuperar sessão persistida
   */
  static async restoreSession(): Promise<User | null> {
    try {
      const stored = await AsyncStorage.getItem("@dispo_auth_user");
      if (!stored) return null;

      const userData = JSON.parse(stored);

      // Se Firebase já tem usuário, retorna
      const currentUser = auth.currentUser;
      if (currentUser && currentUser.uid === userData.uid) {
        return currentUser;
      }

      // Caso contrário, tenta reautenticar com Firebase
      // Por enquanto, apenas retorna o usuário armazenado como "virtual"
      // Numa próxima melhoria, poderíamos usar refresh tokens
      return currentUser || null;
    } catch (error) {
      console.error("Erro ao restaurar sessão:", error);
      return null;
    }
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
