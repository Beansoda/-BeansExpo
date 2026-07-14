import {
  allowedEquipment,
  countBias,
  generateWorkout,
  labelForSplitDay,
  nextSplitDay,
  resolveSplitDay,
  splitTemplateForDays,
  targetExerciseCount,
  volumeAdjustmentForScore,
} from '@/business/workout/workoutRules';
import { WorkoutGenerationInput } from '@/types/workout';

function baseInput(
  overrides: Partial<WorkoutGenerationInput> = {},
): WorkoutGenerationInput {
  return {
    goal: 'build_muscle',
    experience: 'intermediate',
    age: 28,
    profileEquipment: ['barbell', 'dumbbells', 'machines', 'full_gym'],
    trainingDayCount: 3,
    recoveryScore: 90,
    sleep: '8plus',
    energy: 'excellent',
    stress: 1,
    availableTime: '60',
    readinessEquipment: 'gym',
    mood: 'normal',
    muscle: {
      chest: 1,
      back: 1,
      shoulders: 1,
      legs: 1,
      arms: 1,
      core: 1,
    },
    hasPain: false,
    painParts: [],
    lastSplitDay: null,
    ...overrides,
  };
}

describe('workoutRules', () => {
  it('maps training days to split templates', () => {
    expect(splitTemplateForDays(2)).toEqual(['upper', 'lower']);
    expect(splitTemplateForDays(3)).toEqual(['push', 'pull', 'legs']);
    expect(splitTemplateForDays(4)).toEqual([
      'upper',
      'lower',
      'upper',
      'lower',
    ]);
    expect(splitTemplateForDays(5)).toEqual([
      'push',
      'pull',
      'legs',
      'upper',
      'lower',
    ]);
    expect(splitTemplateForDays(6)).toEqual([
      'push',
      'pull',
      'legs',
      'push',
      'pull',
      'legs',
    ]);
  });

  it('rotates to next split day', () => {
    const template = splitTemplateForDays(3);
    expect(nextSplitDay(template, null)).toBe('push');
    expect(nextSplitDay(template, 'push')).toBe('pull');
    expect(nextSplitDay(template, 'pull')).toBe('legs');
    expect(nextSplitDay(template, 'legs')).toBe('push');
  });

  it('applies recovery volume bands', () => {
    expect(volumeAdjustmentForScore(88)).toBe('normal');
    expect(volumeAdjustmentForScore(70)).toBe('minus_10');
    expect(volumeAdjustmentForScore(50)).toBe('minus_25');
    expect(volumeAdjustmentForScore(30)).toBe('recovery_day');
  });

  it('skips leg day when legs fatigue is above 4', () => {
    const result = resolveSplitDay({
      trainingDayCount: 3,
      lastSplitDay: 'pull',
      recoveryScore: 85,
      legsFatigue: 5,
    });
    expect(result.splitDay).toBe('push');
    expect(result.skippedLegDay).toBe(true);
  });

  it('forces recovery day below 40 recovery', () => {
    expect(
      resolveSplitDay({
        trainingDayCount: 3,
        lastSplitDay: 'push',
        recoveryScore: 25,
        legsFatigue: 1,
      }).splitDay,
    ).toBe('recovery');
  });

  it('honors available-time ranges with bias', () => {
    expect(targetExerciseCount('20', 'normal', 0.5)).toBe(3);
    expect(targetExerciseCount('40', 'normal', 0.5)).toBe(5);
    expect(targetExerciseCount('60', 'normal', 0)).toBe(6);
    expect(targetExerciseCount('60', 'normal', 1)).toBe(7);
    expect(targetExerciseCount('90plus', 'normal', 0)).toBe(8);
    expect(targetExerciseCount('90plus', 'normal', 0.5)).toBe(9);
    expect(targetExerciseCount('90plus', 'normal', 1)).toBe(10);
  });

  it('raises bias for push-hard mood and muscle goals', () => {
    const easy = countBias({
      goal: 'general_health',
      experience: 'beginner',
      age: 55,
      mood: 'easy_day',
      sleep: '5',
      energy: 'low',
      stress: 5,
      recoveryScore: 60,
    });
    const hard = countBias({
      goal: 'build_muscle',
      experience: 'advanced',
      age: 25,
      mood: 'push_hard',
      sleep: '8plus',
      energy: 'excellent',
      stress: 1,
      recoveryScore: 95,
    });
    expect(hard).toBeGreaterThan(easy);
  });

  it('keeps full_gym bands available for travel/home', () => {
    expect(allowedEquipment(['full_gym'], 'travel')).toEqual(
      expect.arrayContaining(['bodyweight', 'bands']),
    );
    expect(allowedEquipment(['full_gym'], 'home')).toEqual(
      expect.arrayContaining(['bodyweight', 'dumbbells', 'bands']),
    );
  });

  it('generates a push day with no chest when chest fatigue is high', () => {
    const workout = generateWorkout(
      baseInput({
        lastSplitDay: null,
        muscle: {
          chest: 5,
          back: 1,
          shoulders: 1,
          legs: 1,
          arms: 1,
          core: 1,
        },
      }),
      '2026-07-14',
    );

    expect(workout.splitDay).toBe('push');
    expect(workout.title).toBe(labelForSplitDay('push'));
    expect(workout.exercises.every((item) => item.muscle !== 'chest')).toBe(
      true,
    );
    expect(workout.notes.some((note) => /chest fatigue/i.test(note))).toBe(
      true,
    );
    expect(workout.exerciseCount).toBeGreaterThan(0);
  });

  it('only notes skipped legs when a leg day was actually skipped', () => {
    const skipped = generateWorkout(
      baseInput({
        lastSplitDay: 'pull',
        muscle: {
          chest: 1,
          back: 1,
          shoulders: 1,
          legs: 5,
          arms: 1,
          core: 1,
        },
      }),
      '2026-07-14',
    );
    expect(skipped.notes.some((note) => /skipped Leg/i.test(note))).toBe(true);

    const naturalPull = generateWorkout(
      baseInput({
        lastSplitDay: 'push',
        muscle: {
          chest: 1,
          back: 1,
          shoulders: 1,
          legs: 5,
          arms: 1,
          core: 1,
        },
      }),
      '2026-07-14',
    );
    expect(naturalPull.splitDay).toBe('pull');
    expect(naturalPull.notes.some((note) => /skipped Leg/i.test(note))).toBe(
      false,
    );
  });

  it('applies volume to sets only, not exercise count bands', () => {
    const normal = generateWorkout(
      baseInput({ recoveryScore: 90, availableTime: '40' }),
      '2026-07-14',
    );
    const reduced = generateWorkout(
      baseInput({ recoveryScore: 65, availableTime: '40' }),
      '2026-07-14',
    );

    expect(normal.exerciseCount).toBe(5);
    expect(reduced.exerciseCount).toBe(5);
    expect(reduced.volumeAdjustment).toBe('minus_10');
  });

  it('generates recovery day under low recovery score', () => {
    const workout = generateWorkout(
      baseInput({
        recoveryScore: 32,
        availableTime: '60',
      }),
      '2026-07-14',
    );

    expect(workout.splitDay).toBe('recovery');
    expect(workout.volumeAdjustment).toBe('recovery_day');
    expect(workout.exerciseCount).toBeLessThanOrEqual(3);
  });
});
