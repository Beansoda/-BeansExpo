import { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { theme } from '@/theme';

export interface AppInputProps extends Omit<TextInputProps, 'editable'> {
  label?: string;
  error?: string;
  disabled?: boolean;
  loading?: boolean;
  containerStyle?: ViewStyle;
  accessibilityLabel?: string;
  testID?: string;
}

export function AppInput({
  label,
  error,
  disabled = false,
  loading = false,
  containerStyle,
  accessibilityLabel,
  testID,
  onFocus,
  onBlur,
  style,
  ...rest
}: AppInputProps) {
  const [focused, setFocused] = useState(false);
  const isDisabled = disabled || loading;

  return (
    <View style={containerStyle}>
      {label ? (
        <AppText variant="caption" color="textSecondary" style={styles.label}>
          {label}
        </AppText>
      ) : null}
      <TextInput
        {...rest}
        testID={testID}
        editable={!isDisabled}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        placeholderTextColor={theme.colors.inputPlaceholder}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        style={[
          styles.input,
          focused && styles.focused,
          isDisabled && styles.disabled,
          error ? styles.error : null,
          style,
        ]}
      />
      {error ? (
        <AppText variant="caption" color="danger" style={styles.errorText}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: theme.spacing.xs,
  },
  input: {
    minHeight: 52,
    borderRadius: theme.radius.lg,
    paddingHorizontal: theme.spacing.lg,
    backgroundColor: theme.colors.inputBg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.inputBorder,
    color: theme.colors.textPrimary,
    fontSize: theme.typography.body.fontSize,
  },
  focused: {
    borderColor: theme.colors.accent,
  },
  disabled: {
    opacity: 0.5,
  },
  error: {
    borderColor: theme.colors.danger,
  },
  errorText: {
    marginTop: theme.spacing.xs,
  },
});
