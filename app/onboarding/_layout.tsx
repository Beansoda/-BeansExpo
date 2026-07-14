import { Redirect, Stack } from 'expo-router';

import { LoadingState } from '@/components/feedback/LoadingState';
import { useStoresHydrated } from '@/hooks/useStoresHydrated';
import { useAppStore } from '@/store/appStore';
import { theme } from '@/theme';

export default function OnboardingLayout() {
  const hydrated = useStoresHydrated();
  const hasCompletedOnboarding = useAppStore(
    (state) => state.hasCompletedOnboarding,
  );

  if (!hydrated) {
    return <LoadingState message="Loading…" />;
  }

  if (hasCompletedOnboarding) {
    return <Redirect href="/home" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        contentStyle: { backgroundColor: theme.colors.background },
        gestureEnabled: true,
      }}
    />
  );
}
