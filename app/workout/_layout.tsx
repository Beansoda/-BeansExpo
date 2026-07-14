import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';

import { useStoresHydrated } from '@/hooks/useStoresHydrated';
import { theme } from '@/theme';

export default function WorkoutLayout() {
  const hydrated = useStoresHydrated();

  if (!hydrated) {
    return (
      <View style={styles.loading} testID="workout-hydrating">
        <ActivityIndicator color={theme.colors.accent} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    />
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background,
  },
});
