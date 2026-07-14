import { StyleSheet } from 'react-native';

import { DayPicker } from '@/components/onboarding/DayPicker';
import { OnboardingShell } from '@/components/onboarding/OnboardingShell';
import { AppText } from '@/components/ui/AppText';
import { useOnboardingStore } from '@/store/onboardingStore';
import { theme } from '@/theme';

export function DaysScreen() {
  const trainingDays = useOnboardingStore((state) => state.draft.trainingDays);
  const toggleTrainingDay = useOnboardingStore(
    (state) => state.toggleTrainingDay,
  );

  return (
    <OnboardingShell stepId="days" testID="onboarding-days">
      <DayPicker selected={trainingDays} onToggle={toggleTrainingDay} />
      <AppText variant="caption" color="textSecondary" style={styles.count}>
        {trainingDays.length === 0
          ? 'No days selected yet'
          : `${trainingDays.length} day${trainingDays.length === 1 ? '' : 's'} selected`}
      </AppText>
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({
  count: {
    marginTop: theme.spacing.xl,
    textAlign: 'center',
  },
});
