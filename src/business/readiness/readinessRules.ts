import {
  AvailableTime,
  EnergyLevel,
  MoodIntent,
  MuscleGroup,
  MuscleSorenessMap,
  PainBodyPart,
  ReadinessEquipment,
  ReadinessStepId,
  RecoveryResult,
  RecoveryStatus,
  SleepHours,
  StressLevel,
  TodayReadiness,
  TrainingRecommendation,
} from '@/types/readiness';

export interface OptionDef<T extends string | number> {
  id: T;
  title: string;
  description?: string;
}

export const SLEEP_OPTIONS: OptionDef<SleepHours>[] = [
  { id: '4', title: '4 hrs' },
  { id: '5', title: '5 hrs' },
  { id: '6', title: '6 hrs' },
  { id: '7', title: '7 hrs' },
  { id: '8plus', title: '8+ hrs' },
];

export const ENERGY_OPTIONS: OptionDef<EnergyLevel>[] = [
  { id: 'very_low', title: 'Very Low' },
  { id: 'low', title: 'Low' },
  { id: 'normal', title: 'Normal' },
  { id: 'high', title: 'High' },
  { id: 'excellent', title: 'Excellent' },
];

export const STRESS_OPTIONS: OptionDef<StressLevel>[] = [
  { id: 1, title: '1', description: 'Calm' },
  { id: 2, title: '2' },
  { id: 3, title: '3', description: 'Moderate' },
  { id: 4, title: '4' },
  { id: 5, title: '5', description: 'High' },
];

export const MUSCLE_GROUPS: { id: MuscleGroup; title: string }[] = [
  { id: 'chest', title: 'Chest' },
  { id: 'back', title: 'Back' },
  { id: 'shoulders', title: 'Shoulders' },
  { id: 'legs', title: 'Legs' },
  { id: 'arms', title: 'Arms' },
  { id: 'core', title: 'Core' },
];

export const PAIN_PART_OPTIONS: OptionDef<PainBodyPart>[] = [
  { id: 'shoulder', title: 'Shoulder' },
  { id: 'back', title: 'Back' },
  { id: 'knee', title: 'Knee' },
  { id: 'elbow', title: 'Elbow' },
  { id: 'ankle', title: 'Ankle' },
  { id: 'hip', title: 'Hip' },
];

export const TIME_OPTIONS: OptionDef<AvailableTime>[] = [
  { id: '20', title: '20 min' },
  { id: '40', title: '40 min' },
  { id: '60', title: '60 min' },
  { id: '90plus', title: '90+ min' },
];

export const EQUIPMENT_OPTIONS: OptionDef<ReadinessEquipment>[] = [
  { id: 'gym', title: 'Gym', description: 'Full commercial setup.' },
  { id: 'home', title: 'Home', description: 'Limited equipment at home.' },
  { id: 'travel', title: 'Travel', description: 'Hotel / bodyweight only.' },
];

export const MOOD_OPTIONS: OptionDef<MoodIntent>[] = [
  { id: 'push_hard', title: 'Push Hard', description: 'Hungry for intensity.' },
  { id: 'normal', title: 'Normal', description: 'Steady and focused.' },
  { id: 'easy_day', title: 'Easy Day', description: 'Keep it light today.' },
];

export const READINESS_STEPS: {
  id: ReadinessStepId;
  path: `/readiness/${ReadinessStepId}`;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'sleep',
    path: '/readiness/sleep',
    title: 'Sleep',
    subtitle: 'How many hours did you sleep last night?',
  },
  {
    id: 'energy',
    path: '/readiness/energy',
    title: 'Energy',
    subtitle: 'How is your energy right now?',
  },
  {
    id: 'stress',
    path: '/readiness/stress',
    title: 'Stress',
    subtitle: 'Rate your current stress from 1 to 5.',
  },
  {
    id: 'muscle',
    path: '/readiness/muscle',
    title: 'Muscle soreness',
    subtitle: 'Score each area from 0 (fresh) to 5 (very sore).',
  },
  {
    id: 'pain',
    path: '/readiness/pain',
    title: 'Pain',
    subtitle: 'Any sharp or concerning pain today?',
  },
  {
    id: 'time',
    path: '/readiness/time',
    title: 'Available time',
    subtitle: 'How long can you train today?',
  },
  {
    id: 'equipment',
    path: '/readiness/equipment',
    title: 'Equipment',
    subtitle: 'Where are you training today?',
  },
  {
    id: 'mood',
    path: '/readiness/mood',
    title: 'Mood',
    subtitle: 'What kind of session feels right?',
  },
  {
    id: 'summary',
    path: '/readiness/summary',
    title: 'Today’s readiness',
    subtitle: 'Review your check-in before locking it in.',
  },
];

