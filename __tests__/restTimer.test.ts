import {
  addRestSeconds,
  createRestTimer,
  pauseRestTimer,
  resumeRestTimer,
  skipRestTimer,
  startRestTimer,
  tickRestTimer,
} from '@/business/session/restTimer';

describe('restTimer', () => {
  it('starts, ticks, and completes', () => {
    const started = startRestTimer(createRestTimer(10), 1_000);
    expect(started.running).toBe(true);
    expect(started.endsAt).toBe(11_000);

    const mid = tickRestTimer(started, 6_000);
    expect(mid.remainingSeconds).toBe(5);

    const done = tickRestTimer(started, 12_000);
    expect(done.remainingSeconds).toBe(0);
    expect(done.running).toBe(false);
  });

  it('returns same timer state when remaining seconds unchanged', () => {
    const started = startRestTimer(createRestTimer(10), 1_000);
    const mid = tickRestTimer(started, 1_400);
    expect(mid).toBe(started);
  });

  it('pauses and resumes remaining time', () => {
    const started = startRestTimer(createRestTimer(30), 0);
    const paused = pauseRestTimer(started, 10_000);
    expect(paused.running).toBe(false);
    expect(paused.remainingSeconds).toBe(20);

    const resumed = resumeRestTimer(paused, 20_000);
    expect(resumed.running).toBe(true);
    expect(resumed.endsAt).toBe(40_000);
  });

  it('adds 15 seconds and can skip', () => {
    const started = startRestTimer(createRestTimer(20), 0);
    const extended = addRestSeconds(started, 15, 0);
    expect(extended.remainingSeconds).toBe(35);

    const skipped = skipRestTimer(extended);
    expect(skipped.remainingSeconds).toBe(0);
    expect(skipped.running).toBe(false);
  });
});
