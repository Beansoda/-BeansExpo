import { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';
import { theme } from '@/theme';

export interface AppHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightAction?: ReactNode;
  style?: ViewStyle;
  testID?: string;
}

export function AppHeader({
  title,
  subtitle,
  onBack,
  rightAction,
  style,
  testID,
}: AppHeaderProps) {
  return (
    <View style={[styles.row, style]} testID={testID}>
      <View style={styles.left}>
        {onBack ? (
          <IconButton
            label="Back"
            accessibilityLabel="Go back"
            onPress={onBack}
            testID="header-back"
          >
            <AppText variant="headline">←</AppText>
          </IconButton>
        ) : (
          <View style={styles.spacer} />
        )}
      </View>
      <View style={styles.center}>
        <AppText variant="headline" style={styles.title}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color="textSecondary">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      <View style={styles.right}>{rightAction ?? <View style={styles.spacer} />}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  left: {
    width: 56,
    alignItems: 'flex-start',
  },
  center: {
    flex: 1,
    alignItems: 'center',
  },
  right: {
    minWidth: 56,
    maxWidth: 120,
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  title: {
    textAlign: 'center',
  },
  spacer: {
    width: 44,
    height: 44,
  },
});
