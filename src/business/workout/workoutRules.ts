import exercisesJson from '@/data/exercises.json';
import {
  EquipmentId,
  ExperienceLevel,
  FitnessGoal,
  UserProfile,
} from '@/types/profile';
import {
  AvailableTime,
  EnergyLevel,
  MoodIntent,
  MuscleGroup,
  MuscleSorenessMap,
  PainBodyPart,
  ReadinessEquipment,
  SleepHours,
  StressLevel,
  TodayReadiness,
} from '@/types/readiness';
import {
  ExerciseDefinition,
  PlannedExercise,
  ResolveSplitResult,
  SplitDay,
  TodayWorkout,
  VolumeAdjustment,
  WorkoutGenerationInput,
} from '@/types/workout';

export const EXERCISE_CATALOG: ExerciseDefinition[] =
  exercisesJson as ExerciseDefinition[];

export const RECOVERY_EXERCISE_IDS = [
  'recovery_walk',
  'recovery_mobility_hips',
  'recovery_mobility_tspine',
  'recovery_breathing',
] as const;

const TRAINING_SPLITS: Record<number, SplitDay[]> = {
  1: ['full_body'],
  2: ['upper', 'lower'],
  3: ['push', 'pull', 'legs'],
  4: ['upper', 'lower', 'upper', 'lower'],
  5: ['push', 'pull', 'legs', 'upper', 'lower'],
  6: ['push', 'pull', 'legs', 'push', 'pull', 'legs'],
  7: ['push', 'pull', 'legs', 'upper', 'lower', 'push', 'pull'],
};

const READINESS_EQUIPMENT_MAP: Record<ReadinessEquipment, EquipmentId[]> = {
  gym: ['bodyweight', 'dumbbells', 'barbell', 'machines', 'bands', 'full_gym'],
  home: ['bodyweight', 'dumbbells', 'bands'],
  travel: ['bodyweight', 'bands'],
};

const PAIN_TO_MUSCLE: Partial<Record<PainBodyPart, MuscleGroup[]>> = {
  shoulder: ['shoulders', 'chest', 'arms'],
  back: ['back', 'core'],
  knee: ['legs'],
  elbow: ['arms', 'chest'],
  ankle: ['legs'],
  hip: ['legs', 'core'],
};

const TIME_COUNT_RANGE: Record<AvailableTime, { min: number; max: number }> = {
  '20': { min: 3, max: 3 },
  '40': { min: 5, max: 5 },
  '60': { min: 6, max: 7 },
  '90plus': { min: 8, max: 10 },
};

