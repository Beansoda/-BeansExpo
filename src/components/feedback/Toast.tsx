import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useToast } from '@/hooks/useToast';
import { theme } from '@/theme';
import { ToastVariant } from '@/types/feedback';

function variantColor(variant: ToastVariant): keyof typeof theme.colors {
  switch (variant) {
    case 'success':
      return 'success';
    case 'error':
      return 'danger';
    case 'info':
    default:
      return 'accent';
  }
}

export function ToastHost() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) {
    return null;
  }

  return (
    <View pointerEvents="box-none" style={styles.host}>
      {toasts.map((toast) => (
        <Pressable
          key={toast.id}
          accessibilityRole="alert"
          accessibilityLabel={`${toast.variant}: ${toast.title}`}
          onPress={() => dismissToast(toast.id)}
          style={[styles.toast, { borderLeftColor: theme.colors[variantColor(toast.variant)] }]}
          testID={`toast-${toast.variant}`}
        >
          <AppText variant="bodyStrong">{toast.title}</AppText>
          {toast.message ? (
            <AppText variant="caption" color="textSecondary">
              {toast.message}
            </AppText>
          ) : null}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: theme.spacing.xl,
    right: theme.spacing.xl,
    top: theme.spacing['5xl'],
    gap: theme.spacing.sm,
    zIndex: 100,
  },
  toast: {
    backgroundColor: theme.colors.surfaceElevated,
    borderRadius: theme.radius.lg,
    borderLeftWidth: 3,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.glassBorder,
    ...theme.shadows.soft,
    gap: theme.spacing.xs,
  },
});
