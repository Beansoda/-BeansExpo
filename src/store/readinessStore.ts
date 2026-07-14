import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  computeRecovery,
  createEmptyReadiness,
  getTodayDateKey,
  validateReadinessComplete,
} from '@/business/readiness/readinessRules';
import {
  AvailableTime,
  EnergyLevel,
  MoodIntent,
  MuscleGroup,
  PainBodyPart,
  ReadinessEquipment,
  SleepHours,
  StressLevel,
  TodayReadiness,
} from '@/types/readiness';

export interface ReadinessState {
  today: TodayReadiness;
  hasHydrated: boolean;
  ensureToday: () => void;
  setSleep: (sleep: SleepHours) => void;
  setEnergy: (energy: EnergyLevel) => void;
  setStress: (stress: StressLevel) => void;
  setMuscleScore: (group: MuscleGroup, score: number) => void;
  setHasPain: (hasPain: boolean) => void;
  togglePainPart: (part: PainBodyPart) => void;
  setTime: (time: AvailableTime) => void;
  setEquipment: (equipment: ReadinessEquipment) => void;
  setMood: (mood: MoodIntent) => void;
  completeCheckIn: () => TodayReadiness;
  resetToday: () => void;
  clearTodayReadiness: () => Promise<void>;
  setHasHydrated: (value: boolean) => void;
}

function withToday(
  set: (
    partial:
      | Partial<ReadinessState>
      | ((state: ReadinessState) => Partial<ReadinessState>),
  ) => void,
  get: () => ReadinessState,
  patch: Partial<TodayReadiness>,
) {
  const current = get().today;
  const date = getTodayDateKey();
  const base =
    current.date === date ? current : createEmptyReadiness(date);
  set({
    today: {
      ...base,
      ...patch,
      date,
      completed: false,
      recoveryScore: null,
    },
  });
}

export const useReadinessStore = create<ReadinessState>()(
  persist(
    (set, get) => ({
      today: createEmptyReadiness(),
      hasHydrated: false,

      ensureToday: () => {
        const date = getTodayDateKey();
        if (get().today.date !== date) {
          set({ today: createEmptyReadiness(date) });
        }
      },

      setSleep: (sleep) => withToday(set, get, { sleep }),
      setEnergy: (energy) => withToday(set, get, { energy }),
      setStress: (stress) => withToday(set, get, { stress }),

      setMuscleScore: (group, score) => {
        const clamped = Math.max(0, Math.min(5, Math.round(score)));
        const muscle = {
          ...get().today.muscle,
          [group]: clamped,
        };
        withToday(set, get, { muscle });
      },

      setHasPain: (hasPain) =>
        withToday(set, get, {
          hasPain,
          painParts: hasPain ? get().today.painParts : [],
        }),

      togglePainPart: (part) => {
        const current = get().today.painParts;
        const exists = current.includes(part);
        const painParts = exists
          ? current.filter((item) => item !== part)
          : [...current, part];
        withToday(set, get, { painParts, hasPain: true });
      },

      setTime: (time) => withToday(set, get, { time }),
      setEquipment: (equipment) => withToday(set, get, { equipment }),
      setMood: (mood) => withToday(set, get, { mood }),

      completeCheckIn: () => {
        get().ensureToday();
        const today = get().today;
        const validation = validateReadinessComplete(today);
        if (!validation.valid) {
          throw new Error(validation.message ?? 'Check-in is incomplete.');
        }
        const result = computeRecovery(today);
        const completed: TodayReadiness = {
          ...today,
          completed: true,
          recoveryScore: result.score,
        };
        set({ today: completed });
        return completed;
      },

      resetToday: () => set({ today: createEmptyReadiness() }),

      clearTodayReadiness: async () => {
        set({ today: createEmptyReadiness() });
        await useReadinessStore.persist.clearStorage();
        set({ today: createEmptyReadiness() });
      },

      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: 'beans-readiness-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        today: state.today,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
        state?.ensureToday();
      },
    },
  ),
);
