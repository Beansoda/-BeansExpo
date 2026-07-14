import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';

import { AppHeader } from '@/components/layout/AppHeader';
import { SafeAreaScreen } from '@/components/layout/SafeAreaScreen';
import { Section } from '@/components/layout/Section';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ProgressBar } from '@/components/ui/ProgressBar';
import {
  averageMuscleSoreness,
  greetingForHour,
  labelForEnergy,
  labelForSleep,
  labelForStatus,
  labelForTime,
  statusForScore,
} from '@/business/readiness/readinessRules';
import { labelForVolumeAdjustment } from '@/business/workout/workoutRules';
import { useOnboardingStore } from '@/store/onboardingStore';
import { useReadinessStore } from '@/store/readinessStore';
import { useWorkoutStore } from '@/store/workoutStore';
import { theme } from '@/theme';

export function HomeScreen() {
  const router = useRouter();
  const today = useReadinessStore((state) => state.today);
  const ensureToday = useReadinessStore((state) => state.ensureToday);
  const profile = useOnboardingStore((state) => state.profile);
  const workout = useWorkoutStore((state) => state.today);
  const ensureWorkoutForToday = useWorkoutStore(
    (state) => state.ensureWorkoutForToday,
  );
  const ensureWorkoutDate = useWorkoutStore((state) => state.ensureToday);

  useEffect(() => {
    ensureToday();
    ensureWorkoutDate();
  }, [ensureToday, ensureWorkoutDate]);

  useEffect(() => {
    if (
      profile &&
      today.completed &&
      today.recoveryScore != null
    ) {
      ensureWorkoutForToday(profile, today);
    }
  }, [ensureWorkoutForToday, profile, today]);

  const completed = today.completed && today.recoveryScore != null;
  const score = today.recoveryScore ?? 0;
  const status = statusForScore(score);
  const hour = new Date().getHours();

  return (
    <SafeAreaScreen testID="home-screen" scroll>
      <AppHeader
        title="Today"
        rightAction={
          <IconButton
            label="Settings"
            accessibilityLabel="Open settings"
            testID="home-settings"
            onPress={() => router.push('/settings')}
          />
        }
      />

      {!completed ? (
        <View style={styles.checkIn}>
          <AppText variant="label" color="accent">
            Beans
          </AppText>
          <AppText variant="display" style={styles.greeting}>
            {greetingForHour(hour)}, Beans
          </AppText>
          <AppText variant="body" color="textSecondary" style={styles.copy}>
            Complete today’s readiness before training.
          </AppText>
          <PrimaryButton
            label="Start Check-in"
            accessibilityLabel="Start Check-in"
            testID="start-check-in"
            onPress={() => {
              ensureToday();
              router.push('/readiness/sleep');
            }}
            style={styles.cta}
          />
        </View>
      ) : (
        <>
          <Section title="Recovery Score">
            <AppCard animated={false}>
              <AppText variant="display" style={styles.score}>
                {score}
              </AppText>
              <AppText variant="headline" color="accent">
                {labelForStatus(status)}
              </AppText>
              <ProgressBar
                progress={score / 100}
                style={styles.bar}
                accessibilityLabel={`Recovery score ${score}`}
              />
            </AppCard>
          </Section>

          <Section title="Today’s signals">
            <AppCard animated={false}>
              <MetricRow
                label="Sleep"
                value={today.sleep ? labelForSleep(today.sleep) : '—'}
              />
              <MetricRow
                label="Energy"
                value={today.energy ? labelForEnergy(today.energy) : '—'}
              />
              <MetricRow
                label="Stress"
                value={today.stress != null ? `${today.stress} / 5` : '—'}
              />
              <MetricRow
                label="Muscle Fatigue"
                value={`${averageMuscleSoreness(today.muscle).toFixed(1)} / 5`}
              />
              <MetricRow
                label="Available Time"
                value={today.time ? labelForTime(today.time) : '—'}
              />
            </AppCard>
          </Section>

          <Section title="Today’s Workout">
            <AppCard animated={false} testID="today-workout-card">
              {workout ? (
                <>
                  <AppText variant="headline">{workout.title}</AppText>
                  <AppText
                    variant="body"
                    color="textSecondary"
                    style={styles.workoutMeta}
                  >
                    {workout.exerciseCount} Exercises
                  </AppText>
                  <AppText variant="bodyStrong" style={styles.estimate}>
                    Estimated {workout.estimatedMinutes} min
                  </AppText>
                  <AppText variant="caption" color="textTertiary">
                    {labelForVolumeAdjustment(workout.volumeAdjustment)}
                  </AppText>
                  {workout.notes[0] ? (
                    <AppText
                      variant="caption"
                      color="textSecondary"
                      style={styles.note}
                    >
                      {workout.notes[0]}
                    </AppText>
                  ) : null}
                  <PrimaryButton
                    label="Start Workout"
                    accessibilityLabel="Start Workout"
                    testID="start-workout"
                    onPress={() => router.push('/workout')}
                    style={styles.workoutCta}
                  />
                </>
              ) : profile ? (
                <>
                  <AppText variant="body" color="textSecondary">
                    Couldn’t build today’s plan yet.
                  </AppText>
                  <PrimaryButton
                    label="Generate Workout"
                    accessibilityLabel="Generate Workout"
                    testID="generate-workout"
                    onPress={() => ensureWorkoutForToday(profile, today)}
                    style={styles.workoutCta}
                  />
                </>
              ) : (
                <AppText variant="body" color="textSecondary">
                  Finish onboarding to unlock today’s workout.
                </AppText>
              )}
            </AppCard>
          </Section>
        </>
      )}
    </SafeAreaScreen>
  );
}

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metricRow}>
      <AppText variant="caption" color="textTertiary">
        {label}
      </AppText>
      <AppText variant="bodyStrong">{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  checkIn: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: theme.spacing['4xl'],
    gap: theme.spacing.md,
  },
  greeting: {
    marginTop: theme.spacing.sm,
  },
  copy: {
    maxWidth: 320,
    marginBottom: theme.spacing.xl,
  },
  cta: {
    alignSelf: 'stretch',
  },
  score: {
    marginBottom: theme.spacing.xs,
  },
  bar: {
    marginTop: theme.spacing.lg,
  },
  metricRow: {
    minHeight: 52,
    justifyContent: 'center',
    gap: theme.spacing.xxs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.borderSubtle,
    paddingVertical: theme.spacing.sm,
  },
  workoutMeta: {
    marginTop: theme.spacing.sm,
  },
  estimate: {
    marginTop: theme.spacing.xs,
  },
  note: {
    marginTop: theme.spacing.sm,
    maxWidth: 320,
  },
  workoutCta: {
    marginTop: theme.spacing.xl,
    alignSelf: 'stretch',
  },
});
