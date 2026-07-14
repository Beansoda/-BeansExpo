import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { pickBestReplacement } from '@/business/session/exerciseReplace';
import { decideNextSet } from '@/business/session/nextSetDecision';
import {
  addRestSeconds,
  completeRestTimer,
  createRestTimer,
  pauseRestTimer,
  resumeRestTimer,
  skipRestTimer,
  startRestTimer,
  tickRestTimer,
} from '@/business/session/restTimer';
import {
  coachNoteForExercise,
  createSessionExercise,
  isBodyweightExercise,
  targetRpeForExperience,
} from '@/business/session/sessionMetrics';
import { initializeSuggestedWeight } from '@/business/session/weightInit';
import { EXERCISE_CATALOG } from '@/business/workout/workoutRules';
import { EquipmentId, UserProfile } from '@/types/profile';
import { MuscleGroup, ReadinessEquipment } from '@/types/readiness';
import {
  ExerciseHistoryEntry,
  FormQuality,
  NextSetDecision,
  ReplacementRecord,
  SetLog,
  WorkoutSession,
} from '@/types/session';
import { PlannedExercise, TodayWorkout } from '@/types/workout';

function createId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function emptyRest() {
  return createRestTimer(0);
}

function accumulatePausedSeconds(session: WorkoutSession, now = Date.now()): number {
  if (!session.pausedAt) {
    return session.totalPausedSeconds;
  }
  return (
    session.totalPausedSeconds +
    Math.max(0, Math.round((now - new Date(session.pausedAt).getTime()) / 1000))
  );
}

function buildExercises(
  plan: TodayWorkout,
  profile: UserProfile,
  history: Record<string, ExerciseHistoryEntry>,
): WorkoutSession['exercises'] {
  const targetRpe = targetRpeForExperience(profile.experience);
  return plan.exercises.map((exercise) => {
    const bodyweight = isBodyweightExercise(exercise);
    const weight = initializeSuggestedWeight({
      exerciseId: exercise.id,
      muscle: exercise.muscle,
      isBodyweight: bodyweight,
      experience: profile.experience,
      bodyWeightKg: profile.weightKg,
      historyWeight: history[exercise.id]?.lastWeight ?? null,
    });

    return createSessionExercise(exercise, {
      targetRpe,
      suggestedWeight: weight.suggestedWeight,
      weightConfidence: weight.confidence,
      needsStartingWeight: weight.needsStartingWeight,
      isBodyweight: bodyweight,
      coachNote: coachNoteForExercise(exercise),
    });
  });
}

export interface WorkoutSessionState {
  session: WorkoutSession | null;
  history: Record<string, ExerciseHistoryEntry>;
  profileSnapshot: Pick<UserProfile, 'experience' | 'weightKg' | 'equipment'> | null;
  hasHydrated: boolean;
  startSession: (
    plan: TodayWorkout,
    profile: UserProfile,
    readinessEquipment?: ReadinessEquipment,
  ) => WorkoutSession;
  pauseSession: () => void;
  resumeSession: () => void;
  abandonSession: () => void;
  completeSession: () => void;
  markSaved: () => void;
  clearSession: () => void;
  completeSet: (input: {
    actualWeight: number;
    actualReps: number;
    actualRpe: number;
    formQuality: FormQuality;
    pain: boolean;
  }) => NextSetDecision | null;
  skipSet: () => void;
  skipExercise: () => void;
  replaceExercise: (
    allowed: EquipmentId[],
    blocked: MuscleGroup[],
    options?: { resetProgress?: boolean },
  ) => string | null;
  confirmStartingWeight: (weight: number) => void;
  acknowledgePainStop: (
    choice: 'replace' | 'end_exercise' | 'end_workout',
  ) => void;
  startRest: (seconds?: number) => void;
  pauseRest: () => void;
  resumeRest: () => void;
  addRest: (seconds: number) => void;
  skipRest: () => void;
  tickRest: () => boolean;
  goToNextExercise: () => boolean;
  focusExercise: (exerciseId: string) => void;
  setHasHydrated: (value: boolean) => void;
}

