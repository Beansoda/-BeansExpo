import { Alert } from 'react-native';
import { act, fireEvent, screen } from '@testing-library/react-native';
import { useRouter } from 'expo-router';

import { renderWithProviders } from '../testing/renderWithProviders';
import { createEmptyReadiness } from '@/business/readiness/readinessRules';
import { SettingsScreen } from '@/screens/SettingsScreen';
import { useReadinessStore } from '@/store/readinessStore';
import { useWorkoutStore } from '@/store/workoutStore';

const clearTodayReadiness = jest.fn(async () => undefined);
const clearTodayWorkout = jest.fn(async () => undefined);

jest.spyOn(Alert, 'alert');

beforeEach(() => {
  clearTodayReadiness.mockClear();
  clearTodayWorkout.mockClear();
  (Alert.alert as jest.Mock).mockClear();
  useReadinessStore.setState({
    today: {
      ...createEmptyReadiness('2026-07-14'),
      sleep: '8plus',
      completed: true,
      recoveryScore: 100,
    },
    hasHydrated: true,
    clearTodayReadiness,
  });
  useWorkoutStore.setState({
    today: null,
    lastSplitDay: null,
    lastWorkoutDate: null,
    hasHydrated: true,
    clearTodayWorkout,
  });
  (useRouter as jest.Mock).mockReturnValue({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  });
});

describe('SettingsScreen readiness reset', () => {
  it('shows developer reset control in __DEV__', async () => {
    await renderWithProviders(<SettingsScreen />);
    expect(screen.getByText('Developer Testing')).toBeTruthy();
    expect(screen.getByTestId('setting-reset-readiness')).toBeTruthy();
  });

  it('confirms before clearing readiness and shows success toast', async () => {
    await renderWithProviders(<SettingsScreen />);
    await fireEvent.press(screen.getByTestId('setting-reset-readiness'));

    expect(Alert.alert).toHaveBeenCalledWith(
      'Reset today’s readiness?',
      expect.any(String),
      expect.any(Array),
    );

    const buttons = (Alert.alert as jest.Mock).mock.calls[0][2] as {
      text: string;
      onPress?: () => void | Promise<void>;
    }[];
    const resetButton = buttons.find((button) => button.text === 'Reset');
    expect(resetButton).toBeTruthy();

    await act(async () => {
      await resetButton?.onPress?.();
    });

    expect(clearTodayReadiness).toHaveBeenCalled();
    expect(clearTodayWorkout).toHaveBeenCalled();
    expect(await screen.findByText('Readiness reset')).toBeTruthy();
  });
});
