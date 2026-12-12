import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = 'delbar.accessToken';

interface AuthState {
  token: string | null;
  userId: string | null;
  hydrated: boolean;
  setSession: (token: string, userId: string) => Promise<void>;
  clearSession: () => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  userId: null,
  hydrated: false,

  setSession: async (token, userId) => {
    await AsyncStorage.setItem(TOKEN_KEY, JSON.stringify({ token, userId }));
    set({ token, userId });
  },

  clearSession: async () => {
    await AsyncStorage.removeItem(TOKEN_KEY);
    set({ token: null, userId: null });
  },

  hydrate: async () => {
    const raw = await AsyncStorage.getItem(TOKEN_KEY);
    if (raw) {
      const { token, userId } = JSON.parse(raw);
      set({ token, userId, hydrated: true });
    } else {
      set({ hydrated: true });
    }
  },
}));
