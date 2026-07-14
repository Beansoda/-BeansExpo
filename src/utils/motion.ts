import { useEffect, useState } from 'react';
import { Animated } from 'react-native';

import { useMotionPreference } from '@/hooks/useMotionPreference';
import { motion } from '@/theme';

export function useFadeIn(enabled = true) {
  const [opacity] = useState(
    () => new Animated.Value(enabled ? 0 : 1),
  );
  const { duration, reduceMotion } = useMotionPreference();

  useEffect(() => {
    if (!enabled) {
      return;
    }

    if (reduceMotion) {
      opacity.setValue(1);
      return;
    }

    Animated.timing(opacity, {
      toValue: motion.opacity.visible,
      duration: duration('normal'),
      useNativeDriver: true,
    }).start();
  }, [duration, enabled, opacity, reduceMotion]);

  return { opacity };
}

export function useCardAppear(enabled = true) {
  const [opacity] = useState(
    () => new Animated.Value(enabled ? 0 : 1),
  );
  const [translateY] = useState(
    () => new Animated.Value(enabled ? 8 : 0),
  );
  const { duration, reduceMotion } = useMotionPreference();

  useEffect(() => {
    if (!enabled) {
      return;
    }

    if (reduceMotion) {
      opacity.setValue(1);
      translateY.setValue(0);
      return;
    }

    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: duration('normal'),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: duration('normal'),
        useNativeDriver: true,
      }),
    ]).start();
  }, [duration, enabled, opacity, reduceMotion, translateY]);

  return { opacity, translateY };
}

export function usePressScale() {
  const [scale] = useState(() => new Animated.Value(1));
  const { duration, reduceMotion } = useMotionPreference();

  const onPressIn = () => {
    if (reduceMotion) {
      return;
    }
    Animated.timing(scale, {
      toValue: motion.scale.press,
      duration: duration('fast'),
      useNativeDriver: true,
    }).start();
  };

  const onPressOut = () => {
    if (reduceMotion) {
      return;
    }
    Animated.timing(scale, {
      toValue: 1,
      duration: duration('fast'),
      useNativeDriver: true,
    }).start();
  };

  return { scale, onPressIn, onPressOut };
}
