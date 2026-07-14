import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { BottomActionBar } from '@/components/layout/BottomActionBar';
import { SafeAreaScreen } from '@/components/layout/SafeAreaScreen';
import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { theme } from '@/theme';

export function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaScreen
      testID="welcome-screen"
      bottomBar={
        <BottomActionBar>
          <PrimaryButton
            label="开始"
            accessibilityLabel="开始"
            testID="welcome-start"
            onPress={() => router.push('/onboarding/gender')}
          />
        </BottomActionBar>
      }
    >
      <View style={styles.content}>
        <AppText variant="label" color="accent">
          Beans
        </AppText>
        <AppText variant="display" style={styles.title}>
          AI Fitness Coach
        </AppText>
        <AppText variant="body" color="textSecondary" style={styles.copy}>
          安静、高级、可持续的训练伴侣——帮你专注今天该做的事。
        </AppText>
      </View>
    </SafeAreaScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: theme.spacing.md,
    paddingBottom: theme.spacing['4xl'],
  },
  title: {
    marginTop: theme.spacing.sm,
  },
  copy: {
    maxWidth: 320,
  },
});
