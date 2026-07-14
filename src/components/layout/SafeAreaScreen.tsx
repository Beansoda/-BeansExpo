import { PropsWithChildren, ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Screen } from '@/components/layout/Screen';
import { theme } from '@/theme';

export interface SafeAreaScreenProps extends PropsWithChildren {
  scroll?: boolean;
  bottomBar?: ReactNode;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  fadeIn?: boolean;
  testID?: string;
}

export function SafeAreaScreen({
  children,
  scroll = false,
  bottomBar,
  style,
  contentStyle,
  fadeIn = true,
  testID,
}: SafeAreaScreenProps) {
  const insets = useSafeAreaInsets();

  const paddedStyle = {
    paddingTop: Math.max(insets.top, theme.spacing.lg),
    paddingLeft: Math.max(insets.left, theme.spacing.xl),
    paddingRight: Math.max(insets.right, theme.spacing.xl),
    paddingBottom: bottomBar
      ? theme.spacing.sm
      : Math.max(insets.bottom, theme.spacing.xl),
  };

  const body = scroll ? (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.scrollContent, contentStyle]}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.content, contentStyle]}>{children}</View>
  );

  return (
    <Screen style={style} fadeIn={fadeIn} testID={testID}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <View style={[styles.flex, paddedStyle]}>
          {body}
          {bottomBar ? (
            <View
              style={[
                styles.bottom,
                { paddingBottom: Math.max(insets.bottom, theme.spacing.lg) },
              ]}
            >
              {bottomBar}
            </View>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: theme.spacing.xl,
  },
  bottom: {
    paddingTop: theme.spacing.md,
  },
});
