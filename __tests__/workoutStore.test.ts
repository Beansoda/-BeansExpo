import { createEmptyReadiness } from '@/business/readiness/readinessRules';
import { useOnboardingStore } from '@/store/onboardingStore';
import { useReadinessStore } from '@/store/readinessStore';
import { useWorkoutStore } from '@/store/workoutStore';
import { UserProfile } from '@/types/profile';

const profile: UserProfile = {
  gender: 'male',
  age: 28,
  heightCm: 178,
  weightKg: 75,
  goal: 'build_muscle',
  experience: 'intermediate',
  equipment: ['barbell', 'dumbbells', 'machines', 'full_gym'],
  trainingDays: ['mon', 'wed', 'fri'],
  createdAt: '2026-07-01T00:00:00.000Z',
};

describe('workoutStore', () => {
  beforeEach(() => {
    useWorkoutStore.setState({
      today: null,
      lastSplitDay: null,
      priorLastSplitDay: null,
      lastWorkoutDate: null,
      hasHydrated: true,
    });
    useOnboardingStore.setState({ profile, hasHydrated: true });
    useReadinessStore.setState({
      today: {
        ...createEmptyReadiness('2026-07-14'),
        sleep: '8plus',
        energy: 'excellent',
        stress: 1,
        hasPain: false,
        time: '60',
        equipment: 'gym',
        mood: 'normal',
        completed: true,
        recoveryScore: 92,
      },
      hasHydrated: true,
    });
  });

  it('generates and persists today’s workout', () => {
    const readiness = useReadinessStore.getState().today;
    const workout = useWorkoutStore
      .getState()
      .generateTodayWorkout(profile, readiness);

    expect(workout).not.toBeNull();
    expect(workout?.splitDay).toBe('push');
    expect(useWorkoutStore.getState().today?.title).toBe('Push Day');
    expect(useWorkoutStore.getState().lastSplitDay).toBe('push');
    expect(useWorkoutStore.getState().priorLastSplitDay).toBeNull();
  });

  it('rotates push to pull on next generation day', () => {
    const readiness = useReadinessStore.getState().today;
    useWorkoutStore.getState().generateTodayWorkout(profile, readiness);
    useWorkoutStore.setState({
      today: null,
      lastWorkoutDate: null,
    });

    const next = useWorkoutStore
      .getState()
      .generateTodayWorkout(profile, readiness);

    expect(next?.splitDay).toBe('pull');
  });

  it('does not advance split when regenerating the same day', () => {
    const readiness = useReadinessStore.getState().today;
    const first = useWorkoutStore
      .getState()
      .generateTodayWorkout(profile, readiness);
    expect(first?.splitDay).toBe('push');

    const second = useWorkoutStore
      .getState()
      .generateTodayWorkout(profile, readiness);

    expect(second?.splitDay).toBe('push');
    expect(useWorkoutStore.getState().lastSplitDay).toBe('push');
  });

  it('clears today workout and rolls rotation back for same-day redo', async () => {
    const readiness = useReadinessStore.getState().today;
    useWorkoutStore.getState().generateTodayWorkout(profile, readiness);
    expect(useWorkoutStore.getState().lastSplitDay).toBe('push');

    await useWorkoutStore.getState().clearTodayWorkout();

    expect(useWorkoutStore.getState().today).toBeNull();
    expect(useWorkoutStore.getState().lastSplitDay).toBeNull();
    expect(useWorkoutStore.getState().lastWorkoutDate).toBeNull();

    const regenerated = useWorkoutStore
      .getState()
      .generateTodayWorkout(profile, readiness);
    expect(regenerated?.splitDay).toBe('push');
  });
});
