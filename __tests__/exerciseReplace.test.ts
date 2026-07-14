import { findReplacementOptions } from '@/business/session/exerciseReplace';
import { EXERCISE_CATALOG } from '@/business/workout/workoutRules';

describe('exerciseReplace', () => {
  it('filters replacements by muscle and equipment', () => {
    const current =
      EXERCISE_CATALOG.find((item) => item.id === 'barbell_bench_press') ??
      EXERCISE_CATALOG[0];

    const options = findReplacementOptions({
      current,
      allowedEquipment: ['dumbbells', 'bodyweight'],
      blockedMuscles: new Set(),
      excludeIds: [],
    });

    expect(options.length).toBeGreaterThan(0);
    expect(
      options.every((option) => option.exercise.muscle === current.muscle),
    ).toBe(true);
    expect(
      options.every((option) =>
        option.exercise.equipment.some((item) =>
          ['dumbbells', 'bodyweight'].includes(item),
        ),
      ),
    ).toBe(true);
  });

  it('never returns unavailable equipment', () => {
    const current =
      EXERCISE_CATALOG.find((item) => item.id === 'barbell_bench_press') ??
      EXERCISE_CATALOG[0];

    const options = findReplacementOptions({
      current,
      allowedEquipment: ['bands'],
      blockedMuscles: new Set(),
      excludeIds: [],
    });

    expect(
      options.every((option) => option.exercise.equipment.includes('bands')),
    ).toBe(true);
  });
});
