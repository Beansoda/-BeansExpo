import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { ReadinessShell } from '@/components/readiness/ReadinessShell';
import { AppText } from '@/components/ui/AppText';
import {
  averageMuscleSoreness,
  computeRecovery,
  labelForEnergy,
  labelForEquipment,
  labelForMood,
  labelForRecommendation,
  labelForSleep,
  labelForStatus,
  labelForTime,
  PAIN_PART_OPTIONS,
  recommendationCopy,
  validateReadinessComplete,
} from '@/business/readiness/readinessRules';
import { useToast } from '@/hooks/useToast';
import { useOnboardingStore } from '@/store/onboardingStore';
import { useReadinessStore } from '@/store/readinessStore';
import { useWorkoutStore } from '@/store/workoutStore';
import { theme } from '@/theme';

export function SummaryScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const today = useReadinessStore((state) => state.today);
  const completeCheckIn = useReadinessStore((state) => state.completeCheckIn);
  const profile = useOnboardingStore((state) => state.profile);
  const generateTodayWorkout = useWorkoutStore(
    (state) => state.generateTodayWorkout,
  );

  const preview =
    validateReadinessComplete(today).valid &&
    today.sleep &&
    today.energy &&
    today.stress != null &&
    today.hasPain != null
      ? computeRecovery(today)
      : null;

  const finish = () => {
    try {
      const completed = completeCheckIn();
      if (profile) {
        generateTodayWorkout(profile, completed);
      }
      showToast({
        title: 'Check-in saved',
        message: 'Today’s workout is ready on Home.',
        variant: 'success',
      });
      router.replace('/home');
    } catch (error) {
      showToast({
        title: 'Almost there',
        message:
          error instanceof Error ? error.message : 'Complete all steps first.',
        variant: 'info',
      });
    }
  };

  return (
    <ReadinessShell
      stepId="summary"
      continueLabel="Save check-in"
      onContinue={finish}
      testID="readiness-summary"
    >
      <View style={styles.card}>
        <Row
          label="Sleep"
          value={today.sleep ? labelForSleep(today.sleep) : '—'}
        />
        <Row
          label="Energy"
          value={today.energy ? labelForEnergy(today.energy) : '—'}
        />
        <Row
          label="Stress"
          value={today.stress != null ? `${today.stress}` : '—'}
        />
        <Row
          label="Muscle fatigue"
          value={`${averageMuscleSoreness(today.muscle).toFixed(1)} / 5`}
        />
        <Row
          label="Pain"
          value={
            today.hasPain == null
              ? '—'
              : today.hasPain
                ? `Yes (${
                    today.painParts
                      .map(
                        (part) =>
                          PAIN_PART_OPTIONS.find((option) => option.id === part)
                            ?.title ?? part,
                      )
                      .join(', ') || 'unspecified'
                  })`
                : 'No'
          }
        />
        <Row
          label="Available time"
          value={today.time ? labelForTime(today.time) : '—'}
        />
        <Row
          label="Equipment"
          value={today.equipment ? labelForEquipment(today.equipment) : '—'}
        />
        <Row
          label="Mood"
          value={today.mood ? labelForMood(today.mood) : '—'}
        />
      </View>

      {preview ? (
        <View style={styles.preview}>
          <AppText variant="caption" color="textTertiary">
            Estimated recovery
          </AppText>
          <AppText variant="display" style={styles.score}>
            {preview.score}
          </AppText>
          <AppText variant="bodyStrong" color="accent">
            {labelForStatus(preview.status)} ·{' '}
            {labelForRecommendation(preview.recommendation)}
          </AppText>
          <AppText variant="caption" color="textSecondary" style={styles.copy}>
            {recommendationCopy(preview.recommendation)}
          </AppText>
        </View>
      ) : null}
    </ReadinessShell>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <AppText variant="caption" color="textTertiary">
        {label}
      </AppText>
      <AppText variant="bodyStrong">{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: theme.radius.xl,
    backgroundColor: theme.colors.glassFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.glassBorder,
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    ...theme.shadows.softSm,
  },
  row: {
    minHeight: 56,
    justifyContent: 'center',
    gap: theme.spacing.xxs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.borderSubtle,
    paddingVertical: theme.spacing.md,
  },
  preview: {
    gap: theme.spacing.sm,
  },
  score: {
    marginTop: theme.spacing.xs,
  },
  copy: {
    maxWidth: 320,
  },
});
