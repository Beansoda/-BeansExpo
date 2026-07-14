import { StyleSheet, View, ViewStyle } from 'react-native';

import { theme } from '@/theme';

export interface ProgressBarProps {
  progress: number;
  disabled?: boolean;
  loading?: boolean;
  accessibilityLabel?: string;
  style?: ViewStyle;
  testID?: string;
}

export function ProgressBar({
  progress,
  disabled = false,
  loading = false,
  accessibilityLabel,
  style,
  testID,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const isDisabled = disabled || loading;

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel ?? `Progress ${Math.round(clamped * 100)} percent`}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      testID={testID}
      style={[styles.track, isDisabled && styles.disabled, style]}
    >
      <View style={[styles.fill, { width: `${clamped * 100}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 8,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.progressTrack,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: theme.colors.progressFill,
    borderRadius: theme.radius.full,
  },
  disabled: {
    opacity: 0.45,
  },
});
