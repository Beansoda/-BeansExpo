import { createEmptyReadiness } from '@/business/readiness/readinessRules';
import { useReadinessStore } from '@/store/readinessStore';

describe('readinessStore', () => {
  beforeEach(() => {
    useReadinessStore.setState({
      today: createEmptyReadiness('2026-07-14'),
      hasHydrated: true,
    });
  });

  it('stores readiness answers', () => {
    const store = useReadinessStore.getState();
    store.setSleep('7');
    store.setEnergy('high');
    store.setStress(2);
    store.setMuscleScore('legs', 3);
    store.setHasPain(false);
    store.setTime('40');
    store.setEquipment('home');
    store.setMood('easy_day');

    const today = useReadinessStore.getState().today;
    expect(today.sleep).toBe('7');
    expect(today.energy).toBe('high');
    expect(today.stress).toBe(2);
    expect(today.muscle.legs).toBe(3);
    expect(today.hasPain).toBe(false);
    expect(today.time).toBe('40');
    expect(today.equipment).toBe('home');
    expect(today.mood).toBe('easy_day');
  });

  it('completes check-in with recovery score', () => {
    const store = useReadinessStore.getState();
    store.setSleep('8plus');
    store.setEnergy('excellent');
    store.setStress(1);
    store.setHasPain(false);
    store.setTime('60');
    store.setEquipment('gym');
    store.setMood('push_hard');

    const completed = useReadinessStore.getState().completeCheckIn();
    expect(completed.completed).toBe(true);
    expect(completed.recoveryScore).toBe(100);
  });

  it('clears today readiness without leaving completed state', async () => {
    const store = useReadinessStore.getState();
    store.setSleep('8plus');
    store.setEnergy('excellent');
    store.setStress(1);
    store.setHasPain(false);
    store.setTime('60');
    store.setEquipment('gym');
    store.setMood('push_hard');
    store.completeCheckIn();

    await useReadinessStore.getState().clearTodayReadiness();

    const today = useReadinessStore.getState().today;
    expect(today.completed).toBe(false);
    expect(today.recoveryScore).toBeNull();
    expect(today.sleep).toBeNull();
    expect(today.energy).toBeNull();
  });
});
