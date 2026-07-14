import { PropsWithChildren } from 'react';
import { Animated, StyleSheet, View, ViewStyle } from 'react-native';

import { theme } from '@/theme';
import { useFadeIn } from '@/utils/motion';

export interface ScreenProps extends PropsWithChildren {
  style?: ViewStyle;
  fadeIn?: boolean;
  testID?: string;
}

export function Screen({
  children,
  style,
  fadeIn = true,
  testID,
}: ScreenProps) {
  const { opacity } = useFadeIn(fadeIn);

  return (
    <Animated.View
      testID={testID}
      style={[styles.screen, style, { opacity }]}
    >
      <View style={styles.inner}>{children}</View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  inner: {
    flex: 1,
  },
});
