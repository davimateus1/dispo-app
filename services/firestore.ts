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
  writeBatch,
} from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { firestore } from "@/firebase/config";
import { AuthService } from "./auth";
import type {
  Achievement,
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

// Cache local por usuário: o logout não apaga o cache, então sem o uid
// os registros de uma conta apareceriam (e seriam reenviados) em outra.
export const entriesKey = () =>
  `@dispo_energy_entries:${AuthService.getCurrentUser()?.uid ?? "guest"}`;

// Ids saved locally but not yet confirmed by the server. Only these are
// re-sent; anything else missing from the server was deleted there and
// must not be resurrected from the local cache.
export const pendingKey = () =>
  `@dispo_pending_entries:${AuthService.getCurrentUser()?.uid ?? "guest"}`;

async function readPending(): Promise<Set<string>> {
  try {
    return new Set(JSON.parse((await AsyncStorage.getItem(pendingKey())) ?? "[]"));
  } catch {
    return new Set();
  }
}

async function updatePending(change: (ids: Set<string>) => void) {
  const ids = await readPending();
  change(ids);
  await AsyncStorage.setItem(pendingKey(), JSON.stringify([...ids])).catch(() => {});
}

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
    try {
      const user = AuthService.getCurrentUser();
      if (!user) {
        // Usuário não autenticado, apenas loga
        console.log(`Usuário não autenticado. Não foi possível salvar ${key}`);
        return;
      }

      const docRef = doc(firestore, "users", user.uid, "data", key);
      await setDoc(docRef, {
        value,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error(`Erro ao salvar ${key}:`, error);
      // Não lança erro, apenas loga
    }
  },

  /**
   * Obtém um valor genérico
   */
  async getValue(key: string): Promise<string | null> {
    try {
      const user = AuthService.getCurrentUser();
      if (!user) {
        return null;
      }

      const docRef = doc(firestore, "users", user.uid, "data", key);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        return docSnap.data().value as string;
      }
      return null;
    } catch (error) {
      console.error(`Erro ao obter ${key}:`, error);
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
  /** Saves only the given fields (merge), so screens holding an older copy can't erase newer ones. */
  async saveUserSettings(patch: Partial<UserSettings>): Promise<void> {
    const user = AuthService.getCurrentUser();
    if (!user) return;
    const settingsRef = doc(
      firestore,
      "users",
      user.uid,
      "settings",
      "preferences"
    );
    await setDoc(settingsRef, { ...patch, updatedAt: serverTimestamp() }, { merge: true });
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
        return { ...DEFAULT_SETTINGS, ...(settingsSnap.data() as Partial<UserSettings>) };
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
      const localData = await AsyncStorage.getItem(entriesKey());
      const entries: EnergyEntry[] = localData ? JSON.parse(localData) : [];
      entries.push(entry);
      await AsyncStorage.setItem(
        entriesKey(),
        JSON.stringify(entries)
      );
      await updatePending((ids) => ids.add(entry.id));
    } catch (error) {
      console.error("Erro ao salvar entry localmente:", error);
    }

    const user = AuthService.getCurrentUser();
    if (user) this.pushEntry(user.uid, entry);
  },

  /**
   * Envia a entry usando o próprio id como id do doc (idempotente).
   * Sem await: offline o SDK só resolve quando o servidor confirma, o que
   * travaria o check-in. Se o app fechar antes, getEnergyEntries reenvia.
   */
  pushEntry(uid: string, entry: EnergyEntry): void {
    const { comment, ...rest } = entry;
    setDoc(doc(firestore, "users", uid, "energyEntries", entry.id), {
      ...rest,
      comment: comment ?? null,
      createdAt: serverTimestamp(),
    })
      .then(() => updatePending((ids) => ids.delete(entry.id)))
      .catch((error) => console.log("Erro ao salvar entry no Firestore:", error));
  },

  /**
   * Obtém todas as entradas de energia do usuário
   */
  async getEnergyEntries(): Promise<EnergyEntry[]> {
    try {
      const user = AuthService.getCurrentUser();

      if (!user) {
        // Se não há usuário autenticado, tenta AsyncStorage
        const localData = await AsyncStorage.getItem(entriesKey());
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

      // Re-send only entries still pending (saved offline, never confirmed).
      const localData = await AsyncStorage.getItem(entriesKey());
      const local: EnergyEntry[] = localData ? JSON.parse(localData) : [];
      const serverIds = new Set(entries.map((e) => e.id));
      const pending = await readPending();
      const unsynced = local.filter((e) => pending.has(e.id) && !serverIds.has(e.id));
      if ([...pending].some((id) => serverIds.has(id))) {
        await updatePending((ids) => serverIds.forEach((id) => ids.delete(id)));
      }
      unsynced.forEach((e) => this.pushEntry(userId, e));
      const merged = [...unsynced, ...entries].sort(
        (a, b) => b.timestamp - a.timestamp
      );

      await AsyncStorage.setItem(
        entriesKey(),
        JSON.stringify(merged)
      );

      return merged;
    } catch (error) {
      console.error("Erro ao carregar entries do Firestore:", error);
      // Fallback para AsyncStorage
      try {
        const localData = await AsyncStorage.getItem(entriesKey());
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
   * Todos os checklists de hábitos salvos (um doc por dia)
   */
  async getHabitHistory(): Promise<HabitChecklist[]> {
    const user = AuthService.getCurrentUser();
    if (!user) return [];
    try {
      const snap = await getDocs(
        collection(firestore, "users", user.uid, "habits")
      );
      return snap.docs.map((d) => d.data() as HabitChecklist);
    } catch (error) {
      console.log("Erro ao carregar histórico de hábitos:", error);
      return [];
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
      const user = AuthService.getCurrentUser();
      if (!user) {
        console.log("Usuário não autenticado. Tema salvo apenas localmente.");
        return;
      }

      const themeRef = doc(firestore, "users", user.uid, "settings", "theme");
      await setDoc(themeRef, {
        mode,
        updatedAt: serverTimestamp(),
      });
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
  async clearAllData(clearUser?: boolean): Promise<void> {
    try {
      const user = AuthService.getCurrentUser();
      if (!user) {
        // Se não tem usuário, apenas limpa AsyncStorage
        await AsyncStorage.multiRemove([entriesKey(), pendingKey()]);
        await AsyncStorage.removeItem("@dispo_theme_mode");
        clearUser && (await AsyncStorage.removeItem("@dispo_user_data"));
        return;
      }

      const userId = user.uid;
      const batch = writeBatch(firestore);

      // Deleta todas as entradas de energia
      const energyEntriesRef = collection(
        firestore,
        "users",
        userId,
        "energyEntries"
      );
      const energySnap = await getDocs(energyEntriesRef);
      energySnap.docs.forEach((doc) => batch.delete(doc.ref));

      // Deleta todos os hábitos
      const habitsRef = collection(firestore, "users", userId, "habits");
      const habitsSnap = await getDocs(habitsRef);
      habitsSnap.docs.forEach((doc) => batch.delete(doc.ref));

      // Deleta todos os lembretes
      const remindersRef = collection(firestore, "users", userId, "reminders");
      const remindersSnap = await getDocs(remindersRef);
      remindersSnap.docs.forEach((doc) => batch.delete(doc.ref));

      // Deleta dados do usuário
      const dataRef = collection(firestore, "users", userId, "data");
      const dataSnap = await getDocs(dataRef);
      dataSnap.docs.forEach((doc) => batch.delete(doc.ref));

      // Deleta configurações
      const settingsRef = collection(firestore, "users", userId, "settings");
      const settingsSnap = await getDocs(settingsRef);
      settingsSnap.docs.forEach((doc) => batch.delete(doc.ref));

      // Executa o batch de deletação
      await batch.commit();

      // Limpa AsyncStorage (mantém credenciais do usuário)
      await AsyncStorage.multiRemove([entriesKey(), pendingKey()]);
      await AsyncStorage.removeItem("@dispo_theme_mode");
      await AsyncStorage.removeItem("@dispo_user_data");

      console.log("Todos os dados do usuário foram limpos.");
    } catch (error) {
      console.error("Erro ao limpar dados:", error);
      throw error;
    }
  },

  /**
   * Deleta todos os dados do Firestore do usuário (sem deletar a conta)
   */
  async deleteAllFirestoreData(): Promise<void> {
    try {
      const user = AuthService.getCurrentUser();
      if (!user) {
        throw new Error("Usuário não autenticado");
      }

      const userId = user.uid;
      const batch = writeBatch(firestore);

      const energyEntriesRef = collection(
        firestore,
        "users",
        userId,
        "energyEntries"
      );
      const energySnap = await getDocs(energyEntriesRef);
      energySnap.docs.forEach((doc) => batch.delete(doc.ref));

      const habitsRef = collection(firestore, "users", userId, "habits");
      const habitsSnap = await getDocs(habitsRef);
      habitsSnap.docs.forEach((doc) => batch.delete(doc.ref));

      const remindersRef = collection(firestore, "users", userId, "reminders");
      const remindersSnap = await getDocs(remindersRef);
      remindersSnap.docs.forEach((doc) => batch.delete(doc.ref));

      const dataRef = collection(firestore, "users", userId, "data");
      const dataSnap = await getDocs(dataRef);
      dataSnap.docs.forEach((doc) => batch.delete(doc.ref));

      const settingsRef = collection(firestore, "users", userId, "settings");
      const settingsSnap = await getDocs(settingsRef);
      settingsSnap.docs.forEach((doc) => batch.delete(doc.ref));

      await batch.commit();

      const userDocRef = doc(firestore, "users", userId);
      await deleteDoc(userDocRef);

      console.log("Todos os dados do Firestore foram deletados.");
    } catch (error) {
      console.error("Erro ao deletar dados do Firestore:", error);
      throw error;
    }
  },

  /**
   * LGPD portability: everything stored for the current user, as plain JSON.
   */
  async exportUserData(): Promise<Record<string, unknown>> {
    const user = AuthService.getCurrentUser();
    if (!user) throw new Error("Usuário não autenticado");
    const uid = user.uid;
    const docs = async (name: string) =>
      (await getDocs(collection(firestore, "users", uid, name))).docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
    const profile = await getDoc(doc(firestore, "users", uid));
    return {
      exportedAt: new Date().toISOString(),
      account: {
        uid,
        email: user.email,
        name: user.displayName,
        createdAt: user.metadata.creationTime,
        providers: user.providerData.map((p) => p.providerId),
      },
      profile: profile.exists() ? profile.data() : null,
      energyEntries: await docs("energyEntries"),
      habits: await docs("habits"),
      settings: await docs("settings"),
      data: await docs("data"),
    };
  },

  /**
   * Salva o ID do avatar do usuário
   */
  async saveUserAvatarId(userId: string, avatarId: string): Promise<void> {
    try {
      const docRef = doc(firestore, "users", userId, "data", "avatar");
      await setDoc(docRef, {
        avatarId,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Erro ao salvar avatar ID:", error);
      throw error;
    }
  },

  /**
   * Obtém o ID do avatar do usuário
   */
  async getUserAvatarId(userId: string): Promise<string | null> {
    try {
      const docRef = doc(firestore, "users", userId, "data", "avatar");
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        return docSnap.data().avatarId as string;
      }
      return null;
    } catch (error) {
      console.error("Erro ao obter avatar ID:", error);
      return null;
    }
  },

  /**
   * Salva as conquistas do usuário
   */
  async saveAchievements(achievements: Achievement[]): Promise<void> {
    try {
      const userId = this.getUserId();
      const docRef = doc(firestore, "users", userId, "data", "achievements");
      await setDoc(docRef, {
        achievements: achievements,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Erro ao salvar conquistas:", error);
      throw error;
    }
  },

  /**
   * Obtém as conquistas do usuário
   */
  async getAchievements(): Promise<Achievement[]> {
    try {
      const userId = this.getUserId();
      const docRef = doc(firestore, "users", userId, "data", "achievements");
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        if (typeof data.achievements === "string") {
          return JSON.parse(data.achievements) as Achievement[];
        }
        return (data.achievements || []) as Achievement[];
      }
      return [];
    } catch (error) {
      console.error("Erro ao obter conquistas:", error);
      return [];
    }
  },
};
