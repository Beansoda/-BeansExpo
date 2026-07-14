import {
  EquipmentId,
  ExperienceLevel,
  FitnessGoal,
} from '@/types/profile';
import {
  AvailableTime,
  EnergyLevel,
  MoodIntent,
  MuscleGroup,
  PainBodyPart,
  ReadinessEquipment,
  SleepHours,
  StressLevel,
} from '@/types/readiness';

export type SplitDay =
  | 'push'
  | 'pull'
  | 'legs'
  | 'upper'
  | 'lower'
  | 'full_body'
  | 'recovery';

export type VolumeAdjustment =
  | 'normal'
  | 'minus_10'
  | 'minus_25'
  | 'recovery_day';

export type ExerciseDifficulty = 'beginner' | 'intermediate' | 'advanced';

export interface ExerciseDefinition {
  id: string;
  name: string;
  muscle: MuscleGroup;
  equipment: EquipmentId[];
  difficulty: ExerciseDifficulty;
  sets: number;
  reps: string;
  rest: number;
  tempo: string;
  splits: Exclude<SplitDay, 'recovery'>[];
}

export interface PlannedExercise {
  id: string;
  name: string;
  muscle: MuscleGroup;
  equipment: EquipmentId[];
  difficulty: ExerciseDifficulty;
  sets: number;
  reps: string;
  rest: number;
  tempo: string;
}

export interface TodayWorkout {
  date: string;
  splitDay: SplitDay;
  title: string;
  volumeAdjustment: VolumeAdjustment;
  exerciseCount: number;
  estimatedMinutes: number;
  exercises: PlannedExercise[];
  notes: string[];
  generatedAt: string;
}

export interface WorkoutGenerationInput {
  goal: FitnessGoal;
  experience: ExperienceLevel;
  age: number;
  profileEquipment: EquipmentId[];
  trainingDayCount: number;
  recoveryScore: number;
  sleep: SleepHours;
  energy: EnergyLevel;
  stress: StressLevel;
  availableTime: AvailableTime;
  readinessEquipment: ReadinessEquipment;
  mood: MoodIntent;
  muscle: Record<MuscleGroup, number>;
  hasPain: boolean;
  painParts: PainBodyPart[];
  lastSplitDay: SplitDay | null;
}

export interface ResolveSplitResult {
  splitDay: SplitDay;
  skippedLegDay: boolean;
}
