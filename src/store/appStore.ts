import { create } from 'zustand';

export type PreferredTheme = 'dark';

export interface AppState {
  hasCompletedOnboarding: boolean;
  preferredTheme: PreferredTheme;
  reduceMotion: boolean;
  setHasCompletedOnboarding: (value: boolean) => void;
  setPreferredTheme: (value: PreferredTheme) => void;
  setReduceMotion: (value: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  hasCompletedOnboarding: false,
  preferredTheme: 'dark',
  reduceMotion: false,
  setHasCompletedOnboarding: (value) => set({ hasCompletedOnboarding: value }),
  setPreferredTheme: (value) => set({ preferredTheme: value }),
  setReduceMotion: (value) => set({ reduceMotion: value }),
}));
