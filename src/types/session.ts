export type FormQuality = 'good' | 'okay' | 'poor';

export type SessionStatus =
  | 'not_started'
  | 'active'
  | 'paused'
  | 'completed'
  | 'abandoned';

export type NextSetAction = 'increase' | 'maintain' | 'reduce' | 'stop';

export type DecisionConfidence = 'low' | 'medium' | 'high';

export type SetLog = {
  id: string;
  workoutSessionId: string;
  exerciseId: string;
  setNumber: number;
  targetWeight?: number;
  actualWeight: number;
  targetRepMin: number;
  targetRepMax: number;
  actualReps: number;
  targetRpe: number;
  actualRpe: number;
  formQuality: FormQuality;
  pain: boolean;
  completedAt: string;
  skipped?: boolean;
};

export type NextSetDecision = {
  action: NextSetAction;
  suggestedWeight: number;
  suggestedReps?: number;
  reason: string;
  confidence: DecisionConfidence;
};

export type ReplacementRecord = {
  fromExerciseId: string;
  toExerciseId: string;
  reason: string;
  at: string;
};

export type RestTimerState = {
  running: boolean;
  durationSeconds: number;
  remainingSeconds: number;
  endsAt: number | null;
  pausedRemaining: number | null;
};

export type SessionExerciseState = {
  exerciseId: string;
  originalExerciseId: string;
  name: string;
  muscle: import('@/types/readiness').MuscleGroup;
  equipment: import('@/types/profile').EquipmentId[];
  difficulty: import('@/types/workout').ExerciseDifficulty;
  targetSets: number;
  reps: string;
  targetRepMin: number;
  targetRepMax: number;
  targetRpe: number;
  restSeconds: number;
  tempo: string;
  coachNote: string;
  suggestedWeight: number;
  weightConfidence: DecisionConfidence;
  needsStartingWeight: boolean;
  isBodyweight: boolean;
  currentSetNumber: number;
  completedSetCount: number;
  skipped: boolean;
};

export type WorkoutSession = {
  sessionId: string;
  startedAt: string | null;
  pausedAt: string | null;
  totalPausedSeconds: number;
  currentExerciseIndex: number;
  currentSetNumber: number;
  setLogs: SetLog[];
  completedExerciseIds: string[];
  skippedExerciseIds: string[];
  replacementHistory: ReplacementRecord[];
  sessionStatus: SessionStatus;
  workoutPlanSnapshot: import('@/types/workout').TodayWorkout;
  exercises: SessionExerciseState[];
  lastDecision: NextSetDecision | null;
  restTimer: RestTimerState;
  savedAt: string | null;
};

export type ExerciseHistoryEntry = {
  exerciseId: string;
  lastWeight: number;
  lastReps: number;
  lastRpe: number;
  updatedAt: string;
};

export type CompletionSummary = {
  totalDurationSeconds: number;
  activeDurationSeconds: number;
  exercisesCompleted: number;
  setsCompleted: number;
  totalVolume: number;
  averageRpe: number;
  painReports: number;
  skippedExercises: number;
  estimatedPrs: string[];
  narrative: string[];
};
