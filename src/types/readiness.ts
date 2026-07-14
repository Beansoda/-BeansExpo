export type SleepHours = '4' | '5' | '6' | '7' | '8plus';

export type EnergyLevel =
  | 'very_low'
  | 'low'
  | 'normal'
  | 'high'
  | 'excellent';

export type StressLevel = 1 | 2 | 3 | 4 | 5;

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'legs'
  | 'arms'
  | 'core';

export type PainBodyPart =
  | 'shoulder'
  | 'back'
  | 'knee'
  | 'elbow'
  | 'ankle'
  | 'hip';

export type AvailableTime = '20' | '40' | '60' | '90plus';

export type ReadinessEquipment = 'gym' | 'home' | 'travel';

export type MoodIntent = 'push_hard' | 'normal' | 'easy_day';

export type MuscleSorenessMap = Record<MuscleGroup, number>;

export type RecoveryStatus = 'excellent' | 'good' | 'average' | 'poor';

export type TrainingRecommendation =
  | 'ready_to_train'
  | 'moderate_volume'
  | 'reduce_intensity'
  | 'recovery_day';

export type ReadinessStepId =
  | 'sleep'
  | 'energy'
  | 'stress'
  | 'muscle'
  | 'pain'
  | 'time'
  | 'equipment'
  | 'mood'
  | 'summary';

export interface TodayReadiness {
  date: string;
  sleep: SleepHours | null;
  energy: EnergyLevel | null;
  stress: StressLevel | null;
  muscle: MuscleSorenessMap;
  hasPain: boolean | null;
  painParts: PainBodyPart[];
  time: AvailableTime | null;
  equipment: ReadinessEquipment | null;
  mood: MoodIntent | null;
  completed: boolean;
  recoveryScore: number | null;
}

export interface RecoveryResult {
  score: number;
  status: RecoveryStatus;
  recommendation: TrainingRecommendation;
  breakdown: {
    sleep: number;
    energy: number;
    stress: number;
    musclePenalty: number;
    painPenalty: number;
  };
}
