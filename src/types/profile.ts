export type Gender = 'male' | 'female' | 'prefer_not';

export type FitnessGoal =
  | 'lose_fat'
  | 'build_muscle'
  | 'endurance'
  | 'strength'
  | 'general_health';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export type EquipmentId =
  | 'bodyweight'
  | 'dumbbells'
  | 'barbell'
  | 'machines'
  | 'bands'
  | 'full_gym';

export type WeekdayId =
  | 'mon'
  | 'tue'
  | 'wed'
  | 'thu'
  | 'fri'
  | 'sat'
  | 'sun';

export type HeightUnit = 'cm' | 'ft';
export type WeightUnit = 'kg' | 'lb';

export interface UserProfile {
  gender: Gender;
  age: number;
  heightCm: number;
  weightKg: number;
  goal: FitnessGoal;
  experience: ExperienceLevel;
  equipment: EquipmentId[];
  trainingDays: WeekdayId[];
  createdAt: string;
}

export interface OnboardingDraft {
  gender: Gender | null;
  age: number | null;
  heightCm: number | null;
  weightKg: number | null;
  heightUnit: HeightUnit;
  weightUnit: WeightUnit;
  goal: FitnessGoal | null;
  experience: ExperienceLevel | null;
  equipment: EquipmentId[];
  trainingDays: WeekdayId[];
}

export type OnboardingStepId =
  | 'gender'
  | 'age'
  | 'height'
  | 'weight'
  | 'goal'
  | 'experience'
  | 'equipment'
  | 'days'
  | 'summary'
  | 'save';
