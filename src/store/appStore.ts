import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type PreferredTheme = 'dark';

export interface AppState {
  hasCompletedOnboarding: boolean;
  preferredTheme: PreferredTheme;
  reduceMotion: boolean;
  hasHydrated: boolean;
  setHasCompletedOnboarding: (value: boolean) => void;
  setPreferredTheme: (value: PreferredTheme) => void;
  setReduceMotion: (value: boolean) => void;
  setHasHydrated: (value: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      hasCompletedOnboarding: false,
      preferredTheme: 'dark',
      reduceMotion: false,
      hasHydrated: false,
      setHasCompletedOnboarding: (value) => set({ hasCompletedOnboarding: value }),
      setPreferredTheme: (value) => set({ preferredTheme: value }),
      setReduceMotion: (value) => set({ reduceMotion: value }),
      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: 'beans-app-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        preferredTheme: state.preferredTheme,
        reduceMotion: state.reduceMotion,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
