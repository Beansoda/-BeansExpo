import { RestTimerState } from '@/types/session';

export function createRestTimer(durationSeconds: number): RestTimerState {
  return {
    running: false,
    durationSeconds,
    remainingSeconds: durationSeconds,
    endsAt: null,
    pausedRemaining: null,
  };
}

export function startRestTimer(
  state: RestTimerState,
  now = Date.now(),
): RestTimerState {
  const remaining = state.pausedRemaining ?? state.remainingSeconds;
  return {
    ...state,
    running: true,
    remainingSeconds: remaining,
    endsAt: now + remaining * 1000,
    pausedRemaining: null,
  };
}

export function pauseRestTimer(
  state: RestTimerState,
  now = Date.now(),
): RestTimerState {
  if (!state.running || state.endsAt == null) {
    return { ...state, running: false };
  }
  const remaining = Math.max(0, Math.ceil((state.endsAt - now) / 1000));
  return {
    ...state,
    running: false,
    remainingSeconds: remaining,
    endsAt: null,
    pausedRemaining: remaining,
  };
}

export function resumeRestTimer(
  state: RestTimerState,
  now = Date.now(),
): RestTimerState {
  const remaining = state.pausedRemaining ?? state.remainingSeconds;
  if (remaining <= 0) {
    return completeRestTimer(state);
  }
  return startRestTimer(
    {
      ...state,
      remainingSeconds: remaining,
      pausedRemaining: remaining,
    },
    now,
  );
}

export function addRestSeconds(
  state: RestTimerState,
  seconds: number,
  now = Date.now(),
): RestTimerState {
  if (state.running && state.endsAt != null) {
    const nextEnds = state.endsAt + seconds * 1000;
    return {
      ...state,
      durationSeconds: state.durationSeconds + seconds,
      remainingSeconds: Math.max(0, Math.ceil((nextEnds - now) / 1000)),
      endsAt: nextEnds,
    };
  }

  const remaining = (state.pausedRemaining ?? state.remainingSeconds) + seconds;
  return {
    ...state,
    durationSeconds: state.durationSeconds + seconds,
    remainingSeconds: remaining,
    pausedRemaining: state.pausedRemaining != null ? remaining : null,
  };
}

export function skipRestTimer(state: RestTimerState): RestTimerState {
  return {
    ...state,
    running: false,
    remainingSeconds: 0,
    endsAt: null,
    pausedRemaining: null,
  };
}

export function completeRestTimer(state: RestTimerState): RestTimerState {
  return {
    ...state,
    running: false,
    remainingSeconds: 0,
    endsAt: null,
    pausedRemaining: null,
  };
}

export function tickRestTimer(
  state: RestTimerState,
  now = Date.now(),
): RestTimerState {
  if (!state.running || state.endsAt == null) {
    return state;
  }
  const remaining = Math.max(0, Math.ceil((state.endsAt - now) / 1000));
  if (remaining <= 0) {
    return completeRestTimer(state);
  }
  if (remaining === state.remainingSeconds) {
    return state;
  }
  return {
    ...state,
    remainingSeconds: remaining,
  };
}

export function formatRestClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${`${seconds}`.padStart(2, '0')}`;
}
