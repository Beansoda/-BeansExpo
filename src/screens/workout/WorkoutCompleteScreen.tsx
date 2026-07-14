import { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppHeader } from '@/components/layout/AppHeader';
import { SafeAreaScreen } from '@/components/layout/SafeAreaScreen';
import { Section } from '@/components/layout/Section';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { SecondaryButton } from '@/components/ui/SecondaryButton';
import {
  buildCompletionSummary,
  formatDuration,
} from '@/business/session/sessionMetrics';
import { useToast } from '@/hooks/useToast';
import { useWorkoutSessionStore } from '@/store/workoutSessionStore';
import { theme } from '@/theme';

export function WorkoutCompleteScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const session = useWorkoutSessionStore((state) => state.session);
  const markSaved = useWorkoutSessionStore((state) => state.markSaved);
  const clearSession = useWorkoutSessionStore((state) => state.clearSession);

  useEffect(() => {
    if (!session) {
      return;
    }
    // Do not force-complete an in-progress session opened by deep link.
  }, [session]);

  const summary = useMemo(
    () => (session ? buildCompletionSummary({ session }) : null),
    [session],
  );

  if (!session || !summary) {
    return (
      <SafeAreaScreen testID="workout-complete-empty">
        <AppHeader title="Complete" onBack={() => router.replace('/home')} />
        <AppText variant="body" color="textSecondary">
          No session summary available.
        </AppText>
        <PrimaryButton
          label="Return Home"
          onPress={() => router.replace('/home')}
          style={styles.cta}
        />
      </SafeAreaScreen>
    );
  }

  const terminal =
    session.sessionStatus === 'completed' ||
    session.sessionStatus === 'abandoned';
  const saved = Boolean(session.savedAt);

  if (!terminal) {
    return (
      <SafeAreaScreen testID="workout-complete-active">
        <AppHeader title="Complete" onBack={() => router.replace('/workout')} />
        <AppText variant="body" color="textSecondary">
          This workout is still in progress.
        </AppText>
        <PrimaryButton
          label="Back to Session"
          onPress={() => {
            const current =
              session.exercises[session.currentExerciseIndex]?.exerciseId;
            if (current) {
              router.replace(`/workout/${current}`);
            } else {
              router.replace('/workout');
            }
          }}
          style={styles.cta}
        />
      </SafeAreaScreen>
    );
  }

  return (
    <SafeAreaScreen scroll testID="workout-complete">
      <AppHeader title="Workout Complete" />

      <AppText variant="display" style={styles.title}>
        {session.sessionStatus === 'abandoned' ? 'Session ended' : 'Nice work'}
      </AppText>
      <AppText variant="body" color="textSecondary">
        {session.workoutPlanSnapshot.title}
      </AppText>

      <Section title="Stats">
        <AppCard animated={false}>
          <Row
            label="Total duration"
            value={formatDuration(summary.totalDurationSeconds)}
          />
          <Row
            label="Active duration"
            value={formatDuration(summary.activeDurationSeconds)}
          />
          <Row
            label="Exercises completed"
            value={`${summary.exercisesCompleted}`}
          />
          <Row label="Sets completed" value={`${summary.setsCompleted}`} />
          <Row label="Total volume" value={`${summary.totalVolume} kg`} />
          <Row label="Average RPE" value={`${summary.averageRpe || '—'}`} />
          <Row label="Pain reports" value={`${summary.painReports}`} />
          <Row
            label="Skipped exercises"
            value={`${summary.skippedExercises}`}
          />
        </AppCard>
      </Section>

      {summary.estimatedPrs.length > 0 ? (
        <Section title="Estimated PRs">
          <AppCard animated={false}>
            {summary.estimatedPrs.map((item) => (
              <AppText
                key={item}
                variant="body"
                color="textSecondary"
                style={styles.line}
              >
                {item}
              </AppText>
            ))}
          </AppCard>
        </Section>
      ) : null}

      <Section title="Summary">
        <AppCard animated={false} testID="completion-narrative">
          {summary.narrative.map((line) => (
            <AppText
              key={line}
              variant="body"
              color="textSecondary"
              style={styles.line}
            >
              {line}
            </AppText>
          ))}
        </AppCard>
      </Section>

      <PrimaryButton
        label={saved ? 'Saved' : 'Save Workout'}
        testID="save-workout"
        disabled={saved}
        onPress={() => {
          markSaved();
          showToast({
            title: 'Workout saved',
            message: 'Marked saved on this device.',
            variant: 'success',
          });
        }}
        style={styles.cta}
      />
      <SecondaryButton
        label="Return Home"
        testID="return-home"
        onPress={() => {
          clearSession();
          router.replace('/home');
        }}
        style={styles.cta}
      />
    </SafeAreaScreen>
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
  title: {
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  row: {
    minHeight: 48,
    justifyContent: 'center',
    gap: theme.spacing.xxs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.borderSubtle,
    paddingVertical: theme.spacing.sm,
  },
  line: {
    marginBottom: theme.spacing.sm,
    maxWidth: 360,
  },
  cta: {
    marginTop: theme.spacing.md,
    alignSelf: 'stretch',
  },
});
