import { PlannedExercise } from '@/types/workout';
import {
  CompletionSummary,
  DecisionConfidence,
  FormQuality,
  SessionExerciseState,
  SetLog,
  WorkoutSession,
} from '@/types/session';

export function parseRepRange(reps: string): {
  min: number;
  max: number;
  isTimed: boolean;
} {
  const timed = /s|min/i.test(reps);
  const match = reps.match(/(\d+)/);
  const value = match ? Number(match[1]) : 8;
  if (timed) {
    return { min: value, max: value, isTimed: true };
  }
  return {
    min: Math.max(1, value - 1),
    max: value,
    isTimed: false,
  };
}

export function targetRpeForExperience(
  experience: 'beginner' | 'intermediate' | 'advanced',
): number {
  switch (experience) {
    case 'beginner':
      return 7;
    case 'intermediate':
      return 8;
    case 'advanced':
      return 8.5;
  }
}

export function coachNoteForExercise(exercise: PlannedExercise): string {
  return `Own every rep of ${exercise.name}. Tempo ${exercise.tempo}, rest ${exercise.rest}s between sets. Stop for sharp pain.`;
}

export function isBodyweightExercise(exercise: {
  equipment: string[];
}): boolean {
  return (
    exercise.equipment.includes('bodyweight') &&
    !exercise.equipment.some((item) =>
      ['barbell', 'dumbbells', 'machines', 'full_gym'].includes(item),
    )
  );
}

export function calculateTotalVolume(logs: SetLog[]): number {
  return logs
    .filter((log) => !log.skipped && !log.pain)
    .reduce((sum, log) => sum + log.actualWeight * log.actualReps, 0);
}

export function averageRpe(logs: SetLog[]): number {
  const usable = logs.filter((log) => !log.skipped);
  if (usable.length === 0) {
    return 0;
  }
  const total = usable.reduce((sum, log) => sum + log.actualRpe, 0);
  return Math.round((total / usable.length) * 10) / 10;
}

export function estimatedPrs(
  logs: SetLog[],
  exercises: SessionExerciseState[],
): string[] {
  const nameById = new Map(
    exercises.map((item) => [item.exerciseId, item.name] as const),
  );
  const bestByExercise = new Map<string, SetLog>();
  for (const log of logs) {
    if (log.skipped || log.pain || log.actualWeight <= 0) {
      continue;
    }
    const current = bestByExercise.get(log.exerciseId);
    const score = log.actualWeight * log.actualReps;
    const currentScore = current
      ? current.actualWeight * current.actualReps
      : 0;
    if (!current || score > currentScore) {
      bestByExercise.set(log.exerciseId, log);
    }
  }

  return Array.from(bestByExercise.values())
    .filter((log) => log.actualRpe >= 8 && log.formQuality === 'good')
    .slice(0, 3)
    .map((log) => {
      const name = nameById.get(log.exerciseId) ?? log.exerciseId;
      return `${name}: ${log.actualWeight} kg × ${log.actualReps} @ RPE ${log.actualRpe}`;
    });
}

export function buildCompletionSummary(input: {
  session: WorkoutSession;
  now?: Date;
}): CompletionSummary {
  const now = input.now ?? new Date();
  const started = input.session.startedAt
    ? new Date(input.session.startedAt).getTime()
    : now.getTime();
  const totalDurationSeconds = Math.max(
    0,
    Math.round((now.getTime() - started) / 1000),
  );
  const activeDurationSeconds = Math.max(
    0,
    totalDurationSeconds - input.session.totalPausedSeconds,
  );

  const logs = input.session.setLogs;
  const setsCompleted = logs.filter((log) => !log.skipped).length;
  const painReports = logs.filter((log) => log.pain).length;
  const volume = calculateTotalVolume(logs);
  const avg = averageRpe(logs);
  const prs = estimatedPrs(logs, input.session.exercises);

  const narrative: string[] = [];

  if (avg > 0 && avg <= 8.5) {
    narrative.push('Overall intensity was within target.');
  } else if (avg > 8.5) {
    narrative.push(
      'Overall intensity ran high — recover well before heavy work.',
    );
  } else {
    narrative.push('Limited set data logged — keep session notes next time.');
  }

  const toughest = [...logs]
    .filter((log) => !log.skipped)
    .sort((a, b) => b.actualRpe - a.actualRpe)[0];
  if (toughest) {
    const exercise = input.session.exercises.find(
      (item) => item.exerciseId === toughest.exerciseId,
    );
    narrative.push(
      `${exercise?.name ?? toughest.exerciseId} reached RPE ${toughest.actualRpe} on set ${toughest.setNumber}.`,
    );
  }

  if (painReports > 0) {
    narrative.push(
      'Pain was reported — keep loads conservative and skip aggravating patterns.',
    );
  } else if (toughest && toughest.actualReps >= toughest.targetRepMax) {
    narrative.push(
      'Maintain weight next session and aim for one more clean repetition.',
    );
  } else {
    narrative.push(
      'Repeat this load next session with sharper set-to-set consistency.',
    );
  }

  return {
    totalDurationSeconds,
    activeDurationSeconds,
    exercisesCompleted: input.session.completedExerciseIds.length,
    setsCompleted,
    totalVolume: Math.round(volume),
    averageRpe: avg,
    painReports,
    skippedExercises: input.session.skippedExerciseIds.length,
    estimatedPrs: prs,
    narrative,
  };
}

export function formQualityLabel(value: FormQuality): string {
  switch (value) {
    case 'good':
      return 'Good';
    case 'okay':
      return 'Okay';
    case 'poor':
      return 'Poor';
  }
}

export function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${`${seconds}`.padStart(2, '0')}`;
}

export function createSessionExercise(
  exercise: PlannedExercise,
  extras: {
    targetRpe: number;
    suggestedWeight: number;
    weightConfidence: DecisionConfidence;
    needsStartingWeight: boolean;
    isBodyweight: boolean;
    coachNote: string;
  },
): SessionExerciseState {
  const range = parseRepRange(exercise.reps);
  return {
    exerciseId: exercise.id,
    originalExerciseId: exercise.id,
    name: exercise.name,
    muscle: exercise.muscle,
    equipment: exercise.equipment,
    difficulty: exercise.difficulty,
    targetSets: exercise.sets,
    reps: exercise.reps,
    targetRepMin: range.min,
    targetRepMax: range.max,
    targetRpe: extras.targetRpe,
    restSeconds: exercise.rest,
    tempo: exercise.tempo,
    coachNote: extras.coachNote,
    suggestedWeight: extras.suggestedWeight,
    weightConfidence: extras.weightConfidence,
    needsStartingWeight: extras.needsStartingWeight,
    isBodyweight: extras.isBodyweight,
    currentSetNumber: 1,
    completedSetCount: 0,
    skipped: false,
  };
}

export function isExerciseSetsDone(exercise: SessionExerciseState): boolean {
  return (
    exercise.completedSetCount >= exercise.targetSets ||
    exercise.currentSetNumber > exercise.targetSets
  );
}
