import { PropsWithChildren } from 'react';
import { Animated, StyleSheet, ViewStyle } from 'react-native';

import { theme } from '@/theme';
import { useCardAppear } from '@/utils/motion';

export interface AppCardProps extends PropsWithChildren {
  style?: ViewStyle;
  animated?: boolean;
  accessibilityLabel?: string;
  testID?: string;
}

export function AppCard({
  children,
  style,
  animated = true,
  accessibilityLabel,
  testID,
}: AppCardProps) {
  const { opacity, translateY } = useCardAppear(animated);

  return (
    <Animated.View
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      style={[
        styles.card,
        style,
        {
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.glassFill,
    borderColor: theme.colors.glassBorder,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.xl,
    ...theme.shadows.softSm,
  },
});
