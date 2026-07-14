import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  ViewStyle,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { theme } from '@/theme';
import { usePressScale } from '@/utils/motion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface SecondaryButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  accessibilityLabel?: string;
  style?: ViewStyle;
  testID?: string;
}

export function SecondaryButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  accessibilityLabel,
  style,
  testID,
}: SecondaryButtonProps) {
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
      style={[
        styles.base,
        isDisabled ? styles.disabled : styles.enabled,
        { transform: [{ scale }] },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={theme.colors.textPrimary} />
      ) : (
        <AppText
          variant="bodyStrong"
          color={isDisabled ? 'buttonDisabledText' : 'textPrimary'}
        >
          {label}
        </AppText>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: theme.radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.xl,
    borderWidth: StyleSheet.hairlineWidth,
  },
  enabled: {
    backgroundColor: theme.colors.buttonSecondaryBg,
    borderColor: theme.colors.glassBorder,
  },
  disabled: {
    backgroundColor: theme.colors.buttonDisabledBg,
    borderColor: theme.colors.border,
  },
});
