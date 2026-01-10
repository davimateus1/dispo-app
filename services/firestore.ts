import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  orderBy,
  deleteDoc,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { firestore } from "@/firebase/config";
import { AuthService } from "./auth";
import type {
  EnergyEntry,
  HabitChecklist,
  ReminderItem,
  ThemeMode,
  UserData,
  UserSettings,
} from "@/types";

const DEFAULT_SETTINGS: UserSettings = {
  energyGoal: 7,
  notificationsEnabled: true,
  morningTime: "08:00",
  afternoonTime: "14:00",
  nightTime: "20:00",
};

/**
 * Serviço de Storage usando Firebase Firestore
 * Todos os dados são salvos por usuário autenticado
 */
export const FirestoreService = {
  /**
   * Obtém o ID do usuário atual
   */
  getUserId(): string {
    const user = AuthService.getCurrentUser();
    if (!user) {
      throw new Error("Usuário não autenticado");
    }
    return user.uid;
  },

  /**
   * Salva um valor genérico (usado por outros serviços como notificações)
   */
  async saveValue(key: string, value: string): Promise<void> {
    const userId = this.getUserId();
    const docRef = doc(firestore, "users", userId, "data", key);
    await setDoc(docRef, {
      value,
      updatedAt: serverTimestamp(),
    });
  },

  /**
   * Obtém um valor genérico
   */
  async getValue(key: string): Promise<string | null> {
    try {
      const userId = this.getUserId();
      const docRef = doc(firestore, "users", userId, "data", key);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        return docSnap.data().value as string;
      }
      return null;
    } catch (error) {
      return null;
    }
  },

  /**
   * Salva dados do usuário
   */
  async saveUserData(userData: UserData): Promise<void> {
    const user = AuthService.getCurrentUser();
    if (!user) return;
    const userRef = doc(firestore, "users", user.uid);
    await setDoc(
      userRef,
      {
        ...userData,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  },

  /**
   * Obtém dados do usuário
   */
  async getUserData(): Promise<UserData | null> {
    try {
      const user = AuthService.getCurrentUser();
      if (!user) {
        return null;
      }
      const userRef = doc(firestore, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        return userSnap.data() as UserData;
      }
      return null;
    } catch (error) {
      return null;
    }
  },

  /**
   * Salva configurações do usuário
   */
  async saveUserSettings(settings: UserSettings): Promise<void> {
    const user = AuthService.getCurrentUser();
    if (!user) return;
    const settingsRef = doc(
      firestore,
      "users",
      user.uid,
      "settings",
      "preferences"
    );
    await setDoc(settingsRef, {
      ...settings,
      updatedAt: serverTimestamp(),
    });
  },

  /**
   * Obtém configurações do usuário
   */
  async getUserSettings(): Promise<UserSettings> {
    try {
      const user = AuthService.getCurrentUser();
      if (!user) return DEFAULT_SETTINGS;
      const settingsRef = doc(
        firestore,
        "users",
        user.uid,
        "settings",
        "preferences"
      );
      const settingsSnap = await getDoc(settingsRef);

      if (settingsSnap.exists()) {
        return settingsSnap.data() as UserSettings;
      }
      return DEFAULT_SETTINGS;
    } catch (error) {
      return DEFAULT_SETTINGS;
    }
  },

  /**
   * Salva uma entrada de energia
   */
  async saveEnergyEntry(entry: EnergyEntry): Promise<void> {
    // Salva em AsyncStorage primeiro (sempre disponível)
    try {
      const localData = await AsyncStorage.getItem("@dispo_energy_entries");
      const entries: EnergyEntry[] = localData ? JSON.parse(localData) : [];
      entries.push(entry);
      await AsyncStorage.setItem(
        "@dispo_energy_entries",
        JSON.stringify(entries)
      );
    } catch (error) {
      console.error("Erro ao salvar entry localmente:", error);
    }

    // Tenta salvar no Firestore se usuário autenticado
    const user = AuthService.getCurrentUser();
    if (user) {
      try {
        const entriesRef = collection(
          firestore,
          "users",
          user.uid,
          "energyEntries"
        );
        const { comment, ...rest } = entry;
        await addDoc(entriesRef, {
          ...rest,
          comment: comment ?? null,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        console.log("Erro ao salvar entry no Firestore:", error);
        // Já salvou localmente, então não falha
      }
    }
  },

  /**
   * Obtém todas as entradas de energia do usuário
   */
  async getEnergyEntries(): Promise<EnergyEntry[]> {
    try {
      const user = AuthService.getCurrentUser();

      if (!user) {
        // Se não há usuário autenticado, tenta AsyncStorage
        const localData = await AsyncStorage.getItem("@dispo_energy_entries");
        return localData ? JSON.parse(localData) : [];
      }

      const userId = user.uid;

      const entriesRef = collection(
        firestore,
        "users",
        userId,
        "energyEntries"
      );
      const q = query(entriesRef, orderBy("timestamp", "desc"));
      const querySnapshot = await getDocs(q);

      const entries: EnergyEntry[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        entries.push({
          id: doc.id,
          date: data.date,
          period: data.period,
          score: data.score,
          comment: data.comment,
          timestamp: data.timestamp,
        });
      });

      // Cache em AsyncStorage para acesso offline
      if (entries.length > 0) {
        await AsyncStorage.setItem(
          "@dispo_energy_entries",
          JSON.stringify(entries)
        );
      }

      return entries;
    } catch (error) {
      console.error("Erro ao carregar entries do Firestore:", error);
      // Fallback para AsyncStorage
      try {
        const localData = await AsyncStorage.getItem("@dispo_energy_entries");
        return localData ? JSON.parse(localData) : [];
      } catch {
        return [];
      }
    }
  },

  /**
   * Obtém checklist de hábitos de um dia específico
   */
  async getHabitChecklist(date: string): Promise<HabitChecklist> {
    try {
      const user = AuthService.getCurrentUser();
      if (!user) {
        return {
          date,
          hydration: false,
          mealQuality: false,
          movement: false,
          focusBlock: false,
        };
      }
      const habitRef = doc(firestore, "users", user.uid, "habits", date);
      const habitSnap = await getDoc(habitRef);

      if (habitSnap.exists()) {
        return habitSnap.data() as HabitChecklist;
      }

      return {
        date,
        hydration: false,
        mealQuality: false,
        movement: false,
        focusBlock: false,
      };
    } catch (error) {
      return {
        date,
        hydration: false,
        mealQuality: false,
        movement: false,
        focusBlock: false,
      };
    }
  },

  /**
   * Salva checklist de hábitos
   */
  async saveHabitChecklist(checklist: HabitChecklist): Promise<void> {
    const user = AuthService.getCurrentUser();
    if (!user) return;
    const habitRef = doc(
      firestore,
      "users",
      user.uid,
      "habits",
      checklist.date
    );
    await setDoc(habitRef, {
      ...checklist,
      updatedAt: serverTimestamp(),
    });
  },

  /**
   * Obtém lembretes do usuário
   */
  async getReminders(): Promise<ReminderItem[]> {
    try {
      const user = AuthService.getCurrentUser();
      if (!user) return [];
      const remindersRef = collection(
        firestore,
        "users",
        user.uid,
        "reminders"
      );
      const querySnapshot = await getDocs(remindersRef);

      const reminders: ReminderItem[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        reminders.push({
          id: doc.id,
          text: data.text,
          completed: data.completed,
        });
      });

      return reminders;
    } catch (error) {
      return [];
    }
  },

  /**
   * Salva lembretes do usuário
   */
  async saveReminders(reminders: ReminderItem[]): Promise<void> {
    const user = AuthService.getCurrentUser();
    if (!user) return;
    const remindersRef = collection(firestore, "users", user.uid, "reminders");

    // Limpa lembretes existentes e salva novos
    const querySnapshot = await getDocs(remindersRef);
    const deletePromises = querySnapshot.docs.map((doc) => deleteDoc(doc.ref));
    await Promise.all(deletePromises);

    // Salva novos lembretes
    const savePromises = reminders.map((reminder) =>
      addDoc(remindersRef, {
        text: reminder.text,
        completed: reminder.completed,
        createdAt: serverTimestamp(),
      })
    );
    await Promise.all(savePromises);
  },

  /**
   * Salva modo de tema
   */
  async saveThemeMode(mode: ThemeMode): Promise<void> {
    // Salvar em AsyncStorage para acesso rápido
    await AsyncStorage.setItem("@dispo_theme_mode", mode);

    // Tentar salvar em Firestore se usuário estiver autenticado
    try {
      const userId = this.getUserId();
      if (userId) {
        const themeRef = doc(firestore, "users", userId, "settings", "theme");
        await setDoc(themeRef, {
          mode,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      console.log("Tema salvo localmente (Firestore indisponível)");
    }
  },

  /**
   * Obtém modo de tema
   */
  async getThemeMode(): Promise<ThemeMode | null> {
    try {
      // Primeiro tenta AsyncStorage (mais rápido)
      const localTheme = await AsyncStorage.getItem("@dispo_theme_mode");
      if (localTheme) {
        return localTheme as ThemeMode;
      }

      // Se não achou localmente, tenta Firestore (se autenticado)
      const user = AuthService.getCurrentUser();
      if (user) {
        const themeRef = doc(firestore, "users", user.uid, "settings", "theme");
        const themeSnap = await getDoc(themeRef);

        if (themeSnap.exists()) {
          const mode = themeSnap.data().mode as ThemeMode;
          // Cache em AsyncStorage
          await AsyncStorage.setItem("@dispo_theme_mode", mode);
          return mode;
        }
      }

      return null;
    } catch (error) {
      // Fallback para AsyncStorage
      const localTheme = await AsyncStorage.getItem("@dispo_theme_mode");
      return localTheme as ThemeMode | null;
    }
  },

  /**
   * Limpa todos os dados do usuário (use com cuidado!)
   */
  async clearAllData(): Promise<void> {
    const userId = this.getUserId();

    // Você pode implementar uma função de limpeza completa aqui se necessário
    // Por segurança, não vou implementar isso automaticamente
    console.warn("clearAllData não implementado no Firestore por segurança");
  },
};
