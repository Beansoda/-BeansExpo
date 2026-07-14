import { fireEvent, screen } from '@testing-library/react-native';
import { useRouter } from 'expo-router';

import { renderWithProviders } from '../testing/renderWithProviders';
import { createEmptyReadiness } from '@/business/readiness/readinessRules';
import { HomeScreen } from '@/screens/HomeScreen';
import { useOnboardingStore } from '@/store/onboardingStore';
import { useReadinessStore } from '@/store/readinessStore';
import { useWorkoutStore } from '@/store/workoutStore';
import { UserProfile } from '@/types/profile';
import { TodayWorkout } from '@/types/workout';

const push = jest.fn();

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

const planned: TodayWorkout = {
  date: '2026-07-14',
  splitDay: 'push',
  title: 'Push Day',
  volumeAdjustment: 'normal',
  exerciseCount: 5,
  estimatedMinutes: 55,
  exercises: [],
  notes: [],
  generatedAt: '2026-07-14T08:00:00.000Z',
};

beforeEach(() => {
  push.mockClear();
  useReadinessStore.setState({
    today: createEmptyReadiness('2026-07-14'),
    hasHydrated: true,
  });
  useOnboardingStore.setState({
    profile,
    hasHydrated: true,
  });
  useWorkoutStore.setState({
    today: null,
    lastSplitDay: null,
    lastWorkoutDate: null,
    hasHydrated: true,
  });
  (useRouter as jest.Mock).mockReturnValue({
    push,
    replace: jest.fn(),
    back: jest.fn(),
  });
});

describe('HomeScreen workout', () => {
  it('shows start check-in when incomplete', async () => {
    await renderWithProviders(<HomeScreen />);
    expect(screen.getByText(/Complete today’s readiness/i)).toBeTruthy();
    await fireEvent.press(screen.getByTestId('start-check-in'));
    expect(push).toHaveBeenCalledWith('/readiness/sleep');
  });

  it('shows today’s workout card when readiness is complete', async () => {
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
        recoveryScore: 100,
      },
      hasHydrated: true,
    });
    useWorkoutStore.setState({
      today: planned,
      lastSplitDay: 'push',
      lastWorkoutDate: '2026-07-14',
      hasHydrated: true,
    });

    await renderWithProviders(<HomeScreen />);
    expect(screen.getByText('Today’s Workout')).toBeTruthy();
    expect(screen.getByText('Push Day')).toBeTruthy();
    expect(screen.getByText('5 Exercises')).toBeTruthy();
    expect(screen.getByText('Estimated 55 min')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('start-workout'));
    expect(push).toHaveBeenCalledWith('/workout');
  });
});
