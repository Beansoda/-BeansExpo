import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { theme } from '@/theme';

export interface LoadingStateProps {
  message?: string;
  testID?: string;
}

export function LoadingState({
  message = 'Loading',
  testID = 'loading-state',
}: LoadingStateProps) {
  return (
    <View
      style={styles.container}
      accessibilityRole="progressbar"
      accessibilityLabel={message}
      testID={testID}
    >
      <ActivityIndicator size="large" color={theme.colors.accent} />
      <AppText variant="body" color="textSecondary" style={styles.message}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
    gap: theme.spacing.lg,
  },
  message: {
    textAlign: 'center',
  },
});
