import { ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { theme } from '@/theme';
import { usePressScale } from '@/utils/motion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface SelectChipProps {
  label: string;
  selected?: boolean;
  onPress: () => void;
  disabled?: boolean;
  testID?: string;
}

export function SelectChip({
  label,
  selected = false,
  onPress,
  disabled = false,
  testID,
}: SelectChipProps) {
  const { scale, onPressIn, onPressOut } = usePressScale();

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      testID={testID}
      style={[
        styles.chip,
        selected ? styles.selected : styles.idle,
        disabled && styles.disabled,
        { transform: [{ scale }] },
      ]}
    >
      <AppText
        variant="bodyStrong"
        color={selected ? 'chipSelectedText' : 'textPrimary'}
      >
        {label}
      </AppText>
    </AnimatedPressable>
  );
}

export interface SelectChipGroupProps {
  children: ReactNode;
}

export function SelectChipGroup({ children }: SelectChipGroupProps) {
  return <View style={styles.group}>{children}</View>;
}

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  chip: {
    minHeight: 48,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  idle: {
    backgroundColor: theme.colors.glassFill,
    borderColor: theme.colors.glassBorder,
  },
  selected: {
    backgroundColor: theme.colors.chipSelectedBg,
    borderColor: theme.colors.chipSelectedBg,
  },
  disabled: {
    opacity: 0.45,
  },
});
