import { Alert, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppHeader } from '@/components/layout/AppHeader';
import { SafeAreaScreen } from '@/components/layout/SafeAreaScreen';
import { Section } from '@/components/layout/Section';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { SecondaryButton } from '@/components/ui/SecondaryButton';
import { labelForVolumeAdjustment } from '@/business/workout/workoutRules';
import { useOnboardingStore } from '@/store/onboardingStore';
import { useReadinessStore } from '@/store/readinessStore';
import { useWorkoutStore } from '@/store/workoutStore';
import { useWorkoutSessionStore } from '@/store/workoutSessionStore';
import { theme } from '@/theme';

export function WorkoutIndexScreen() {
  const router = useRouter();
  const workout = useWorkoutStore((state) => state.today);
  const profile = useOnboardingStore((state) => state.profile);
  const readinessEquipment = useReadinessStore((state) => state.today.equipment);
  const session = useWorkoutSessionStore((state) => state.session);
  const startSession = useWorkoutSessionStore((state) => state.startSession);
  const resumeSession = useWorkoutSessionStore((state) => state.resumeSession);
  const clearSession = useWorkoutSessionStore((state) => state.clearSession);

  const resumable =
    session != null &&
    (session.sessionStatus === 'active' || session.sessionStatus === 'paused');

  const openExercise = (exerciseId: string) => {
    router.push(`/workout/${exerciseId}`);
  };

  const beginFresh = () => {
    if (!workout || !profile || !readinessEquipment) {
      Alert.alert(
        'Workout unavailable',
        'Finish onboarding and today’s readiness before starting.',
      );
      return;
    }
    clearSession();
    const created = startSession(workout, profile, readinessEquipment);
    openExercise(created.exercises[0]?.exerciseId ?? workout.exercises[0].id);
  };

  const handleResume = () => {
    if (!session || !resumable) {
      return;
    }
    if (session.sessionStatus === 'paused') {
      resumeSession();
    }
    const current = session.exercises[session.currentExerciseIndex]?.exerciseId;
    if (current) {
      openExercise(current);
    }
  };

  const handleRestart = () => {
    Alert.alert(
      'Restart workout?',
      'This discards the in-progress session and starts fresh from today’s plan.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restart',
          style: 'destructive',
          onPress: beginFresh,
        },
      ],
    );
  };

  return (
    <SafeAreaScreen scroll testID="workout-screen">
      <AppHeader title="Workout" onBack={() => router.back()} />

      {!workout ? (
        <AppText variant="body" color="textSecondary">
          No workout planned for today. Complete readiness check-in first.
        </AppText>
      ) : (
        <>
          <Section title={workout.title}>
            <AppCard animated={false}>
              <AppText variant="body" color="textSecondary">
                {workout.exerciseCount} exercises · ~{workout.estimatedMinutes}{' '}
                min
              </AppText>
              <AppText
                variant="caption"
                color="textTertiary"
                style={styles.meta}
              >
                {labelForVolumeAdjustment(workout.volumeAdjustment)}
              </AppText>
              {workout.notes.map((note) => (
                <AppText
                  key={note}
                  variant="caption"
                  color="textSecondary"
                  style={styles.note}
                >
                  {note}
                </AppText>
              ))}
            </AppCard>
          </Section>

          <Section title="Exercises">
            <AppCard animated={false}>
              {workout.exercises.map((exercise, index) => (
                <View
                  key={exercise.id}
                  style={[
                    styles.row,
                    index === workout.exercises.length - 1 && styles.rowLast,
                  ]}
                  testID={`workout-exercise-${exercise.id}`}
                >
                  <AppText variant="bodyStrong">{exercise.name}</AppText>
                  <AppText variant="caption" color="textSecondary">
                    {exercise.sets}×{exercise.reps} · Rest {exercise.rest}s ·{' '}
                    {exercise.tempo}
                  </AppText>
                </View>
              ))}
            </AppCard>
          </Section>

          {resumable ? (
            <>
              <PrimaryButton
                label="Resume Session"
                onPress={handleResume}
                testID="resume-workout"
                style={styles.cta}
              />
              <SecondaryButton
                label="Restart Workout"
                onPress={handleRestart}
                testID="restart-workout"
                style={styles.cta}
              />
            </>
          ) : (
            <PrimaryButton
              label="Start Workout"
              onPress={beginFresh}
              testID="begin-workout"
              style={styles.cta}
            />
          )}
        </>
      )}
    </SafeAreaScreen>
  );
}

const styles = StyleSheet.create({
  meta: {
    marginTop: theme.spacing.sm,
  },
  note: {
    marginTop: theme.spacing.sm,
    maxWidth: 340,
  },
  row: {
    minHeight: 64,
    justifyContent: 'center',
    gap: theme.spacing.xxs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.borderSubtle,
    paddingVertical: theme.spacing.md,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  cta: {
    marginTop: theme.spacing.lg,
    alignSelf: 'stretch',
  },
});
