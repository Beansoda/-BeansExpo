import { fireEvent, screen } from '@testing-library/react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { renderWithProviders } from '../testing/renderWithProviders';
import { GenderScreen } from '@/screens/onboarding/GenderScreen';
import { useOnboardingStore } from '@/store/onboardingStore';
import { DEFAULT_ONBOARDING_DRAFT } from '@/business/onboarding/profileRules';

const push = jest.fn();
const replace = jest.fn();

beforeEach(() => {
  push.mockClear();
  replace.mockClear();
  useOnboardingStore.setState({
    draft: { ...DEFAULT_ONBOARDING_DRAFT },
    profile: null,
    isSaving: false,
    saveError: null,
    hasHydrated: true,
  });
  (useRouter as jest.Mock).mockReturnValue({
    push,
    replace,
    back: jest.fn(),
  });
  (useLocalSearchParams as jest.Mock).mockReturnValue({});
});

describe('GenderScreen', () => {
  it('keeps continue disabled until gender is selected, then advances', async () => {
    await renderWithProviders(<GenderScreen />);

    expect(screen.getByTestId('gender-continue')).toBeDisabled();

    await fireEvent.press(screen.getByTestId('gender-female'));
    expect(useOnboardingStore.getState().draft.gender).toBe('female');

    await fireEvent.press(screen.getByTestId('gender-continue'));
    expect(push).toHaveBeenCalledWith('/onboarding/age');
  });

  it('returns to summary when editing from summary', async () => {
    (useLocalSearchParams as jest.Mock).mockReturnValue({ from: 'summary' });
    useOnboardingStore.setState({
      draft: { ...DEFAULT_ONBOARDING_DRAFT, gender: 'male' },
      hasHydrated: true,
    });

    await renderWithProviders(<GenderScreen />);

    await fireEvent.press(screen.getByTestId('gender-continue'));
    expect(replace).toHaveBeenCalledWith('/onboarding/summary');
  });
});
