import { decideNextSet } from '@/business/session/nextSetDecision';

describe('decideNextSet', () => {
  const base = {
    actualWeight: 60,
    actualReps: 8,
    targetRepMin: 7,
    targetRepMax: 8,
    targetRpe: 8,
    actualRpe: 8,
    formQuality: 'okay' as const,
    pain: false,
    muscle: 'chest' as const,
    isBodyweight: false,
  };

  it('returns stop when pain is true', () => {
    const decision = decideNextSet({ ...base, pain: true });
    expect(decision.action).toBe('stop');
    expect(decision.reason).toMatch(/pain/i);
  });

  it('reduces weight for poor form', () => {
    const decision = decideNextSet({ ...base, formQuality: 'poor' });
    expect(decision.action).toBe('reduce');
    expect(decision.suggestedWeight).toBe(54);
  });

  it('reduces weight when reps below target min', () => {
    const decision = decideNextSet({ ...base, actualReps: 5 });
    expect(decision.action).toBe('reduce');
    expect(decision.suggestedWeight).toBeLessThan(60);
  });

  it('reduces weight when RPE is 10', () => {
    const decision = decideNextSet({ ...base, actualRpe: 10 });
    expect(decision.action).toBe('reduce');
    expect(decision.suggestedWeight).toBe(57);
  });

  it('increases when top reps, low RPE, and good form', () => {
    const decision = decideNextSet({
      ...base,
      actualReps: 8,
      actualRpe: 7,
      formQuality: 'good',
    });
    expect(decision.action).toBe('increase');
    expect(decision.suggestedWeight).toBeGreaterThan(60);
  });

  it('maintains by default', () => {
    const decision = decideNextSet(base);
    expect(decision.action).toBe('maintain');
    expect(decision.suggestedWeight).toBe(60);
  });
});
