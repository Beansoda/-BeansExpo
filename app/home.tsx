import { Redirect } from 'expo-router';

import { LoadingState } from '@/components/feedback/LoadingState';
import { useStoresHydrated } from '@/hooks/useStoresHydrated';
import { HomeScreen } from '@/screens/HomeScreen';
import { useAppStore } from '@/store/appStore';

export default function HomeRoute() {
  const hydrated = useStoresHydrated();
  const hasCompletedOnboarding = useAppStore(
    (state) => state.hasCompletedOnboarding,
  );

  if (!hydrated) {
    return <LoadingState message="Loading…" />;
  }

  if (!hasCompletedOnboarding) {
    return <Redirect href="/welcome" />;
  }

  return <HomeScreen />;
}
