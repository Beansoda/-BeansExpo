import { fireEvent, screen } from '@testing-library/react-native';
import { useRouter } from 'expo-router';

import { renderWithProviders } from '../testing/renderWithProviders';
import { WelcomeScreen } from '@/screens/WelcomeScreen';

const push = jest.fn();

beforeEach(() => {
  push.mockClear();
  (useRouter as jest.Mock).mockReturnValue({
    push,
    replace: jest.fn(),
    back: jest.fn(),
  });
});

describe('WelcomeScreen', () => {
  it('navigates to onboarding gender when start is pressed', async () => {
    await renderWithProviders(<WelcomeScreen />);

    await fireEvent.press(screen.getByTestId('welcome-start'));

    expect(push).toHaveBeenCalledWith('/onboarding/gender');
  });
});
