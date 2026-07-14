import { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { RestTimerPanel } from '@/components/workout/RestTimerPanel';
import { AppHeader } from '@/components/layout/AppHeader';
import { SafeAreaScreen } from '@/components/layout/SafeAreaScreen';
import { AppCard } from '@/components/ui/AppCard';
import { AppChip } from '@/components/ui/AppChip';
import { AppInput } from '@/components/ui/AppInput';
import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { SecondaryButton } from '@/components/ui/SecondaryButton';
import { isExerciseSetsDone, formQualityLabel } from '@/business/session/sessionMetrics';
import { allowedEquipment } from '@/business/workout/workoutRules';
import { useToast } from '@/hooks/useToast';
import { useOnboardingStore } from '@/store/onboardingStore';
import { useReadinessStore } from '@/store/readinessStore';
import { useWorkoutSessionStore } from '@/store/workoutSessionStore';
import { MuscleGroup } from '@/types/readiness';
import { FormQuality, SessionExerciseState } from '@/types/session';
import { theme } from '@/theme';

const PAIN_BLOCKS: Record<string, MuscleGroup[]> = {
  shoulder: ['shoulders', 'chest', 'arms'],
  back: ['back', 'core'],
  knee: ['legs'],
  elbow: ['arms', 'chest'],
  ankle: ['legs'],
  hip: ['legs'],
};

export function ExerciseSessionScreen() {
  const router = useRouter();
  const { exerciseId } = useLocalSearchParams<{ exerciseId: string }>();
  const { showToast } = useToast();
  const profile = useOnboardingStore((state) => state.profile);
  const readiness = useReadinessStore((state) => state.today);

  const sessionStatus = useWorkoutSessionStore(
    (state) => state.session?.sessionStatus,
  );
  const currentExerciseIndex = useWorkoutSessionStore(
    (state) => state.session?.currentExerciseIndex ?? 0,
  );
  const exercises = useWorkoutSessionStore(
    (state) => state.session?.exercises ?? [],
  );
  const lastDecision = useWorkoutSessionStore(
    (state) => state.session?.lastDecision ?? null,
  );
  const hasSession = useWorkoutSessionStore((state) => state.session != null);

  const pauseSession = useWorkoutSessionStore((state) => state.pauseSession);
  const resumeSession = useWorkoutSessionStore((state) => state.resumeSession);
  const completeSet = useWorkoutSessionStore((state) => state.completeSet);
  const skipSet = useWorkoutSessionStore((state) => state.skipSet);
  const replaceExercise = useWorkoutSessionStore((state) => state.replaceExercise);
  const confirmStartingWeight = useWorkoutSessionStore(
    (state) => state.confirmStartingWeight,
  );
  const acknowledgePainStop = useWorkoutSessionStore(
    (state) => state.acknowledgePainStop,
  );
  const goToNextExercise = useWorkoutSessionStore((state) => state.goToNextExercise);
  const focusExercise = useWorkoutSessionStore((state) => state.focusExercise);
  const abandonSession = useWorkoutSessionStore((state) => state.abandonSession);

  useEffect(() => {
    if (typeof exerciseId === 'string' && exerciseId.length > 0) {
      focusExercise(exerciseId);
    }
  }, [exerciseId, focusExercise]);

  useEffect(() => {
    if (sessionStatus === 'completed' || sessionStatus === 'abandoned') {
      router.replace('/workout/complete');
    }
  }, [sessionStatus, router]);

  const exercise = useMemo(() => {
    if (exercises.length === 0) {
      return null;
    }
    return (
      exercises.find((item) => item.exerciseId === exerciseId) ??
      exercises[currentExerciseIndex] ??
      null
    );
  }, [exercises, exerciseId, currentExerciseIndex]);

  if (!hasSession || !exercise || !sessionStatus) {
    return (
      <SafeAreaScreen testID="exercise-session-empty">
        <AppHeader title="Session" onBack={() => router.replace('/workout')} />
        <AppText variant="body" color="textSecondary">
          No active workout session. Start from today’s plan.
        </AppText>
        <PrimaryButton
          label="Back to Plan"
          onPress={() => router.replace('/workout')}
          style={styles.cta}
        />
      </SafeAreaScreen>
    );
  }

  const total = exercises.length;
  const setsDone = isExerciseSetsDone(exercise);
  const paused = sessionStatus === 'paused';
  const loggingDisabled = paused;

  const confirmLeave = () => {
    Alert.alert('Leave workout?', 'Progress stays on this device. Session will pause.', [
      { text: 'Stay', style: 'cancel' },
      {
        text: 'Leave',
        style: 'destructive',
        onPress: () => {
          if (sessionStatus === 'active') {
            pauseSession();
          }
          router.replace('/workout');
        },
      },
    ]);
  };

  const handleReplace = (resetProgress = false) => {
    if (!profile || !readiness.equipment) {
      showToast({
        title: 'Cannot replace',
        message: 'Equipment context missing.',
        variant: 'error',
      });
      return;
    }
    const allowed = allowedEquipment(profile.equipment, readiness.equipment);
    const blocked: MuscleGroup[] = [];
    (Object.keys(readiness.muscle) as MuscleGroup[]).forEach((group) => {
      if (readiness.muscle[group] > 4) {
        blocked.push(group);
      }
    });
    if (readiness.hasPain) {
      for (const part of readiness.painParts) {
        blocked.push(...(PAIN_BLOCKS[part] ?? []));
      }
    }
    const nextId = replaceExercise(allowed, Array.from(new Set(blocked)), {
      resetProgress,
    });
    if (!nextId) {
      showToast({
        title: 'No replacement',
        message: 'No compatible exercise found for your equipment.',
        variant: 'info',
      });
      return;
    }
    showToast({
      title: 'Exercise replaced',
      message: 'Matched muscle, pattern, and available equipment.',
      variant: 'success',
    });
    router.replace(`/workout/${nextId}`);
  };

  const advanceAfterExercise = () => {
    const hasNext = goToNextExercise();
    const latest = useWorkoutSessionStore.getState().session;
    if (!hasNext || !latest || latest.sessionStatus === 'completed') {
      router.replace('/workout/complete');
      return;
    }
    const next = latest.exercises[latest.currentExerciseIndex];
    router.replace(`/workout/${next.exerciseId}`);
  };

  const handleEndWorkout = () => {
    Alert.alert('End workout early?', 'You can still view a summary.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'End',
        style: 'destructive',
        onPress: () => {
          abandonSession();
          router.replace('/workout/complete');
        },
      },
    ]);
  };

  const handleCompleteSet = (input: {
    weight: string;
    reps: string;
    rpe: string;
    formQuality: FormQuality;
    pain: boolean;
  }) => {
    if (paused) {
      showToast({
        title: 'Session paused',
        message: 'Resume before logging a set.',
        variant: 'info',
      });
      return;
    }

    if (exercise.needsStartingWeight && !exercise.isBodyweight) {
      const parsedStart = Number(input.weight);
      if (!Number.isFinite(parsedStart) || parsedStart <= 0) {
        showToast({
          title: 'Starting weight needed',
          message: 'Enter a conservative starting load first.',
          variant: 'info',
        });
        return;
      }
      confirmStartingWeight(parsedStart);
    }

    const actualWeight = Number(input.weight);
    const actualReps = Number(input.reps);
    const actualRpe = Number(input.rpe);

    if (
      !Number.isFinite(actualWeight) ||
      actualWeight < 0 ||
      !Number.isFinite(actualReps) ||
      actualReps < 1 ||
      !Number.isFinite(actualRpe) ||
      actualRpe < 1 ||
      actualRpe > 10
    ) {
      showToast({
        title: 'Check inputs',
        message: 'Weight ≥ 0, reps ≥ 1, and RPE between 1–10.',
        variant: 'info',
      });
      return;
    }

    const next = completeSet({
      actualWeight,
      actualReps,
      actualRpe,
      formQuality: input.formQuality,
      pain: input.pain,
    });

    if (!next) {
      showToast({
        title: 'Could not log set',
        message: 'Resume the session and try again.',
        variant: 'error',
      });
      return;
    }

    if (next.action === 'stop') {
      Alert.alert(
        'Pain reported',
        `${next.reason}\n\nBeans does not provide medical advice. If pain persists, seek a qualified professional.`,
        [
          {
            text: 'Replace Exercise',
            onPress: () => {
              acknowledgePainStop('replace');
              handleReplace(true);
            },
          },
          {
            text: 'End Exercise',
            onPress: () => {
              acknowledgePainStop('end_exercise');
              advanceAfterExercise();
            },
          },
          {
            text: 'End Workout',
            style: 'destructive',
            onPress: () => {
              acknowledgePainStop('end_workout');
              router.replace('/workout/complete');
            },
          },
        ],
      );
      return;
    }

    showToast({
      title: next.action.toUpperCase(),
      message: next.reason,
      variant: next.action === 'reduce' ? 'info' : 'success',
    });
  };

  return (
    <SafeAreaScreen scroll testID="exercise-session">
      <AppHeader
        title={`${currentExerciseIndex + 1} / ${total}`}
        onBack={confirmLeave}
        rightAction={
          <IconButton
            label={paused ? 'Resume' : 'Pause'}
            accessibilityLabel={paused ? 'Resume workout' : 'Pause workout'}
            testID="session-pause-toggle"
            onPress={() => (paused ? resumeSession() : pauseSession())}
          >
            <AppText variant="caption" color="accent">
              {paused ? 'Resume' : 'Pause'}
            </AppText>
          </IconButton>
        }
      />

      {paused ? (
        <AppText variant="caption" color="accent" style={styles.pausedBanner}>
          Session paused — resume to log sets.
        </AppText>
      ) : null}

      <AppText variant="display" style={styles.title}>
        {exercise.name}
      </AppText>
      <AppText variant="caption" color="textSecondary">
        {exercise.muscle} · {exercise.equipment.join(', ')}
      </AppText>

      <AppCard animated={false} style={styles.card}>
        <Meta label="Target sets" value={`${exercise.targetSets}`} />
        <Meta
          label="Rep range"
          value={`${exercise.targetRepMin}–${exercise.targetRepMax}`}
        />
        <Meta label="Target RPE" value={`${exercise.targetRpe}`} />
        <Meta
          label="Suggested weight"
          value={
            exercise.isBodyweight
              ? 'Bodyweight'
              : `${exercise.suggestedWeight} kg`
          }
        />
        <Meta label="Rest" value={`${exercise.restSeconds}s`} />
        <Meta label="Tempo" value={exercise.tempo} />
        <Meta label="Current set" value={`${exercise.currentSetNumber}`} />
      </AppCard>

      <View style={styles.demo} testID="exercise-demo-placeholder">
        <AppText variant="caption" color="textTertiary">
          Technique
        </AppText>
        <AppText variant="body" color="textSecondary" style={styles.demoCopy}>
          {exercise.coachNote}
        </AppText>
      </View>

      {exercise.needsStartingWeight ? (
        <AppText variant="caption" color="accent" style={styles.note}>
          Low confidence default — confirm starting weight below.
        </AppText>
      ) : null}

      {lastDecision ? (
        <AppCard animated={false} style={styles.decision} testID="next-set-decision">
          <AppText variant="headline">{lastDecision.action.toUpperCase()}</AppText>
          <AppText variant="body" color="textSecondary">
            {lastDecision.reason}
          </AppText>
          {!exercise.isBodyweight ? (
            <AppText variant="bodyStrong" style={styles.suggest}>
              Next: {lastDecision.suggestedWeight} kg
              {lastDecision.suggestedReps
                ? ` · aim ${lastDecision.suggestedReps} reps`
                : ''}
            </AppText>
          ) : null}
        </AppCard>
      ) : null}

      {!setsDone ? <RestTimerPanel /> : null}

      {!setsDone ? (
        <SetEntryForm
          key={`${exercise.exerciseId}-${exercise.currentSetNumber}-${exercise.suggestedWeight}`}
          exercise={exercise}
          disabled={loggingDisabled}
          onComplete={handleCompleteSet}
          onSkip={() => {
            if (paused) {
              showToast({
                title: 'Session paused',
                message: 'Resume before skipping a set.',
                variant: 'info',
              });
              return;
            }
            skipSet();
            showToast({ title: 'Set skipped', variant: 'info' });
          }}
        />
      ) : (
        <PrimaryButton
          label="Next Exercise"
          onPress={advanceAfterExercise}
          testID="next-exercise"
          style={styles.cta}
        />
      )}

      <SecondaryButton
        label="Replace Exercise"
        onPress={() => handleReplace(false)}
        disabled={paused}
        testID="replace-exercise"
        style={styles.cta}
      />
      <SecondaryButton
        label="View Technique"
        onPress={() =>
          Alert.alert(
            exercise.name,
            `${exercise.coachNote}\n\nTempo ${exercise.tempo}. Stop for sharp pain.`,
          )
        }
        testID="view-technique"
        style={styles.cta}
      />
      <SecondaryButton
        label="End Workout"
        onPress={handleEndWorkout}
        testID="end-workout"
        style={styles.cta}
      />
    </SafeAreaScreen>
  );
}