export function getTodayDateKey(now = new Date()): string {
  const year = now.getFullYear();
  const month = `${now.getMonth() + 1}`.padStart(2, '0');
  const day = `${now.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function splitTemplateForDays(trainingDayCount: number): SplitDay[] {
  const clamped = Math.max(1, Math.min(7, Math.round(trainingDayCount)));
  return TRAINING_SPLITS[clamped] ?? TRAINING_SPLITS[3];
}

export function labelForSplitDay(splitDay: SplitDay): string {
  switch (splitDay) {
    case 'push':
      return 'Push Day';
    case 'pull':
      return 'Pull Day';
    case 'legs':
      return 'Leg Day';
    case 'upper':
      return 'Upper Day';
    case 'lower':
      return 'Lower Day';
    case 'full_body':
      return 'Full Body';
    case 'recovery':
      return 'Recovery Day';
  }
}

export function volumeAdjustmentForScore(score: number): VolumeAdjustment {
  if (score >= 80) {
    return 'normal';
  }
  if (score >= 60) {
    return 'minus_10';
  }
  if (score >= 40) {
    return 'minus_25';
  }
  return 'recovery_day';
}

export function volumeMultiplier(adjustment: VolumeAdjustment): number {
  switch (adjustment) {
    case 'normal':
      return 1;
    case 'minus_10':
      return 0.9;
    case 'minus_25':
      return 0.75;
    case 'recovery_day':
      return 0;
  }
}

export function labelForVolumeAdjustment(adjustment: VolumeAdjustment): string {
  switch (adjustment) {
    case 'normal':
      return 'Normal volume';
    case 'minus_10':
      return 'Volume −10%';
    case 'minus_25':
      return 'Volume −25%';
    case 'recovery_day':
      return 'Recovery focus';
  }
}

/** Bias 0 = min of range, 1 = max of range. */
export function countBias(input: {
  goal: FitnessGoal;
  experience: ExperienceLevel;
  age: number;
  mood: MoodIntent;
  sleep: SleepHours;
  energy: EnergyLevel;
  stress: StressLevel;
  recoveryScore: number;
}): number {
  let bias = 0.5;

  switch (input.goal) {
    case 'strength':
    case 'build_muscle':
      bias += 0.2;
      break;
    case 'endurance':
      bias += 0.1;
      break;
    case 'lose_fat':
      bias += 0.05;
      break;
    case 'general_health':
      bias -= 0.1;
      break;
  }

  switch (input.mood) {
    case 'push_hard':
      bias += 0.25;
      break;
    case 'normal':
      break;
    case 'easy_day':
      bias -= 0.25;
      break;
  }

  switch (input.energy) {
    case 'excellent':
    case 'high':
      bias += 0.1;
      break;
    case 'low':
    case 'very_low':
      bias -= 0.15;
      break;
    case 'normal':
      break;
  }

  if (input.sleep === '8plus' || input.sleep === '7') {
    bias += 0.05;
  }
  if (input.sleep === '4' || input.sleep === '5') {
    bias -= 0.1;
  }

  if (input.stress >= 4) {
    bias -= 0.15;
  } else if (input.stress <= 2) {
    bias += 0.05;
  }

  if (input.experience === 'advanced') {
    bias += 0.1;
  } else if (input.experience === 'beginner') {
    bias -= 0.15;
  }

  if (input.age >= 50) {
    bias -= 0.2;
  } else if (input.age >= 40) {
    bias -= 0.1;
  }

  if (input.recoveryScore >= 90) {
    bias += 0.05;
  }

  return Math.max(0, Math.min(1, bias));
}

export function targetExerciseCount(
  time: AvailableTime,
  adjustment: VolumeAdjustment,
  bias = 0.5,
): number {
  if (adjustment === 'recovery_day') {
    return 3;
  }

  const range = TIME_COUNT_RANGE[time];
  if (range.min === range.max) {
    return range.min;
  }

  const span = range.max - range.min;
  return range.min + Math.round(span * bias);
}

export function isLegFocusedDay(splitDay: SplitDay): boolean {
  return splitDay === 'legs' || splitDay === 'lower';
}

export function nextSplitDay(
  template: SplitDay[],
  lastSplitDay: SplitDay | null,
): SplitDay {
  if (template.length === 0) {
    return 'full_body';
  }

  if (lastSplitDay == null || lastSplitDay === 'recovery') {
    return template[0];
  }

  // Prefer first forward match so repeating templates rotate predictably.
  const lastIndex = template.indexOf(lastSplitDay);
  if (lastIndex < 0) {
    return template[0];
  }

  return template[(lastIndex + 1) % template.length];
}

export function resolveSplitDay(input: {
  trainingDayCount: number;
  lastSplitDay: SplitDay | null;
  recoveryScore: number;
  legsFatigue: number;
}): ResolveSplitResult {
  const adjustment = volumeAdjustmentForScore(input.recoveryScore);
  if (adjustment === 'recovery_day') {
    return { splitDay: 'recovery', skippedLegDay: false };
  }

  const template = splitTemplateForDays(input.trainingDayCount);
  const intended = nextSplitDay(template, input.lastSplitDay);
  let candidate = intended;
  let skippedLegDay = false;
  let guard = 0;

  while (
    isLegFocusedDay(candidate) &&
    input.legsFatigue > 4 &&
    guard < template.length
  ) {
    skippedLegDay = true;
    candidate = nextSplitDay(template, candidate);
    guard += 1;
  }

  if (isLegFocusedDay(candidate) && input.legsFatigue > 4) {
    skippedLegDay = true;
    candidate = template.find((day) => !isLegFocusedDay(day)) ?? 'upper';
  }

  return { splitDay: candidate, skippedLegDay };
}

export function allowedEquipment(
  profileEquipment: EquipmentId[],
  readinessEquipment: ReadinessEquipment,
): EquipmentId[] {
  const fromReadiness = READINESS_EQUIPMENT_MAP[readinessEquipment];
  const profile =
    profileEquipment.length > 0
      ? profileEquipment
      : (['bodyweight'] as EquipmentId[]);

  const hasFullGym = profile.includes('full_gym');
  const intersection = fromReadiness.filter(
    (item) => profile.includes(item) || hasFullGym,
  );

  if (intersection.length > 0) {
    return Array.from(new Set(intersection));
  }

  return fromReadiness.includes('bodyweight')
    ? ['bodyweight']
    : fromReadiness.slice(0, 1);
}

export function blockedMuscles(
  muscle: MuscleSorenessMap,
  hasPain: boolean,
  painParts: PainBodyPart[],
): Set<MuscleGroup> {
  const blocked = new Set<MuscleGroup>();

  (Object.keys(muscle) as MuscleGroup[]).forEach((group) => {
    if (muscle[group] > 4) {
      blocked.add(group);
    }
  });

  if (hasPain) {
    for (const part of painParts) {
      const groups = PAIN_TO_MUSCLE[part] ?? [];
      for (const group of groups) {
        blocked.add(group);
      }
    }
  }

  return blocked;
}

function difficultyRank(
  difficulty: ExerciseDefinition['difficulty'],
): number {
  switch (difficulty) {
    case 'beginner':
      return 0;
    case 'intermediate':
      return 1;
    case 'advanced':
      return 2;
  }
}

function matchesExperience(
  exercise: ExerciseDefinition,
  experience: UserProfile['experience'],
): boolean {
  const max =
    experience === 'beginner' ? 0 : experience === 'intermediate' ? 1 : 2;
  return (
    difficultyRank(exercise.difficulty) <=
    max + (experience === 'beginner' ? 0 : 1)
  );
}

export function filterCatalog(input: {
  splitDay: SplitDay;
  allowed: EquipmentId[];
  blocked: Set<MuscleGroup>;
  experience: UserProfile['experience'];
}): ExerciseDefinition[] {
  if (input.splitDay === 'recovery') {
    return EXERCISE_CATALOG.filter((exercise) =>
      RECOVERY_EXERCISE_IDS.includes(
        exercise.id as (typeof RECOVERY_EXERCISE_IDS)[number],
      ),
    );
  }

  const trainingDay = input.splitDay;

  return EXERCISE_CATALOG.filter((exercise) => {
    if (!exercise.splits.includes(trainingDay)) {
      return false;
    }
    if (input.blocked.has(exercise.muscle)) {
      return false;
    }
    if (!matchesExperience(exercise, input.experience)) {
      return false;
    }
    return exercise.equipment.some((item) => input.allowed.includes(item));
  });
}

function prioritize(
  exercises: ExerciseDefinition[],
  goal: FitnessGoal,
): ExerciseDefinition[] {
  const compoundMuscles: MuscleGroup[] = ['chest', 'back', 'legs', 'shoulders'];
  const preferCompounds =
    goal === 'strength' || goal === 'build_muscle' || goal === 'lose_fat';

  return [...exercises].sort((a, b) => {
    const aCompound = compoundMuscles.includes(a.muscle) ? 0 : 1;
    const bCompound = compoundMuscles.includes(b.muscle) ? 0 : 1;
    if (preferCompounds && aCompound !== bCompound) {
      return aCompound - bCompound;
    }
    if (goal === 'endurance') {
      return a.reps.localeCompare(b.reps);
    }
    return b.sets - a.sets;
  });
}

function diversify(
  exercises: ExerciseDefinition[],
  count: number,
  goal: FitnessGoal,
): ExerciseDefinition[] {
  const selected: ExerciseDefinition[] = [];
  const usedMuscles = new Map<MuscleGroup, number>();

  for (const exercise of prioritize(exercises, goal)) {
    if (selected.length >= count) {
      break;
    }
    const used = usedMuscles.get(exercise.muscle) ?? 0;
    if (used >= 2 && selected.length + 1 < count) {
      continue;
    }
    selected.push(exercise);
    usedMuscles.set(exercise.muscle, used + 1);
  }

  if (selected.length < count) {
    for (const exercise of prioritize(exercises, goal)) {
      if (selected.length >= count) {
        break;
      }
      if (selected.some((item) => item.id === exercise.id)) {
        continue;
      }
      selected.push(exercise);
    }
  }

  return selected;
}

export function applyVolumeToSets(
  sets: number,
  adjustment: VolumeAdjustment,
): number {
  const multiplier = volumeMultiplier(adjustment);
  if (multiplier === 0) {
    return Math.max(1, Math.min(sets, 2));
  }
  return Math.max(1, Math.round(sets * multiplier));
}

export function estimateMinutes(
  exercises: PlannedExercise[],
  availableTime?: AvailableTime,
): number {
  const total = exercises.reduce((sum, exercise) => {
    const work = exercise.sets * 0.6;
    const rest = exercise.sets * (exercise.rest / 60);
    return sum + work + rest;
  }, 0);

  let estimated = Math.max(15, Math.round(total));

  if (availableTime) {
    const caps: Record<AvailableTime, number> = {
      '20': 25,
      '40': 45,
      '60': 70,
      '90plus': 110,
    };
    estimated = Math.min(estimated, caps[availableTime]);
  }

  return estimated;
}

function toPlanned(
  exercise: ExerciseDefinition,
  adjustment: VolumeAdjustment,
): PlannedExercise {
  return {
    id: exercise.id,
    name: exercise.name,
    muscle: exercise.muscle,
    equipment: exercise.equipment,
    difficulty: exercise.difficulty,
    sets: applyVolumeToSets(exercise.sets, adjustment),
    reps: exercise.reps,
    rest: exercise.rest,
    tempo: exercise.tempo,
  };
}

export function buildGenerationInput(
  profile: UserProfile,
  readiness: TodayReadiness,
  lastSplitDay: SplitDay | null,
): WorkoutGenerationInput | null {
  if (
    !readiness.completed ||
    readiness.recoveryScore == null ||
    readiness.time == null ||
    readiness.equipment == null ||
    readiness.hasPain == null ||
    readiness.sleep == null ||
    readiness.energy == null ||
    readiness.stress == null ||
    readiness.mood == null
  ) {
    return null;
  }

  return {
    goal: profile.goal,
    experience: profile.experience,
    age: profile.age,
    profileEquipment: profile.equipment,
    trainingDayCount: profile.trainingDays.length,
    recoveryScore: readiness.recoveryScore,
    sleep: readiness.sleep,
    energy: readiness.energy,
    stress: readiness.stress,
    availableTime: readiness.time,
    readinessEquipment: readiness.equipment,
    mood: readiness.mood,
    muscle: readiness.muscle,
    hasPain: readiness.hasPain,
    painParts: readiness.painParts,
    lastSplitDay,
  };
}

export function generateWorkout(
  input: WorkoutGenerationInput,
  date = getTodayDateKey(),
  now = new Date(),
): TodayWorkout {
  const volumeAdjustment = volumeAdjustmentForScore(input.recoveryScore);
  const { splitDay, skippedLegDay } = resolveSplitDay({
    trainingDayCount: input.trainingDayCount,
    lastSplitDay: input.lastSplitDay,
    recoveryScore: input.recoveryScore,
    legsFatigue: input.muscle.legs,
  });

  const notes: string[] = [];
  if (volumeAdjustment === 'minus_10') {
    notes.push('Recovery is good — sets trimmed by 10%.');
  }
  if (volumeAdjustment === 'minus_25') {
    notes.push('Recovery is limited — sets trimmed by 25%.');
  }
  if (volumeAdjustment === 'recovery_day') {
    notes.push('Recovery Day — keep intensity easy and stop if pain rises.');
  }
  if (skippedLegDay) {
    notes.push('Leg fatigue high — skipped Leg/Lower day.');
  }
  if (input.muscle.chest > 4) {
    notes.push('Chest fatigue high — chest work removed.');
  }
  if (input.mood === 'easy_day' && volumeAdjustment !== 'recovery_day') {
    notes.push('Easy Day mood — staying toward the lighter end of today’s plan.');
  }
  if (input.mood === 'push_hard' && volumeAdjustment === 'normal') {
    notes.push('Push Hard mood — using the fuller exercise count for today.');
  }

  const allowed = allowedEquipment(
    input.profileEquipment,
    input.readinessEquipment,
  );
  const blocked = blockedMuscles(
    input.muscle,
    input.hasPain,
    input.painParts,
  );
  const bias = countBias({
    goal: input.goal,
    experience: input.experience,
    age: input.age,
    mood: input.mood,
    sleep: input.sleep,
    energy: input.energy,
    stress: input.stress,
    recoveryScore: input.recoveryScore,
  });
  const count = targetExerciseCount(
    input.availableTime,
    volumeAdjustment,
    bias,
  );

  let pool = filterCatalog({
    splitDay,
    allowed,
    blocked,
    experience: input.experience,
  });

  if (pool.length === 0) {
    pool = filterCatalog({
      splitDay,
      allowed: ['bodyweight'],
      blocked,
      experience: input.experience,
    });
  }

  if (pool.length === 0 && splitDay !== 'recovery') {
    pool = EXERCISE_CATALOG.filter((exercise) => {
      if (!exercise.equipment.includes('bodyweight')) {
        return false;
      }
      return exercise.splits.includes(splitDay);
    });
  }

  const chosen =
    splitDay === 'recovery'
      ? diversify(pool, Math.min(3, Math.max(pool.length, 1)), input.goal)
      : diversify(pool, count, input.goal);

  const exercises = chosen.map((exercise) =>
    toPlanned(exercise, volumeAdjustment),
  );

  return {
    date,
    splitDay,
    title: labelForSplitDay(splitDay),
    volumeAdjustment,
    exerciseCount: exercises.length,
    estimatedMinutes: estimateMinutes(exercises, input.availableTime),
    exercises,
    notes,
    generatedAt: now.toISOString(),
  };
}

export function generateWorkoutFromStores(
  profile: UserProfile,
  readiness: TodayReadiness,
  lastSplitDay: SplitDay | null,
  date = getTodayDateKey(),
): TodayWorkout | null {
  const input = buildGenerationInput(profile, readiness, lastSplitDay);
  if (!input) {
    return null;
  }
  return generateWorkout(input, date);
}
