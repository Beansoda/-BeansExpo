import {
  clampScore,
  computeRecovery,
  createEmptyReadiness,
  musclePenalty,
  recommendationForScore,
  scoreEnergy,
  scoreSleep,
  scoreStress,
  statusForScore,
  validatePain,
} from '@/business/readiness/readinessRules';

describe('readinessRules', () => {
  it('scores sleep energy and stress', () => {
    expect(scoreSleep('8plus')).toBe(25);
    expect(scoreSleep('4')).toBe(3);
    expect(scoreEnergy('excellent')).toBe(25);
    expect(scoreEnergy('very_low')).toBe(2);
    expect(scoreStress(1)).toBe(25);
    expect(scoreStress(5)).toBe(2);
  });

  it('applies muscle and pain penalties', () => {
    expect(
      musclePenalty({
        chest: 5,
        back: 5,
        shoulders: 5,
        legs: 5,
        arms: 5,
        core: 5,
      }),
    ).toBe(25);
    expect(
      musclePenalty({
        chest: 0,
        back: 0,
        shoulders: 0,
        legs: 0,
        arms: 0,
        core: 0,
      }),
    ).toBe(0);
  });

  it('computes recovery score and recommendation bands', () => {
    const today = createEmptyReadiness('2026-07-14');
    today.sleep = '8plus';
    today.energy = 'excellent';
    today.stress = 1;
    today.hasPain = false;
    today.time = '60';
    today.equipment = 'gym';
    today.mood = 'normal';

    const result = computeRecovery(today);
    expect(result.score).toBe(100);
    expect(statusForScore(result.score)).toBe('excellent');
    expect(recommendationForScore(result.score)).toBe('ready_to_train');
  });

  it('reduces score for soreness and pain', () => {
    const today = createEmptyReadiness('2026-07-14');
    today.sleep = '8plus';
    today.energy = 'excellent';
    today.stress = 1;
    today.hasPain = true;
    today.painParts = ['knee'];
    today.muscle = {
      chest: 5,
      back: 5,
      shoulders: 5,
      legs: 5,
      arms: 5,
      core: 5,
    };
    today.time = '60';
    today.equipment = 'gym';
    today.mood = 'normal';

    const result = computeRecovery(today);
    expect(result.score).toBe(55);
    expect(recommendationForScore(result.score)).toBe('reduce_intensity');
  });

  it('clamps scores and validates pain branches', () => {
    expect(clampScore(140)).toBe(100);
    expect(clampScore(-10)).toBe(0);

    const today = createEmptyReadiness();
    today.hasPain = true;
    expect(validatePain(today).valid).toBe(false);
    today.painParts = ['knee'];
    expect(validatePain(today).valid).toBe(true);
  });
});