export function getTodayDateKey(now = new Date()): string {
  const year = now.getFullYear();
  const month = `${now.getMonth() + 1}`.padStart(2, '0');
  const day = `${now.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createDefaultMuscleMap(): MuscleSorenessMap {
  return {
    chest: 0,
    back: 0,
    shoulders: 0,
    legs: 0,
    arms: 0,
    core: 0,
  };
}

export function createEmptyReadiness(date = getTodayDateKey()): TodayReadiness {
  return {
    date,
    sleep: null,
    energy: null,
    stress: null,
    muscle: createDefaultMuscleMap(),
    hasPain: null,
    painParts: [],
    time: null,
    equipment: null,
    mood: null,
    completed: false,
    recoveryScore: null,
  };
}

export function getStepIndex(stepId: ReadinessStepId): number {
  return READINESS_STEPS.findIndex((step) => step.id === stepId);
}

export function getStepProgress(stepId: ReadinessStepId): number {
  const index = getStepIndex(stepId);
  if (index < 0) {
    return 0;
  }
  return (index + 1) / READINESS_STEPS.length;
}

export function scoreSleep(sleep: SleepHours): number {
  switch (sleep) {
    case '8plus':
      return 25;
    case '7':
      return 20;
    case '6':
      return 15;
    case '5':
      return 8;
    case '4':
      return 3;
  }
}

export function scoreEnergy(energy: EnergyLevel): number {
  switch (energy) {
    case 'excellent':
      return 25;
    case 'high':
      return 20;
    case 'normal':
      return 15;
    case 'low':
      return 8;
    case 'very_low':
      return 2;
  }
}

export function scoreStress(stress: StressLevel): number {
  switch (stress) {
    case 1:
      return 25;
    case 2:
      return 20;
    case 3:
      return 15;
    case 4:
      return 8;
    case 5:
      return 2;
  }
}

export function musclePenalty(muscle: MuscleSorenessMap): number {
  const values = Object.values(muscle);
  if (values.length === 0) {
    return 0;
  }
  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  return Math.round((average / 5) * 25);
}

export function painPenalty(hasPain: boolean): number {
  return hasPain ? 20 : 0;
}

export function clampScore(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function statusForScore(score: number): RecoveryStatus {
  if (score > 80) {
    return 'excellent';
  }
  if (score >= 60) {
    return 'good';
  }
  if (score >= 40) {
    return 'average';
  }
  return 'poor';
}

export function recommendationForScore(score: number): TrainingRecommendation {
  if (score > 80) {
    return 'ready_to_train';
  }
  if (score >= 60) {
    return 'moderate_volume';
  }
  if (score >= 40) {
    return 'reduce_intensity';
  }
  return 'recovery_day';
}

export function muscleFreshnessScore(muscle: MuscleSorenessMap): number {
  return 25 - musclePenalty(muscle);
}

export function computeRecovery(today: TodayReadiness): RecoveryResult {
  if (
    today.sleep == null ||
    today.energy == null ||
    today.stress == null ||
    today.hasPain == null
  ) {
    throw new Error('Readiness inputs are incomplete.');
  }

  const sleep = scoreSleep(today.sleep);
  const energy = scoreEnergy(today.energy);
  const stress = scoreStress(today.stress);
  const muscle = musclePenalty(today.muscle);
  const muscleFreshness = muscleFreshnessScore(today.muscle);
  const pain = painPenalty(today.hasPain);
  const score = clampScore(sleep + energy + stress + muscleFreshness - pain);

  return {
    score,
    status: statusForScore(score),
    recommendation: recommendationForScore(score),
    breakdown: {
      sleep,
      energy,
      stress,
      musclePenalty: muscle,
      painPenalty: pain,
    },
  };
}

export interface StepValidation {
  valid: boolean;
  message?: string;
}

export function validateSleep(today: TodayReadiness): StepValidation {
  if (!today.sleep) {
    return { valid: false, message: 'Select your sleep hours.' };
  }
  return { valid: true };
}

export function validateEnergy(today: TodayReadiness): StepValidation {
  if (!today.energy) {
    return { valid: false, message: 'Select your energy level.' };
  }
  return { valid: true };
}

export function validateStress(today: TodayReadiness): StepValidation {
  if (today.stress == null) {
    return { valid: false, message: 'Select a stress rating.' };
  }
  return { valid: true };
}

export function validateMuscle(): StepValidation {
  return { valid: true };
}

export function validatePain(today: TodayReadiness): StepValidation {
  if (today.hasPain == null) {
    return { valid: false, message: 'Tell us if you have pain today.' };
  }
  if (today.hasPain && today.painParts.length === 0) {
    return { valid: false, message: 'Select at least one body part.' };
  }
  return { valid: true };
}

export function validateTime(today: TodayReadiness): StepValidation {
  if (!today.time) {
    return { valid: false, message: 'Select available time.' };
  }
  return { valid: true };
}

export function validateEquipment(today: TodayReadiness): StepValidation {
  if (!today.equipment) {
    return { valid: false, message: 'Select today’s equipment.' };
  }
  return { valid: true };
}

export function validateMood(today: TodayReadiness): StepValidation {
  if (!today.mood) {
    return { valid: false, message: 'Select your training mood.' };
  }
  return { valid: true };
}

export function validateReadinessComplete(today: TodayReadiness): StepValidation {
  const checks = [
    validateSleep(today),
    validateEnergy(today),
    validateStress(today),
    validatePain(today),
    validateTime(today),
    validateEquipment(today),
    validateMood(today),
  ];
  return checks.find((check) => !check.valid) ?? { valid: true };
}

export function validateStep(
  stepId: ReadinessStepId,
  today: TodayReadiness,
): StepValidation {
  switch (stepId) {
    case 'sleep':
      return validateSleep(today);
    case 'energy':
      return validateEnergy(today);
    case 'stress':
      return validateStress(today);
    case 'muscle':
      return validateMuscle();
    case 'pain':
      return validatePain(today);
    case 'time':
      return validateTime(today);
    case 'equipment':
      return validateEquipment(today);
    case 'mood':
      return validateMood(today);
    case 'summary':
      return validateReadinessComplete(today);
  }
}

export function labelForSleep(id: SleepHours): string {
  return SLEEP_OPTIONS.find((option) => option.id === id)?.title ?? id;
}

export function labelForEnergy(id: EnergyLevel): string {
  return ENERGY_OPTIONS.find((option) => option.id === id)?.title ?? id;
}

export function labelForTime(id: AvailableTime): string {
  return TIME_OPTIONS.find((option) => option.id === id)?.title ?? id;
}

export function labelForEquipment(id: ReadinessEquipment): string {
  return EQUIPMENT_OPTIONS.find((option) => option.id === id)?.title ?? id;
}

export function labelForMood(id: MoodIntent): string {
  return MOOD_OPTIONS.find((option) => option.id === id)?.title ?? id;
}

export function labelForStatus(status: RecoveryStatus): string {
  switch (status) {
    case 'excellent':
      return 'Excellent';
    case 'good':
      return 'Good';
    case 'average':
      return 'Average';
    case 'poor':
      return 'Poor';
  }
}

export function labelForRecommendation(
  recommendation: TrainingRecommendation,
): string {
  switch (recommendation) {
    case 'ready_to_train':
      return 'Ready to train';
    case 'moderate_volume':
      return 'Moderate volume';
    case 'reduce_intensity':
      return 'Reduce intensity';
    case 'recovery_day':
      return 'Recovery Day';
  }
}

export function recommendationCopy(
  recommendation: TrainingRecommendation,
): string {
  switch (recommendation) {
    case 'ready_to_train':
      return 'Your recovery looks strong. A full session is on the table.';
    case 'moderate_volume':
      return 'Solid enough to train — keep volume moderate and controlled.';
    case 'reduce_intensity':
      return 'Dial back intensity. Prioritize form and leave reserves.';
    case 'recovery_day':
      return 'Today is for recovery. Walk, mobilize, or rest completely.';
  }
}

export function greetingForHour(hour: number): string {
  if (hour < 12) {
    return 'Good morning';
  }
  if (hour < 18) {
    return 'Good afternoon';
  }
  return 'Good evening';
}

export function averageMuscleSoreness(muscle: MuscleSorenessMap): number {
  const values = Object.values(muscle);
  if (values.length === 0) {
    return 0;
  }
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}
