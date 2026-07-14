import { PropsWithChildren } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

import { theme } from '@/theme';

export interface BottomActionBarProps extends PropsWithChildren {
  style?: ViewStyle;
  testID?: string;
}

export function BottomActionBar({
  children,
  style,
  testID,
}: BottomActionBarProps) {
  return (
    <View style={[styles.bar, style]} testID={testID}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    gap: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.borderSubtle,
    backgroundColor: theme.colors.background,
  },
});
