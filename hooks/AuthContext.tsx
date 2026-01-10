import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { User } from "firebase/auth";
import { AuthService } from "@/services/auth";
import { auth } from "@/firebase/config";

interface AuthContextData {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const isLoggingOut = useRef(false);

  useEffect(() => {
    let isSubscribed = true;
    let onAuthUnsubscribe: (() => void) | null = null;

    const initAuth = async () => {
      try {
        const storedUser = await AuthService.getStoredUser();

        if (storedUser && isSubscribed) {
          setUser({
            uid: storedUser.uid,
            email: storedUser.email,
            displayName: storedUser.displayName,
          } as any);
        }

        await new Promise((resolve) => setTimeout(resolve, 1000));

        onAuthUnsubscribe = AuthService.onAuthStateChange((firebaseUser) => {
          if (isSubscribed) {
            if (firebaseUser) {
              setUser(firebaseUser);
              setLoading(false);
            } else {
              if (isLoggingOut.current) {
                setUser(null);
                isLoggingOut.current = false;
                setLoading(false);
                return;
              }

              AuthService.getStoredUser().then((currentStoredUser) => {
                if (currentStoredUser && isSubscribed) {
                  setUser({
                    uid: currentStoredUser.uid,
                    email: currentStoredUser.email,
                    displayName: currentStoredUser.displayName,
                  } as any);
                } else {
                  setUser(null);
                }
                setLoading(false);
              });
            }
          }
        });
      } catch (error) {
        console.error("❌ Erro ao inicializar auth:", error);
        setLoading(false);
      }
    };

    initAuth();

    return () => {
      isSubscribed = false;
      if (onAuthUnsubscribe) {
        onAuthUnsubscribe();
      }
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    try {
      await AuthService.login({ email, password });
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (name: string, email: string, password: string) => {
    setLoading(true);
    try {
      await AuthService.register({ name, email, password });
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    isLoggingOut.current = true;

    setLoading(true);
    setUser(null);

    try {
      await AuthService.logout();
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
