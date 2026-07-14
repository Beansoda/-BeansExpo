import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppHeader } from '@/components/layout/AppHeader';
import { BottomActionBar } from '@/components/layout/BottomActionBar';
import { SafeAreaScreen } from '@/components/layout/SafeAreaScreen';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { SecondaryButton } from '@/components/ui/SecondaryButton';
import { useAppStore } from '@/store/appStore';
import { theme } from '@/theme';

export function OnboardingScreen() {
  const router = useRouter();
  const setHasCompletedOnboarding = useAppStore(
    (state) => state.setHasCompletedOnboarding,
  );

  const continueToHome = () => {
    setHasCompletedOnboarding(true);
    router.replace('/home');
  };

  return (
    <SafeAreaScreen
      testID="onboarding-screen"
      bottomBar={
        <BottomActionBar>
          <PrimaryButton
            label="继续"
            accessibilityLabel="继续"
            testID="onboarding-continue"
            onPress={continueToHome}
          />
          <SecondaryButton
            label="返回"
            accessibilityLabel="返回"
            testID="onboarding-back"
            onPress={() => router.back()}
          />
        </BottomActionBar>
      }
    >
      <AppHeader title="Onboarding" onBack={() => router.back()} />
      <View style={styles.body}>
        <AppCard>
          <AppText variant="headline">个人资料建立将在 Sprint 2 完成</AppText>
          <AppText variant="body" color="textSecondary" style={styles.copy}>
            这一步先打通导航与基础架构。资料收集与训练设定会在下一阶段加入。
          </AppText>
        </AppCard>
      </View>
    </SafeAreaScreen>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
    justifyContent: 'center',
  },
  copy: {
    marginTop: theme.spacing.md,
  },
});
