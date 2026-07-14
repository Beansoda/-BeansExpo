import { ExperienceLevel } from '@/types/profile';
import { MuscleGroup } from '@/types/readiness';
import { DecisionConfidence } from '@/types/session';
import { roundToIncrement } from '@/business/session/nextSetDecision';

export interface WeightInitInput {
  exerciseId: string;
  muscle: MuscleGroup;
  isBodyweight: boolean;
  experience: ExperienceLevel;
  bodyWeightKg: number;
  previousSetWeight?: number | null;
  historyWeight?: number | null;
  userStartingWeight?: number | null;
}

export interface WeightInitResult {
  suggestedWeight: number;
  confidence: DecisionConfidence;
  needsStartingWeight: boolean;
  source:
    | 'previous_set'
    | 'history'
    | 'user'
    | 'default'
    | 'bodyweight';
  reason: string;
}

function muscleDefaultFactor(muscle: MuscleGroup): number {
  switch (muscle) {
    case 'legs':
      return 0.45;
    case 'back':
      return 0.35;
    case 'chest':
      return 0.3;
    case 'shoulders':
      return 0.18;
    case 'arms':
      return 0.12;
    case 'core':
      return 0.05;
  }
}

function experienceFactor(experience: ExperienceLevel): number {
  switch (experience) {
    case 'beginner':
      return 0.55;
    case 'intermediate':
      return 0.75;
    case 'advanced':
      return 0.9;
  }
}

export function initializeSuggestedWeight(
  input: WeightInitInput,
): WeightInitResult {
  if (input.isBodyweight) {
    return {
      suggestedWeight: 0,
      confidence: 'high',
      needsStartingWeight: false,
      source: 'bodyweight',
      reason: 'Bodyweight movement — track reps first.',
    };
  }

  if (input.previousSetWeight != null && input.previousSetWeight > 0) {
    return {
      suggestedWeight: roundToIncrement(input.previousSetWeight),
      confidence: 'high',
      needsStartingWeight: false,
      source: 'previous_set',
      reason: 'Using the previous set in this session.',
    };
  }

  if (input.historyWeight != null && input.historyWeight > 0) {
    return {
      suggestedWeight: roundToIncrement(input.historyWeight),
      confidence: 'medium',
      needsStartingWeight: false,
      source: 'history',
      reason: 'Using your last logged weight for this exercise.',
    };
  }

  if (input.userStartingWeight != null && input.userStartingWeight > 0) {
    return {
      suggestedWeight: roundToIncrement(input.userStartingWeight),
      confidence: 'medium',
      needsStartingWeight: false,
      source: 'user',
      reason: 'Using your starting weight.',
    };
  }

  const raw =
    input.bodyWeightKg *
    muscleDefaultFactor(input.muscle) *
    experienceFactor(input.experience);
  const suggested = roundToIncrement(Math.max(5, raw), 2.5);

  return {
    suggestedWeight: suggested,
    confidence: 'low',
    needsStartingWeight: true,
    source: 'default',
    reason:
      'Conservative default from body weight and experience — confirm a starting load.',
  };
}
