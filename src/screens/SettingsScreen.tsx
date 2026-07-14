import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppHeader } from '@/components/layout/AppHeader';
import { SafeAreaScreen } from '@/components/layout/SafeAreaScreen';
import { Section } from '@/components/layout/Section';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { Divider } from '@/components/ui/Divider';
import { useToast } from '@/hooks/useToast';
import { useAppStore } from '@/store/appStore';
import { useReadinessStore } from '@/store/readinessStore';
import { useWorkoutSessionStore } from '@/store/workoutSessionStore';
import { useWorkoutStore } from '@/store/workoutStore';
import { theme } from '@/theme';

interface SettingRowProps {
  title: string;
  value: string;
  onPress?: () => void;
  testID?: string;
}

function SettingRow({ title, value, onPress, testID }: SettingRowProps) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : 'text'}
      disabled={!onPress}
      onPress={onPress}
      testID={testID}
      style={styles.row}
    >
      <AppText variant="body">{title}</AppText>
      <AppText variant="caption" color="textSecondary">
        {value}
      </AppText>
    </Pressable>
  );
}

export function SettingsScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const preferredTheme = useAppStore((state) => state.preferredTheme);
  const reduceMotion = useAppStore((state) => state.reduceMotion);
  const setReduceMotion = useAppStore((state) => state.setReduceMotion);
  const clearTodayReadiness = useReadinessStore(
    (state) => state.clearTodayReadiness,
  );
  const clearTodayWorkout = useWorkoutStore((state) => state.clearTodayWorkout);
  const clearSession = useWorkoutSessionStore((state) => state.clearSession);

  const confirmResetReadiness = () => {
    Alert.alert(
      'Reset today’s readiness?',
      'This clears today’s check-in and workout plan only. Your profile stays unchanged.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await clearTodayReadiness();
            await clearTodayWorkout();
            clearSession();
            showToast({
              title: 'Readiness reset',
              message: 'Home is ready for a new check-in.',
              variant: 'success',
            });
          },
        },
      ],
    );
  };

  return (
    <SafeAreaScreen scroll testID="settings-screen">
      <AppHeader title="设置" onBack={() => router.back()} />
      <Section title="基础设置" subtitle="Sprint 1 仅展示本地偏好，不连接账号或付费。">
        <AppCard animated={false}>
          <SettingRow title="外观" value={preferredTheme} testID="setting-theme" />
          <Divider style={styles.divider} />
          <SettingRow
            title="减少动画"
            value={reduceMotion ? '开启' : '关闭'}
            onPress={() => setReduceMotion(!reduceMotion)}
            testID="setting-reduce-motion"
          />
          <Divider style={styles.divider} />
          <SettingRow
            title="测试 Toast"
            value="轻触发送"
            onPress={() =>
              showToast({
                title: 'Foundation 正常',
                message: 'success / error / info 均可显示',
                variant: 'success',
              })
            }
            testID="setting-toast"
          />
          <Divider style={styles.divider} />
          <SettingRow title="版本" value="1.0.0-foundation" />
        </AppCard>
      </Section>

      {__DEV__ ? (
        <Section
          title="Developer Testing"
          subtitle="Local tools for Sprint 3 readiness QA. Not shown in production builds."
        >
          <AppCard animated={false}>
            <SettingRow
              title="Reset today's readiness"
              value="Clear check-in"
              onPress={confirmResetReadiness}
              testID="setting-reset-readiness"
            />
          </AppCard>
        </Section>
      ) : null}

      <View style={styles.spacer} />
    </SafeAreaScreen>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  divider: {
    marginVertical: theme.spacing.xs,
  },
  spacer: {
    height: theme.spacing['2xl'],
  },
});
