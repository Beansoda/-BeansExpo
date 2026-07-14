import { Animated, Pressable, StyleSheet, ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { theme } from '@/theme';
import { usePressScale } from '@/utils/motion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface AppChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  accessibilityLabel?: string;
  style?: ViewStyle;
  testID?: string;
}

export function AppChip({
  label,
  selected = false,
  onPress,
  disabled = false,
  loading = false,
  accessibilityLabel,
  style,
  testID,
}: AppChipProps) {
  const isDisabled = disabled || loading;
  const { scale, onPressIn, onPressOut } = usePressScale();

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, selected, busy: loading }}
      disabled={isDisabled || !onPress}
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      testID={testID}
      style={[
        styles.base,
        selected ? styles.selected : styles.idle,
        isDisabled && styles.disabled,
        { transform: [{ scale }] },
        style,
      ]}
    >
      <AppText
        variant="caption"
        color={selected ? 'chipSelectedText' : 'chipText'}
      >
        {label}
      </AppText>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 36,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  idle: {
    backgroundColor: theme.colors.chipBg,
    borderColor: theme.colors.border,
  },
  selected: {
    backgroundColor: theme.colors.chipSelectedBg,
    borderColor: theme.colors.chipSelectedBg,
  },
  disabled: {
    opacity: 0.45,
  },
});