export const useWorkoutSessionStore = create<WorkoutSessionState>()(
  persist(
    (set, get) => ({
      session: null,
      history: {},
      profileSnapshot: null,
      hasHydrated: false,

      startSession: (plan, profile, readinessEquipment) => {
        void readinessEquipment;
        const exercises = buildExercises(plan, profile, get().history);
        const session: WorkoutSession = {
          sessionId: createId('session'),
          startedAt: new Date().toISOString(),
          pausedAt: null,
          totalPausedSeconds: 0,
          currentExerciseIndex: 0,
          currentSetNumber: 1,
          setLogs: [],
          completedExerciseIds: [],
          skippedExerciseIds: [],
          replacementHistory: [],
          sessionStatus: 'active',
          workoutPlanSnapshot: plan,
          exercises,
          lastDecision: null,
          restTimer: emptyRest(),
          savedAt: null,
        };
        set({
          session,
          profileSnapshot: {
            experience: profile.experience,
            weightKg: profile.weightKg,
            equipment: profile.equipment,
          },
        });
        return session;
      },

      pauseSession: () => {
        const session = get().session;
        if (!session || session.sessionStatus !== 'active') {
          return;
        }
        set({
          session: {
            ...session,
            sessionStatus: 'paused',
            pausedAt: new Date().toISOString(),
            restTimer: pauseRestTimer(session.restTimer),
          },
        });
      },

      resumeSession: () => {
        const session = get().session;
        if (!session || session.sessionStatus !== 'paused') {
          return;
        }
        const totalPausedSeconds = accumulatePausedSeconds(session);
        const shouldResumeRest =
          (session.restTimer.pausedRemaining ?? session.restTimer.remainingSeconds) >
          0;
        set({
          session: {
            ...session,
            sessionStatus: 'active',
            pausedAt: null,
            totalPausedSeconds,
            restTimer: shouldResumeRest
              ? resumeRestTimer(session.restTimer)
              : session.restTimer,
          },
        });
      },

      abandonSession: () => {
        const session = get().session;
        if (!session) {
          return;
        }
        set({
          session: {
            ...session,
            sessionStatus: 'abandoned',
            pausedAt: null,
            totalPausedSeconds: accumulatePausedSeconds(session),
            restTimer: skipRestTimer(session.restTimer),
          },
        });
      },

      completeSession: () => {
        const session = get().session;
        if (!session) {
          return;
        }
        if (
          session.sessionStatus === 'completed' ||
          session.sessionStatus === 'abandoned'
        ) {
          return;
        }
        set({
          session: {
            ...session,
            sessionStatus: 'completed',
            pausedAt: null,
            totalPausedSeconds: accumulatePausedSeconds(session),
            restTimer: skipRestTimer(session.restTimer),
          },
        });
      },

      markSaved: () => {
        const session = get().session;
        if (!session) {
          return;
        }
        set({
          session: {
            ...session,
            savedAt: new Date().toISOString(),
          },
        });
      },

      clearSession: () => set({ session: null }),

      completeSet: (input) => {
        const session = get().session;
        if (!session || session.sessionStatus !== 'active') {
          return null;
        }
        const exercise = session.exercises[session.currentExerciseIndex];
        if (!exercise || exercise.skipped) {
          return null;
        }

        const decision = decideNextSet({
          actualWeight: input.actualWeight,
          actualReps: input.actualReps,
          targetRepMin: exercise.targetRepMin,
          targetRepMax: exercise.targetRepMax,
          targetRpe: exercise.targetRpe,
          actualRpe: input.actualRpe,
          formQuality: input.formQuality,
          pain: input.pain,
          muscle: exercise.muscle,
          isBodyweight: exercise.isBodyweight,
        });

        const log: SetLog = {
          id: createId('set'),
          workoutSessionId: session.sessionId,
          exerciseId: exercise.exerciseId,
          setNumber: exercise.currentSetNumber,
          targetWeight: exercise.suggestedWeight,
          actualWeight: input.actualWeight,
          targetRepMin: exercise.targetRepMin,
          targetRepMax: exercise.targetRepMax,
          actualReps: input.actualReps,
          targetRpe: exercise.targetRpe,
          actualRpe: input.actualRpe,
          formQuality: input.formQuality,
          pain: input.pain,
          completedAt: new Date().toISOString(),
        };

        const exercises = session.exercises.map((item, index) => {
          if (index !== session.currentExerciseIndex) {
            return item;
          }
          return {
            ...item,
            completedSetCount: item.completedSetCount + 1,
            currentSetNumber: item.currentSetNumber + 1,
            suggestedWeight: decision.suggestedWeight,
            needsStartingWeight: false,
            weightConfidence: decision.confidence,
          };
        });

        const history = { ...get().history };
        if (!input.pain && !exercise.isBodyweight && input.actualWeight > 0) {
          history[exercise.exerciseId] = {
            exerciseId: exercise.exerciseId,
            lastWeight: input.actualWeight,
            lastReps: input.actualReps,
            lastRpe: input.actualRpe,
            updatedAt: new Date().toISOString(),
          };
        }

        const shouldRest = decision.action !== 'stop' && exercise.restSeconds > 0;

        set({
          history,
          session: {
            ...session,
            setLogs: [...session.setLogs, log],
            exercises,
            currentSetNumber:
              exercises[session.currentExerciseIndex].currentSetNumber,
            lastDecision: decision,
            restTimer: shouldRest
              ? startRestTimer(createRestTimer(exercise.restSeconds))
              : session.restTimer,
          },
        });

        return decision;
      },

      skipSet: () => {
        const session = get().session;
        if (!session || session.sessionStatus !== 'active') {
          return;
        }
        const exercise = session.exercises[session.currentExerciseIndex];
        if (!exercise) {
          return;
        }

        const log: SetLog = {
          id: createId('set'),
          workoutSessionId: session.sessionId,
          exerciseId: exercise.exerciseId,
          setNumber: exercise.currentSetNumber,
          targetWeight: exercise.suggestedWeight,
          actualWeight: 0,
          targetRepMin: exercise.targetRepMin,
          targetRepMax: exercise.targetRepMax,
          actualReps: 0,
          targetRpe: exercise.targetRpe,
          actualRpe: 0,
          formQuality: 'okay',
          pain: false,
          completedAt: new Date().toISOString(),
          skipped: true,
        };

        const exercises = session.exercises.map((item, index) =>
          index === session.currentExerciseIndex
            ? {
                ...item,
                currentSetNumber: item.currentSetNumber + 1,
                completedSetCount: item.completedSetCount + 1,
              }
            : item,
        );

        set({
          session: {
            ...session,
            setLogs: [...session.setLogs, log],
            exercises,
            currentSetNumber:
              exercises[session.currentExerciseIndex].currentSetNumber,
            lastDecision: {
              action: 'maintain',
              suggestedWeight: exercise.suggestedWeight,
              reason: 'Set skipped — keep the planned load.',
              confidence: 'low',
            },
          },
        });
      },

      skipExercise: () => {
        const session = get().session;
        if (!session) {
          return;
        }
        const exercise = session.exercises[session.currentExerciseIndex];
        if (!exercise) {
          return;
        }
        const exercises = session.exercises.map((item, index) =>
          index === session.currentExerciseIndex
            ? { ...item, skipped: true }
            : item,
        );
        set({
          session: {
            ...session,
            exercises,
            skippedExerciseIds: Array.from(
              new Set([...session.skippedExerciseIds, exercise.exerciseId]),
            ),
            restTimer: skipRestTimer(session.restTimer),
            lastDecision: null,
          },
        });
      },

      replaceExercise: (allowed, blocked, options) => {
        const session = get().session;
        const profile = get().profileSnapshot;
        if (!session) {
          return null;
        }
        const current = session.exercises[session.currentExerciseIndex];
        if (!current) {
          return null;
        }
        const definition =
          EXERCISE_CATALOG.find((item) => item.id === current.exerciseId) ??
          EXERCISE_CATALOG.find(
            (item) => item.id === current.originalExerciseId,
          );
        if (!definition) {
          return null;
        }

        const pick = pickBestReplacement({
          current: definition,
          allowedEquipment: allowed,
          blockedMuscles: new Set(blocked),
          excludeIds: session.exercises.map((item) => item.exerciseId),
        });
        if (!pick) {
          return null;
        }

        const planned: PlannedExercise = {
          id: pick.exercise.id,
          name: pick.exercise.name,
          muscle: pick.exercise.muscle,
          equipment: pick.exercise.equipment,
          difficulty: pick.exercise.difficulty,
          sets: current.targetSets,
          reps: pick.exercise.reps,
          rest: pick.exercise.rest,
          tempo: pick.exercise.tempo,
        };

        const weight = initializeSuggestedWeight({
          exerciseId: pick.exercise.id,
          muscle: pick.exercise.muscle,
          isBodyweight: isBodyweightExercise(pick.exercise),
          experience: profile?.experience ?? 'intermediate',
          bodyWeightKg: profile?.weightKg ?? 75,
          historyWeight: get().history[pick.exercise.id]?.lastWeight ?? null,
        });

        const replacement = createSessionExercise(planned, {
          targetRpe: current.targetRpe,
          suggestedWeight: weight.suggestedWeight,
          weightConfidence: weight.confidence,
          needsStartingWeight: weight.needsStartingWeight,
          isBodyweight: isBodyweightExercise(pick.exercise),
          coachNote: `${pick.reason} ${coachNoteForExercise(planned)}`,
        });
        const resetProgress = options?.resetProgress === true;
        replacement.currentSetNumber = resetProgress
          ? 1
          : current.currentSetNumber;
        replacement.completedSetCount = resetProgress
          ? 0
          : current.completedSetCount;
        replacement.originalExerciseId = current.originalExerciseId;

        const record: ReplacementRecord = {
          fromExerciseId: current.exerciseId,
          toExerciseId: pick.exercise.id,
          reason: pick.reason,
          at: new Date().toISOString(),
        };

        set({
          session: {
            ...session,
            exercises: session.exercises.map((item, index) =>
              index === session.currentExerciseIndex ? replacement : item,
            ),
            replacementHistory: [...session.replacementHistory, record],
            restTimer: skipRestTimer(session.restTimer),
            lastDecision: null,
          },
        });

        return pick.exercise.id;
      },

      confirmStartingWeight: (weight) => {
        const session = get().session;
        if (!session) {
          return;
        }
        set({
          session: {
            ...session,
            exercises: session.exercises.map((item, index) =>
              index === session.currentExerciseIndex
                ? {
                    ...item,
                    suggestedWeight: weight,
                    needsStartingWeight: false,
                    weightConfidence: 'medium',
                  }
                : item,
            ),
          },
        });
      },

      acknowledgePainStop: (choice) => {
        if (choice === 'end_workout') {
          get().abandonSession();
          return;
        }
        if (choice === 'end_exercise') {
          get().skipExercise();
        }
      },

      startRest: (seconds) => {
        const session = get().session;
        if (!session) {
          return;
        }
        const exercise = session.exercises[session.currentExerciseIndex];
        const duration = seconds ?? exercise?.restSeconds ?? 60;
        set({
          session: {
            ...session,
            restTimer: startRestTimer(createRestTimer(duration)),
          },
        });
      },

      pauseRest: () => {
        const session = get().session;
        if (!session) {
          return;
        }
        set({
          session: {
            ...session,
            restTimer: pauseRestTimer(session.restTimer),
          },
        });
      },

      resumeRest: () => {
        const session = get().session;
        if (!session) {
          return;
        }
        set({
          session: {
            ...session,
            restTimer: resumeRestTimer(session.restTimer),
          },
        });
      },

      addRest: (seconds) => {
        const session = get().session;
        if (!session) {
          return;
        }
        set({
          session: {
            ...session,
            restTimer: addRestSeconds(session.restTimer, seconds),
          },
        });
      },

      skipRest: () => {
        const session = get().session;
        if (!session) {
          return;
        }
        set({
          session: {
            ...session,
            restTimer: skipRestTimer(session.restTimer),
          },
        });
      },

      tickRest: () => {
        const session = get().session;
        if (!session) {
          return false;
        }
        const previous = session.restTimer.remainingSeconds;
        const next = tickRestTimer(session.restTimer);
        if (next === session.restTimer) {
          return false;
        }
        set({ session: { ...session, restTimer: next } });
        return previous > 0 && next.remainingSeconds === 0;
      },

      goToNextExercise: () => {
        const session = get().session;
        if (!session) {
          return false;
        }
        const current = session.exercises[session.currentExerciseIndex];
        let completedExerciseIds = session.completedExerciseIds;
        if (current && !current.skipped) {
          completedExerciseIds = Array.from(
            new Set([...completedExerciseIds, current.exerciseId]),
          );
        }

        const nextIndex = session.currentExerciseIndex + 1;
        if (nextIndex >= session.exercises.length) {
          set({
            session: {
              ...session,
              completedExerciseIds,
              sessionStatus: 'completed',
              restTimer: completeRestTimer(session.restTimer),
            },
          });
          return false;
        }

        set({
          session: {
            ...session,
            completedExerciseIds,
            currentExerciseIndex: nextIndex,
            currentSetNumber: session.exercises[nextIndex].currentSetNumber,
            lastDecision: null,
            restTimer: emptyRest(),
          },
        });
        return true;
      },

      focusExercise: (exerciseId) => {
        const session = get().session;
        if (!session) {
          return;
        }
        const index = session.exercises.findIndex(
          (item) => item.exerciseId === exerciseId,
        );
        if (index < 0 || index === session.currentExerciseIndex) {
          return;
        }
        set({
          session: {
            ...session,
            currentExerciseIndex: index,
            currentSetNumber: session.exercises[index].currentSetNumber,
          },
        });
      },

      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: 'beans-workout-session-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        session: state.session,
        history: state.history,
        profileSnapshot: state.profileSnapshot,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
