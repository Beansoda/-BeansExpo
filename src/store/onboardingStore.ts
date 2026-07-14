import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  buildProfileFromDraft,
  DEFAULT_ONBOARDING_DRAFT,
  validateDraftComplete,
} from '@/business/onboarding/profileRules';
import { useAppStore } from '@/store/appStore';
import {
  EquipmentId,
  ExperienceLevel,
  FitnessGoal,
  Gender,
  HeightUnit,
  OnboardingDraft,
  UserProfile,
  WeekdayId,
  WeightUnit,
} from '@/types/profile';

export interface OnboardingState {
  draft: OnboardingDraft;
  profile: UserProfile | null;
  isSaving: boolean;
  saveError: string | null;
  hasHydrated: boolean;
  setGender: (gender: Gender) => void;
  setAge: (age: number) => void;
  setHeightCm: (heightCm: number) => void;
  setWeightKg: (weightKg: number) => void;
  setHeightUnit: (unit: HeightUnit) => void;
  setWeightUnit: (unit: WeightUnit) => void;
  setGoal: (goal: FitnessGoal) => void;
  setExperience: (experience: ExperienceLevel) => void;
  toggleEquipment: (equipment: EquipmentId) => void;
  toggleTrainingDay: (day: WeekdayId) => void;
  resetDraft: () => void;
  saveProfile: () => Promise<UserProfile>;
  clearSaveError: () => void;
  setHasHydrated: (value: boolean) => void;
}

function patchDraft(
  set: (
    partial:
      | Partial<OnboardingState>
      | ((state: OnboardingState) => Partial<OnboardingState>),
  ) => void,
  get: () => OnboardingState,
  next: Partial<OnboardingDraft>,
) {
  set({
    draft: {
      ...get().draft,
      ...next,
    },
    saveError: null,
  });
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set, get) => ({
      draft: { ...DEFAULT_ONBOARDING_DRAFT },
      profile: null,
      isSaving: false,
      saveError: null,
      hasHydrated: false,

      setGender: (gender) => patchDraft(set, get, { gender }),
      setAge: (age) => patchDraft(set, get, { age }),
      setHeightCm: (heightCm) => patchDraft(set, get, { heightCm }),
      setWeightKg: (weightKg) => patchDraft(set, get, { weightKg }),
      setHeightUnit: (heightUnit) => patchDraft(set, get, { heightUnit }),
      setWeightUnit: (weightUnit) => patchDraft(set, get, { weightUnit }),
      setGoal: (goal) => patchDraft(set, get, { goal }),
      setExperience: (experience) => patchDraft(set, get, { experience }),

      toggleEquipment: (equipment) => {
        const current = get().draft.equipment;
        const exists = current.includes(equipment);
        const next = exists
          ? current.filter((item) => item !== equipment)
          : [...current, equipment];
        patchDraft(set, get, { equipment: next });
      },

      toggleTrainingDay: (day) => {
        const current = get().draft.trainingDays;
        const exists = current.includes(day);
        const next = exists
          ? current.filter((item) => item !== day)
          : [...current, day];
        patchDraft(set, get, { trainingDays: next });
      },

      resetDraft: () =>
        set({
          draft: { ...DEFAULT_ONBOARDING_DRAFT },
          saveError: null,
          isSaving: false,
        }),

      clearSaveError: () => set({ saveError: null }),
      setHasHydrated: (value) => set({ hasHydrated: value }),

      saveProfile: async () => {
        const { draft } = get();
        const validation = validateDraftComplete(draft);
        if (!validation.valid) {
          const message = validation.message ?? 'Profile is incomplete.';
          set({ saveError: message, isSaving: false });
          throw new Error(message);
        }

        set({ isSaving: true, saveError: null });

        await new Promise<void>((resolve) => {
          setTimeout(resolve, 700);
        });

        try {
          const profile = buildProfileFromDraft(draft);
          set({ profile, isSaving: false, saveError: null });
          useAppStore.getState().setHasCompletedOnboarding(true);
          return profile;
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Unable to save profile.';
          set({ isSaving: false, saveError: message });
          throw error;
        }
      },
    }),
    {
      name: 'beans-onboarding-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        draft: state.draft,
        profile: state.profile,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
