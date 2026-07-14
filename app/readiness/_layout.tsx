import { Stack } from 'expo-router';

import { theme } from '@/theme';

export default function ReadinessLayout() {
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
