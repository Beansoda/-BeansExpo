import { MuscleGroup } from '@/types/readiness';
import { FormQuality, NextSetDecision } from '@/types/session';

export interface NextSetDecisionInput {
  actualWeight: number;
  actualReps: number;
  targetRepMin: number;
  targetRepMax: number;
  targetRpe: number;
  actualRpe: number;
  formQuality: FormQuality;
  pain: boolean;
  muscle: MuscleGroup;
  isBodyweight: boolean;
  weightIncrement?: number;
}

function clampWeight(value: number): number {
  return Math.max(0, value);
}

export function roundToIncrement(
  weight: number,
  increment = 2.5,
): number {
  if (weight <= 0) {
    return 0;
  }
  return Math.round(weight / increment) * increment;
}

export function defaultIncrement(
  muscle: MuscleGroup,
  isBodyweight: boolean,
): number {
  if (isBodyweight) {
    return 0;
  }
  if (muscle === 'legs') {
    return 2.5;
  }
  return 1;
}

function reducePercent(weight: number, percent: number, increment: number): number {
  return roundToIncrement(weight * (1 - percent), increment || 2.5);
}

function increaseLoad(input: NextSetDecisionInput, increment: number): number {
  const isLower = input.muscle === 'legs';
  if (input.isBodyweight) {
    return 0;
  }
  const bump = isLower
    ? increment >= 2.5
      ? 5
      : 2.5
    : increment <= 1
      ? 1
      : 2.5;
  return roundToIncrement(input.actualWeight + bump, increment || bump);
}

/**
 * Deterministic next-set recommendation. No AI.
 */
export function decideNextSet(input: NextSetDecisionInput): NextSetDecision {
  const increment = input.weightIncrement ?? defaultIncrement(input.muscle, input.isBodyweight);

  if (input.pain) {
    return {
      action: 'stop',
      suggestedWeight: clampWeight(input.actualWeight),
      reason:
        'Pain reported — stop this set. Choose replace exercise, end exercise, or end workout. This is not medical advice.',
      confidence: 'high',
    };
  }

  if (input.formQuality === 'poor') {
    return {
      action: 'reduce',
      suggestedWeight: reducePercent(input.actualWeight, 0.1, increment || 2.5),
      reason: 'Form quality was poor — reduce load by about 10%.',
      confidence: 'high',
    };
  }

  if (input.actualRpe >= 10) {
    const percent = input.actualRpe > 10 ? 0.075 : 0.05;
    return {
      action: 'reduce',
      suggestedWeight: reducePercent(input.actualWeight, percent, increment || 2.5),
      reason: `RPE ${input.actualRpe} is at the limit — reduce load by ${(percent * 100).toFixed(1).replace(/\.0$/, '')}%.`,
      confidence: 'high',
    };
  }

  if (input.actualReps < input.targetRepMin) {
    return {
      action: 'reduce',
      suggestedWeight: reducePercent(input.actualWeight, 0.0625, increment || 2.5),
      reason: `Reps below target min (${input.targetRepMin}) — reduce load by ~6%.`,
      confidence: 'medium',
    };
  }

  const canIncrease =
    input.actualReps >= input.targetRepMax &&
    input.actualRpe <= input.targetRpe - 1 &&
    input.formQuality === 'good' &&
    input.pain === false;

  if (canIncrease) {
    if (input.isBodyweight) {
      return {
        action: 'increase',
        suggestedWeight: 0,
        suggestedReps: input.actualReps + 1,
        reason: 'Strong set — add 1–2 reps before adding external load.',
        confidence: 'medium',
      };
    }

    return {
      action: 'increase',
      suggestedWeight: increaseLoad(input, increment || 2.5),
      reason:
        input.muscle === 'legs'
          ? 'Top reps with room to spare — add 2.5–5 kg for the next set.'
          : 'Top reps with room to spare — add 1–2.5 kg for the next set.',
      confidence: 'high',
    };
  }

  return {
    action: 'maintain',
    suggestedWeight: roundToIncrement(input.actualWeight, increment || 2.5),
    reason: 'Stay at this load and chase solid reps with crisp form.',
    confidence: 'medium',
  };
}
