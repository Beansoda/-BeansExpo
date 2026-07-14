import { fireEvent, screen } from '@testing-library/react-native';
import { useRouter } from 'expo-router';

import { renderWithProviders } from '../testing/renderWithProviders';
import { OnboardingScreen } from '@/screens/OnboardingScreen';
import { useAppStore } from '@/store/appStore';

const replace = jest.fn();
const back = jest.fn();

beforeEach(() => {
  replace.mockClear();
  back.mockClear();
  useAppStore.setState({
    hasCompletedOnboarding: false,
    preferredTheme: 'dark',
    reduceMotion: false,
  });
  (useRouter as jest.Mock).mockReturnValue({
    push: jest.fn(),
    replace,
    back,
  });
});

describe('OnboardingScreen', () => {
  it('navigates to home when continue is pressed', async () => {
    await renderWithProviders(<OnboardingScreen />);

    await fireEvent.press(screen.getByTestId('onboarding-continue'));

    expect(replace).toHaveBeenCalledWith('/home');
    expect(useAppStore.getState().hasCompletedOnboarding).toBe(true);
  });
});
