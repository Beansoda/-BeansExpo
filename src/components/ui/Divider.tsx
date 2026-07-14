import { StyleSheet, View, ViewStyle } from 'react-native';

import { theme } from '@/theme';

export interface DividerProps {
  style?: ViewStyle;
  accessibilityLabel?: string;
  testID?: string;
}

export function Divider({ style, accessibilityLabel, testID }: DividerProps) {
  return (
    <View
      accessibilityRole="none"
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      style={[styles.line, style]}
    />
  );
}

const styles = StyleSheet.create({
  line: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: theme.colors.border,
    width: '100%',
  },
});
