import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';

import { theme } from '@/theme';
import { useAppStore } from '@/store/appStore';

export interface StepProgressProps {
  progress: number;
  label?: string;
  testID?: string;
}

export function StepProgress({
  progress,
  label,
  testID = 'step-progress',
}: StepProgressProps) {
  const reduceMotion = useAppStore((state) => state.reduceMotion);
  const width = useSharedValue(0);
  const clamped = Math.max(0, Math.min(1, progress));

  useEffect(() => {
    width.value = reduceMotion
      ? clamped
      : withTiming(clamped, { duration: theme.motion.duration.normal });
  }, [clamped, reduceMotion, width]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${width.value * 100}%`,
  }));

  return (
    <View
      style={styles.wrap}
      accessibilityRole="progressbar"
      accessibilityValue={{
        min: 0,
        max: 100,
        now: Math.round(clamped * 100),
      }}
      accessibilityLabel={label ?? 'Onboarding progress'}
      testID={testID}
    >
      <View style={styles.track}>
        <Animated.View style={[styles.fill, fillStyle]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    marginBottom: theme.spacing.xl,
  },
  track: {
    height: 4,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.progressTrack,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: theme.colors.progressFill,
    borderRadius: theme.radius.full,
  },
});
