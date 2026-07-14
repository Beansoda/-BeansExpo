import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { SecondaryButton } from '@/components/ui/SecondaryButton';
import { theme } from '@/theme';

export interface ErrorStateProps {
  title?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  testID?: string;
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  actionLabel = 'Try again',
  onAction,
  testID = 'error-state',
}: ErrorStateProps) {
  return (
    <View
      style={styles.container}
      accessibilityRole="alert"
      accessibilityLabel={`${title}. ${message}`}
      testID={testID}
    >
      <AppText variant="headline" color="danger" style={styles.title}>
        {title}
      </AppText>
      <AppText variant="body" color="textSecondary" style={styles.message}>
        {message}
      </AppText>
      {onAction ? (
        <SecondaryButton
          label={actionLabel}
          onPress={onAction}
          style={styles.action}
          testID="error-state-action"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing['2xl'],
    gap: theme.spacing.md,
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    maxWidth: 320,
  },
  action: {
    marginTop: theme.spacing.lg,
    alignSelf: 'stretch',
  },
});
