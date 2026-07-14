import { StyleSheet, View } from 'react-native';

import { OptionCard } from '@/components/onboarding/OptionCard';
import { ReadinessShell } from '@/components/readiness/ReadinessShell';
import { AppText } from '@/components/ui/AppText';
import { PAIN_PART_OPTIONS } from '@/business/readiness/readinessRules';
import { useReadinessStore } from '@/store/readinessStore';
import { theme } from '@/theme';

export function PainScreen() {
  const hasPain = useReadinessStore((state) => state.today.hasPain);
  const painParts = useReadinessStore((state) => state.today.painParts);
  const setHasPain = useReadinessStore((state) => state.setHasPain);
  const togglePainPart = useReadinessStore((state) => state.togglePainPart);

  return (
    <ReadinessShell stepId="pain" testID="readiness-pain">
      <OptionCard
        title="No"
        description="No sharp or concerning pain."
        selected={hasPain === false}
        onPress={() => setHasPain(false)}
        testID="pain-no"
      />
      <OptionCard
        title="Yes"
        description="I have pain that needs caution."
        selected={hasPain === true}
        onPress={() => setHasPain(true)}
        testID="pain-yes"
      />

      {hasPain ? (
        <View style={styles.parts}>
          <AppText variant="caption" color="textTertiary" style={styles.hint}>
            Choose body part
          </AppText>
          {PAIN_PART_OPTIONS.map((option) => (
            <OptionCard
              key={option.id}
              title={option.title}
              selected={painParts.includes(option.id)}
              onPress={() => togglePainPart(option.id)}
              testID={`pain-part-${option.id}`}
            />
          ))}
        </View>
      ) : null}
    </ReadinessShell>
  );
}

const styles = StyleSheet.create({
  parts: {
    marginTop: theme.spacing.xl,
  },
  hint: {
    marginBottom: theme.spacing.md,
  },
});
