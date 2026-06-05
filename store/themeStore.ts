import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

type Theme = 'light' | 'dark';

interface ThemeState {
  theme: Theme;
  toggleTheme: () => void;
  loadTheme: () => Promise<void>;
}

const THEME_KEY = 'aapkisociety_theme';

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: 'light',

  toggleTheme: async () => {
    const next: Theme = get().theme === 'light' ? 'dark' : 'light';
    set({ theme: next });
    await SecureStore.setItemAsync(THEME_KEY, next);
  },

  loadTheme: async () => {
    try {
      const stored = await SecureStore.getItemAsync(THEME_KEY);
      if (stored === 'dark' || stored === 'light') {
        set({ theme: stored });
      }
    } catch {}
  },
}));
