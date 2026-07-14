import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { EmptyState } from '@/components/feedback/EmptyState';
import { AppHeader } from '@/components/layout/AppHeader';
import { SafeAreaScreen } from '@/components/layout/SafeAreaScreen';
import { Section } from '@/components/layout/Section';
import { IconButton } from '@/components/ui/IconButton';
import { AppText } from '@/components/ui/AppText';

export function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaScreen testID="home-screen">
      <AppHeader
        title="今日训练"
        rightAction={
          <IconButton
            label="设置"
            accessibilityLabel="打开设置"
            testID="home-settings"
            onPress={() => router.push('/settings')}
          />
        }
      />
      <Section>
        <View style={styles.emptyWrap}>
          <EmptyState
            title="今天还没有训练计划"
            description="训练课表与纪录会在后续 Sprint 加入。现在可以先到设置查看基础选项。"
            actionLabel="前往设置"
            onAction={() => router.push('/settings')}
          />
        </View>
      </Section>
      <AppText variant="caption" color="textTertiary" style={styles.note}>
        Foundation shell · Sprint 1
      </AppText>
    </SafeAreaScreen>
  );
}

const styles = StyleSheet.create({
  emptyWrap: {
    minHeight: 280,
  },
  note: {
    textAlign: 'center',
    marginTop: 'auto',
  },
});
