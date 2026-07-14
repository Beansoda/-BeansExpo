import { PropsWithChildren } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { theme } from '@/theme';

export interface SectionProps extends PropsWithChildren {
  title?: string;
  subtitle?: string;
  style?: ViewStyle;
  testID?: string;
}

export function Section({
  title,
  subtitle,
  children,
  style,
  testID,
}: SectionProps) {
  return (
    <View style={[styles.section, style]} testID={testID}>
      {title ? (
        <AppText variant="headline" style={styles.title}>
          {title}
        </AppText>
      ) : null}
      {subtitle ? (
        <AppText variant="body" color="textSecondary" style={styles.subtitle}>
          {subtitle}
        </AppText>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: theme.spacing['2xl'],
  },
  title: {
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    marginBottom: theme.spacing.lg,
  },
});
