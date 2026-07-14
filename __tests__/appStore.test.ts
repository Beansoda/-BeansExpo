import { useAppStore } from '@/store/appStore';

describe('appStore', () => {
  beforeEach(() => {
    useAppStore.setState({
      hasCompletedOnboarding: false,
      preferredTheme: 'dark',
      reduceMotion: false,
      hasHydrated: true,
    });
  });

  it('updates hasCompletedOnboarding', () => {
    useAppStore.getState().setHasCompletedOnboarding(true);
    expect(useAppStore.getState().hasCompletedOnboarding).toBe(true);
  });

  it('updates reduceMotion', () => {
    useAppStore.getState().setReduceMotion(true);
    expect(useAppStore.getState().reduceMotion).toBe(true);
  });

  it('updates preferredTheme', () => {
    useAppStore.getState().setPreferredTheme('dark');
    expect(useAppStore.getState().preferredTheme).toBe('dark');
  });
});
