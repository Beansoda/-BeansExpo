import { useEffect } from 'react';

import { useAppStore } from '@/store/appStore';
import { useOnboardingStore } from '@/store/onboardingStore';
import { useReadinessStore } from '@/store/readinessStore';
import { useWorkoutSessionStore } from '@/store/workoutSessionStore';
import { useWorkoutStore } from '@/store/workoutStore';

export function useStoresHydrated(): boolean {
  const appHydrated = useAppStore((state) => state.hasHydrated);
  const onboardingHydrated = useOnboardingStore((state) => state.hasHydrated);
  const readinessHydrated = useReadinessStore((state) => state.hasHydrated);
  const workoutHydrated = useWorkoutStore((state) => state.hasHydrated);
  const sessionHydrated = useWorkoutSessionStore((state) => state.hasHydrated);

  useEffect(() => {
    const finishApp = useAppStore.persist.onFinishHydration(() => {
      useAppStore.getState().setHasHydrated(true);
    });
    const finishOnboarding = useOnboardingStore.persist.onFinishHydration(() => {
      useOnboardingStore.getState().setHasHydrated(true);
    });
    const finishReadiness = useReadinessStore.persist.onFinishHydration(() => {
      useReadinessStore.getState().setHasHydrated(true);
      useReadinessStore.getState().ensureToday();
    });
    const finishWorkout = useWorkoutStore.persist.onFinishHydration(() => {
      useWorkoutStore.getState().setHasHydrated(true);
      useWorkoutStore.getState().ensureToday();
    });
    const finishSession = useWorkoutSessionStore.persist.onFinishHydration(
      () => {
        useWorkoutSessionStore.getState().setHasHydrated(true);
      },
    );

    if (useAppStore.persist.hasHydrated()) {
      useAppStore.getState().setHasHydrated(true);
    }
    if (useOnboardingStore.persist.hasHydrated()) {
      useOnboardingStore.getState().setHasHydrated(true);
    }
    if (useReadinessStore.persist.hasHydrated()) {
      useReadinessStore.getState().setHasHydrated(true);
      useReadinessStore.getState().ensureToday();
    }
    if (useWorkoutStore.persist.hasHydrated()) {
      useWorkoutStore.getState().setHasHydrated(true);
      useWorkoutStore.getState().ensureToday();
    }
    if (useWorkoutSessionStore.persist.hasHydrated()) {
      useWorkoutSessionStore.getState().setHasHydrated(true);
    }

    return () => {
      finishApp();
      finishOnboarding();
      finishReadiness();
      finishWorkout();
      finishSession();
    };
  }, []);

  return (
    appHydrated &&
    onboardingHydrated &&
    readinessHydrated &&
    workoutHydrated &&
    sessionHydrated
  );
}
