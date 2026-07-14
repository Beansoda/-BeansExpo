import { Animated, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { theme } from '@/theme';
import { usePressScale } from '@/utils/motion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface OptionCardProps {
  title: string;
  description?: string;
  selected?: boolean;
  onPress: () => void;
  disabled?: boolean;
  testID?: string;
}

export function OptionCard({
  title,
  description,
  selected = false,
  onPress,
  disabled = false,
  testID,
}: OptionCardProps) {
  const { scale, onPressIn, onPressOut } = usePressScale();

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      accessibilityLabel={title}
      disabled={disabled}
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      testID={testID}
      style={[
        styles.card,
        selected ? styles.selected : styles.idle,
        disabled && styles.disabled,
        { transform: [{ scale }] },
      ]}
    >
      <View style={styles.row}>
        <View style={styles.copy}>
          <AppText variant="bodyStrong">{title}</AppText>
          {description ? (
            <AppText variant="caption" color="textSecondary" style={styles.desc}>
              {description}
            </AppText>
          ) : null}
        </View>
        <View style={[styles.radio, selected && styles.radioSelected]}>
          {selected ? <View style={styles.radioDot} /> : null}
        </View>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: theme.radius.xl,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.lg,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: theme.spacing.sm,
    ...theme.shadows.softSm,
  },
  idle: {
    backgroundColor: theme.colors.glassFill,
    borderColor: theme.colors.glassBorder,
  },
  selected: {
    backgroundColor: theme.colors.surfaceElevated,
    borderColor: theme.colors.accent,
  },
  disabled: {
    opacity: 0.45,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  copy: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  desc: {
    marginTop: theme.spacing.xxs,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: theme.radius.full,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: theme.colors.accent,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.accent,
  },
});
