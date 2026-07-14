import { ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { theme } from '@/theme';
import { usePressScale } from '@/utils/motion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface IconButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  accessibilityLabel?: string;
  style?: ViewStyle;
  testID?: string;
  children?: ReactNode;
}

export function IconButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  accessibilityLabel,
  style,
  testID,
  children,
}: IconButtonProps) {
  const isDisabled = disabled || loading;
  const { scale, onPressIn, onPressOut } = usePressScale();

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      testID={testID}
      hitSlop={8}
      style={[
        styles.base,
        isDisabled ? styles.disabled : styles.enabled,
        { transform: [{ scale }] },
        style,
      ]}
    >
      {children ?? (
        <AppText variant="bodyStrong" color={isDisabled ? 'textTertiary' : 'textPrimary'}>
          {label}
        </AppText>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.sm,
  },
  enabled: {
    backgroundColor: theme.colors.glassFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.glassBorder,
  },
  disabled: {
    backgroundColor: theme.colors.surface,
    opacity: 0.5,
  },
});
