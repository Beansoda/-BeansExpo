import { Redirect } from 'expo-router';

import { LoadingState } from '@/components/feedback/LoadingState';
import { useStoresHydrated } from '@/hooks/useStoresHydrated';
import { useAppStore } from '@/store/appStore';

export default function Index() {
  const hydrated = useStoresHydrated();
  const hasCompletedOnboarding = useAppStore(
    (state) => state.hasCompletedOnboarding,
  );

  if (!hydrated) {
    return <LoadingState message="Loading…" testID="boot-loading" />;
  }

  if (hasCompletedOnboarding) {
    return <Redirect href="/home" />;
  }

  return <Redirect href="/welcome" />;
}
