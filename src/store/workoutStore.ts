import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  generateWorkoutFromStores,
  getTodayDateKey,
} from '@/business/workout/workoutRules';
import { UserProfile } from '@/types/profile';
import { TodayReadiness } from '@/types/readiness';
import { SplitDay, TodayWorkout } from '@/types/workout';

export interface WorkoutState {
  today: TodayWorkout | null;
  /** Last training split used as the rotation cursor for the *next* day. */
  lastSplitDay: SplitDay | null;
  /**
   * Rotation cursor used when today's plan was first built.
   * Same-day regenerations reuse this so the split does not jump ahead.
   */
  priorLastSplitDay: SplitDay | null;
  lastWorkoutDate: string | null;
  hasHydrated: boolean;
  ensureToday: () => void;
  generateTodayWorkout: (
    profile: UserProfile,
    readiness: TodayReadiness,
  ) => TodayWorkout | null;
  ensureWorkoutForToday: (
    profile: UserProfile,
    readiness: TodayReadiness,
  ) => TodayWorkout | null;
  clearTodayWorkout: () => Promise<void>;
  setHasHydrated: (value: boolean) => void;
}

export const useWorkoutStore = create<WorkoutState>()(
  persist(
    (set, get) => ({
      today: null,
      lastSplitDay: null,
      priorLastSplitDay: null,
      lastWorkoutDate: null,
      hasHydrated: false,

      ensureToday: () => {
        const date = getTodayDateKey();
        const today = get().today;
        if (today && today.date !== date) {
          set({ today: null });
        }
      },

      generateTodayWorkout: (profile, readiness) => {
        const date = getTodayDateKey();
        const regeneratingSameDay =
          get().lastWorkoutDate === date && get().today?.date === date;

        const lastSplitForInput = regeneratingSameDay
          ? get().priorLastSplitDay
          : get().lastSplitDay;

        const generated = generateWorkoutFromStores(
          profile,
          readiness,
          lastSplitForInput,
          date,
        );
        if (!generated) {
          return null;
        }

        if (regeneratingSameDay) {
          set({ today: generated });
          return generated;
        }

        const prior = get().lastSplitDay;
        const nextLastSplit =
          generated.splitDay === 'recovery' ? prior : generated.splitDay;

        set({
          today: generated,
          priorLastSplitDay: prior,
          lastSplitDay: nextLastSplit,
          lastWorkoutDate: date,
        });
        return generated;
      },

      ensureWorkoutForToday: (profile, readiness) => {
        get().ensureToday();
        const date = getTodayDateKey();
        const existing = get().today;
        if (
          existing &&
          existing.date === date &&
          readiness.completed &&
          readiness.recoveryScore != null
        ) {
          return existing;
        }

        if (!readiness.completed || readiness.recoveryScore == null) {
          return null;
        }

        return get().generateTodayWorkout(profile, readiness);
      },

      clearTodayWorkout: async () => {
        const date = getTodayDateKey();
        const { lastSplitDay, priorLastSplitDay, lastWorkoutDate } = get();
        const restoredCursor =
          lastWorkoutDate === date ? priorLastSplitDay : lastSplitDay;

        set({ today: null });
        await useWorkoutStore.persist.clearStorage();
        set({
          today: null,
          lastSplitDay: restoredCursor,
          priorLastSplitDay: restoredCursor,
          lastWorkoutDate: null,
          hasHydrated: true,
        });
      },

      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: 'beans-workout-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        today: state.today,
        lastSplitDay: state.lastSplitDay,
        priorLastSplitDay: state.priorLastSplitDay,
        lastWorkoutDate: state.lastWorkoutDate,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
        state?.ensureToday();
      },
    },
  ),
);
