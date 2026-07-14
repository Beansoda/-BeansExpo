import {
  averageRpe,
  buildCompletionSummary,
  calculateTotalVolume,
} from '@/business/session/sessionMetrics';
import { SetLog, WorkoutSession } from '@/types/session';
import { TodayWorkout } from '@/types/workout';

const plan: TodayWorkout = {
  date: '2026-07-14',
  splitDay: 'push',
  title: 'Push Day',
  volumeAdjustment: 'normal',
  exerciseCount: 1,
  estimatedMinutes: 40,
  exercises: [],
  notes: [],
  generatedAt: '2026-07-14T08:00:00.000Z',
};

const logs: SetLog[] = [
  {
    id: '1',
    workoutSessionId: 's1',
    exerciseId: 'bench',
    setNumber: 1,
    actualWeight: 60,
    targetRepMin: 7,
    targetRepMax: 8,
    actualReps: 8,
    targetRpe: 8,
    actualRpe: 7,
    formQuality: 'good',
    pain: false,
    completedAt: '2026-07-14T08:10:00.000Z',
  },
  {
    id: '2',
    workoutSessionId: 's1',
    exerciseId: 'bench',
    setNumber: 2,
    actualWeight: 60,
    targetRepMin: 7,
    targetRepMax: 8,
    actualReps: 8,
    targetRpe: 8,
    actualRpe: 9,
    formQuality: 'good',
    pain: false,
    completedAt: '2026-07-14T08:15:00.000Z',
  },
];

describe('sessionMetrics', () => {
  it('calculates total volume', () => {
    expect(calculateTotalVolume(logs)).toBe(960);
  });

  it('calculates average RPE', () => {
    expect(averageRpe(logs)).toBe(8);
  });

  it('builds completion summary narrative', () => {
    const session: WorkoutSession = {
      sessionId: 's1',
      startedAt: '2026-07-14T08:00:00.000Z',
      pausedAt: null,
      totalPausedSeconds: 60,
      currentExerciseIndex: 0,
      currentSetNumber: 3,
      setLogs: logs,
      completedExerciseIds: ['bench'],
      skippedExerciseIds: [],
      replacementHistory: [],
      sessionStatus: 'completed',
      workoutPlanSnapshot: plan,
      exercises: [
        {
          exerciseId: 'bench',
          originalExerciseId: 'bench',
          name: 'Bench Press',
          muscle: 'chest',
          equipment: ['barbell'],
          difficulty: 'intermediate',
          targetSets: 3,
          reps: '8',
          targetRepMin: 7,
          targetRepMax: 8,
          targetRpe: 8,
          restSeconds: 90,
          tempo: '3010',
          coachNote: 'note',
          suggestedWeight: 60,
          weightConfidence: 'medium',
          needsStartingWeight: false,
          isBodyweight: false,
          currentSetNumber: 3,
          completedSetCount: 2,
          skipped: false,
        },
      ],
      lastDecision: null,
      restTimer: {
        running: false,
        durationSeconds: 0,
        remainingSeconds: 0,
        endsAt: null,
        pausedRemaining: null,
      },
      savedAt: null,
    };

    const summary = buildCompletionSummary({
      session,
      now: new Date('2026-07-14T08:20:00.000Z'),
    });

    expect(summary.totalDurationSeconds).toBe(1200);
    expect(summary.activeDurationSeconds).toBe(1140);
    expect(summary.setsCompleted).toBe(2);
    expect(summary.totalVolume).toBe(960);
    expect(summary.narrative[0]).toMatch(/intensity/i);
  });
});
