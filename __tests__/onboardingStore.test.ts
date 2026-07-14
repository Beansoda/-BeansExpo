import { useOnboardingStore } from '@/store/onboardingStore';
import { DEFAULT_ONBOARDING_DRAFT } from '@/business/onboarding/profileRules';
import { useAppStore } from '@/store/appStore';

describe('onboardingStore', () => {
  beforeEach(() => {
    useAppStore.setState({
      hasCompletedOnboarding: false,
      preferredTheme: 'dark',
      reduceMotion: false,
      hasHydrated: true,
    });
    useOnboardingStore.setState({
      draft: { ...DEFAULT_ONBOARDING_DRAFT },
      profile: null,
      isSaving: false,
      saveError: null,
      hasHydrated: true,
    });
  });

  it('updates gender and goal', () => {
    useOnboardingStore.getState().setGender('female');
    useOnboardingStore.getState().setGoal('endurance');
    expect(useOnboardingStore.getState().draft.gender).toBe('female');
    expect(useOnboardingStore.getState().draft.goal).toBe('endurance');
  });

  it('toggles equipment and training days', () => {
    useOnboardingStore.getState().toggleEquipment('bands');
    useOnboardingStore.getState().toggleEquipment('bands');
    useOnboardingStore.getState().toggleEquipment('bodyweight');
    useOnboardingStore.getState().toggleTrainingDay('mon');
    useOnboardingStore.getState().toggleTrainingDay('fri');

    expect(useOnboardingStore.getState().draft.equipment).toEqual([
      'bodyweight',
    ]);
    expect(useOnboardingStore.getState().draft.trainingDays).toEqual([
      'mon',
      'fri',
    ]);
  });

  it('saves a complete profile and marks onboarding complete', async () => {
    const store = useOnboardingStore.getState();
    store.setGender('male');
    store.setAge(30);
    store.setHeightCm(180);
    store.setWeightKg(75);
    store.setGoal('strength');
    store.setExperience('advanced');
    store.toggleEquipment('full_gym');
    store.toggleTrainingDay('tue');
    store.toggleTrainingDay('thu');

    const profile = await useOnboardingStore.getState().saveProfile();
    expect(profile.goal).toBe('strength');
    expect(useOnboardingStore.getState().profile?.experience).toBe('advanced');
    expect(useAppStore.getState().hasCompletedOnboarding).toBe(true);
  });
});
