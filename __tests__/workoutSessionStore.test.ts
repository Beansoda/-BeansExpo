import { createEmptyReadiness } from '@/business/readiness/readinessRules';
import { useOnboardingStore } from '@/store/onboardingStore';
import { useReadinessStore } from '@/store/readinessStore';
import { useWorkoutSessionStore } from '@/store/workoutSessionStore';
import { UserProfile } from '@/types/profile';
import { TodayWorkout } from '@/types/workout';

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

const plan: TodayWorkout = {
  date: '2026-07-14',
  splitDay: 'push',
  title: 'Push Day',
  volumeAdjustment: 'normal',
  exerciseCount: 2,
  estimatedMinutes: 40,
  exercises: [
    {
      id: 'barbell_bench_press',
      name: 'Bench Press',
      muscle: 'chest',
      equipment: ['barbell', 'full_gym'],
      difficulty: 'intermediate',
      sets: 3,
      reps: '8',
      rest: 90,
      tempo: '3010',
    },
    {
      id: 'lateral_raise',
      name: 'Lateral Raise',
      muscle: 'shoulders',
      equipment: ['dumbbells'],
      difficulty: 'beginner',
      sets: 3,
      reps: '15',
      rest: 45,
      tempo: '2011',
    },
  ],
  notes: [],
  generatedAt: '2026-07-14T08:00:00.000Z',
};

describe('workoutSessionStore', () => {
  beforeEach(() => {
    useWorkoutSessionStore.setState({
      session: null,
      history: {},
      profileSnapshot: null,
      hasHydrated: true,
    });
    useOnboardingStore.setState({ profile, hasHydrated: true });
    useReadinessStore.setState({
      today: {
        ...createEmptyReadiness('2026-07-14'),
        equipment: 'gym',
        completed: true,
        recoveryScore: 90,
      },
      hasHydrated: true,
    });
  });

  it('starts a session and completes a set with recommendation', () => {
    const session = useWorkoutSessionStore
      .getState()
      .startSession(plan, profile, 'gym');
    expect(session.sessionStatus).toBe('active');

    const decision = useWorkoutSessionStore.getState().completeSet({
      actualWeight: 60,
      actualReps: 8,
      actualRpe: 7,
      formQuality: 'good',
      pain: false,
    });

    expect(decision?.action).toBe('increase');
    expect(useWorkoutSessionStore.getState().session?.setLogs).toHaveLength(1);
    expect(
      useWorkoutSessionStore.getState().session?.restTimer.running,
    ).toBe(true);
  });

  it('skips a set and still advances completion count', () => {
    useWorkoutSessionStore.getState().startSession(plan, profile, 'gym');
    useWorkoutSessionStore.getState().skipSet();
    const exercise = useWorkoutSessionStore.getState().session?.exercises[0];
    expect(exercise?.completedSetCount).toBe(1);
    expect(exercise?.currentSetNumber).toBe(2);
  });

  it('pauses and resumes session for reload continuity', () => {
    useWorkoutSessionStore.getState().startSession(plan, profile, 'gym');
    useWorkoutSessionStore.getState().pauseSession();
    expect(useWorkoutSessionStore.getState().session?.sessionStatus).toBe(
      'paused',
    );

    useWorkoutSessionStore.getState().resumeSession();
    expect(useWorkoutSessionStore.getState().session?.sessionStatus).toBe(
      'active',
    );
  });
});
