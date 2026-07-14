import { EXERCISE_CATALOG } from '@/business/workout/workoutRules';
import { EquipmentId } from '@/types/profile';
import { MuscleGroup } from '@/types/readiness';
import { ExerciseDefinition, ExerciseDifficulty } from '@/types/workout';

export interface ReplaceExerciseInput {
  current: ExerciseDefinition;
  allowedEquipment: EquipmentId[];
  blockedMuscles: Set<MuscleGroup>;
  excludeIds: string[];
}

export interface ExerciseReplacementOption {
  exercise: ExerciseDefinition;
  reason: string;
  score: number;
}

function difficultyDistance(
  a: ExerciseDifficulty,
  b: ExerciseDifficulty,
): number {
  const rank = { beginner: 0, intermediate: 1, advanced: 2 };
  return Math.abs(rank[a] - rank[b]);
}

export function findReplacementOptions(
  input: ReplaceExerciseInput,
): ExerciseReplacementOption[] {
  const options: ExerciseReplacementOption[] = [];

  for (const exercise of EXERCISE_CATALOG) {
    if (exercise.id === input.current.id) {
      continue;
    }
    if (input.excludeIds.includes(exercise.id)) {
      continue;
    }
    if (exercise.muscle !== input.current.muscle) {
      continue;
    }
    if (input.blockedMuscles.has(exercise.muscle)) {
      continue;
    }
    if (
      !exercise.equipment.some((item) => input.allowedEquipment.includes(item))
    ) {
      continue;
    }

    const sharedSplit = exercise.splits.some((split) =>
      input.current.splits.includes(split),
    );
    const diffGap = difficultyDistance(
      exercise.difficulty,
      input.current.difficulty,
    );
    if (diffGap > 1) {
      continue;
    }

    let score = 10 - diffGap * 2;
    if (sharedSplit) {
      score += 3;
    }

    const reason = sharedSplit
      ? `Same primary muscle (${exercise.muscle}) and compatible movement pattern.`
      : `Same primary muscle (${exercise.muscle}) with similar difficulty.`;

    options.push({ exercise, reason, score });
  }

  return options.sort((a, b) => b.score - a.score);
}

export function pickBestReplacement(
  input: ReplaceExerciseInput,
): ExerciseReplacementOption | null {
  const options = findReplacementOptions(input);
  return options[0] ?? null;
}