function SetEntryForm({
  exercise,
  disabled,
  onComplete,
  onSkip,
}: {
  exercise: SessionExerciseState;
  disabled: boolean;
  onComplete: (input: {
    weight: string;
    reps: string;
    rpe: string;
    formQuality: FormQuality;
    pain: boolean;
  }) => void;
  onSkip: () => void;
}) {
  const [weight, setWeight] = useState(
    exercise.isBodyweight ? '0' : `${exercise.suggestedWeight || ''}`,
  );
  const [reps, setReps] = useState(`${exercise.targetRepMax}`);
  const [rpe, setRpe] = useState(`${exercise.targetRpe}`);
  const [formQuality, setFormQuality] = useState<FormQuality>('good');
  const [pain, setPain] = useState(false);

  return (
    <>
      <View style={styles.inputs}>
        <AppInput
          label="Actual weight (kg)"
          value={weight}
          onChangeText={setWeight}
          keyboardType="decimal-pad"
          disabled={disabled}
          testID="input-weight"
        />
        <AppInput
          label="Actual reps"
          value={reps}
          onChangeText={setReps}
          keyboardType="number-pad"
          disabled={disabled}
          testID="input-reps"
        />
        <AppInput
          label="Actual RPE (1–10)"
          value={rpe}
          onChangeText={setRpe}
          keyboardType="decimal-pad"
          disabled={disabled}
          testID="input-rpe"
        />
      </View>

      <AppText variant="caption" color="textTertiary" style={styles.label}>
        Form quality
      </AppText>
      <View style={styles.chips}>
        {(['good', 'okay', 'poor'] as FormQuality[]).map((value) => (
          <AppChip
            key={value}
            label={formQualityLabel(value)}
            selected={formQuality === value}
            disabled={disabled}
            onPress={() => setFormQuality(value)}
            testID={`form-${value}`}
          />
        ))}
      </View>

      <AppText variant="caption" color="textTertiary" style={styles.label}>
        Pain
      </AppText>
      <View style={styles.chips}>
        <AppChip
          label="No"
          selected={!pain}
          disabled={disabled}
          onPress={() => setPain(false)}
          testID="pain-no"
        />
        <AppChip
          label="Yes"
          selected={pain}
          disabled={disabled}
          onPress={() => setPain(true)}
          testID="pain-yes"
        />
      </View>

      <PrimaryButton
        label="Complete Set"
        onPress={() => onComplete({ weight, reps, rpe, formQuality, pain })}
        disabled={disabled}
        testID="complete-set"
        style={styles.cta}
      />
      <SecondaryButton
        label="Skip Set"
        onPress={onSkip}
        disabled={disabled}
        testID="skip-set"
        style={styles.cta}
      />
    </>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metaRow}>
      <AppText variant="caption" color="textTertiary">
        {label}
      </AppText>
      <AppText variant="bodyStrong">{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  pausedBanner: {
    marginBottom: theme.spacing.sm,
  },
  title: {
    marginTop: theme.spacing.xs,
  },
  card: {
    marginTop: theme.spacing.lg,
  },
  metaRow: {
    minHeight: 44,
    justifyContent: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.borderSubtle,
    paddingVertical: theme.spacing.sm,
    gap: theme.spacing.xxs,
  },
  demo: {
    marginTop: theme.spacing.lg,
    minHeight: 100,
    borderRadius: theme.radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.glassBorder,
    backgroundColor: theme.colors.glassFill,
    justifyContent: 'center',
    gap: theme.spacing.xs,
    padding: theme.spacing.lg,
  },
  demoCopy: {
    maxWidth: 360,
  },
  note: {
    marginTop: theme.spacing.md,
    maxWidth: 360,
  },
  decision: {
    marginTop: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  suggest: {
    marginTop: theme.spacing.xs,
  },
  inputs: {
    marginTop: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  label: {
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  cta: {
    marginTop: theme.spacing.md,
    alignSelf: 'stretch',
  },
});
