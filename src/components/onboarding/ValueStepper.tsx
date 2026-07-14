import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { theme } from '@/theme';

export interface ValueStepperProps {
  valueLabel: string;
  onDecrement: () => void;
  onIncrement: () => void;
  decrementDisabled?: boolean;
  incrementDisabled?: boolean;
  accessibilityLabel?: string;
  testID?: string;
}

export function ValueStepper({
  valueLabel,
  onDecrement,
  onIncrement,
  decrementDisabled = false,
  incrementDisabled = false,
  accessibilityLabel,
  testID,
}: ValueStepperProps) {
  return (
    <View
      style={styles.wrap}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Decrease"
        disabled={decrementDisabled}
        onPress={onDecrement}
        style={[styles.button, decrementDisabled && styles.disabled]}
        testID={testID ? `${testID}-dec` : undefined}
      >
        <AppText variant="title">−</AppText>
      </Pressable>
      <AppText variant="display" style={styles.value}>
        {valueLabel}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Increase"
        disabled={incrementDisabled}
        onPress={onIncrement}
        style={[styles.button, incrementDisabled && styles.disabled]}
        testID={testID ? `${testID}-inc` : undefined}
      >
        <AppText variant="title">+</AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.lg,
    marginTop: theme.spacing['2xl'],
  },
  button: {
    width: 56,
    height: 56,
    borderRadius: theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.glassFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.glassBorder,
  },
  disabled: {
    opacity: 0.35,
  },
  value: {
    flex: 1,
    textAlign: 'center',
  },
});
