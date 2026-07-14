import { ReactNode } from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';

import { theme, TextVariant } from '@/theme';

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: keyof typeof theme.colors;
  children: ReactNode;
}

export function AppText({
  variant = 'body',
  color = 'textPrimary',
  style,
  children,
  ...rest
}: AppTextProps) {
  return (
    <Text
      {...rest}
      style={[
        theme.typography[variant],
        { color: theme.colors[color] },
        styles.base,
        style,
      ]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    includeFontPadding: false,
  },
});
