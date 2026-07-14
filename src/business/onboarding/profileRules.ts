import {
  EquipmentId,
  ExperienceLevel,
  FitnessGoal,
  Gender,
  OnboardingDraft,
  OnboardingStepId,
  UserProfile,
  WeekdayId,
} from '@/types/profile';

export interface OptionDef<T extends string> {
  id: T;
  title: string;
  description: string;
}

export const GENDER_OPTIONS: OptionDef<Gender>[] = [
  { id: 'male', title: 'Male', description: 'Used for plan calibration only.' },
  { id: 'female', title: 'Female', description: 'Used for plan calibration only.' },
  {
    id: 'prefer_not',
    title: 'Prefer not to say',
    description: 'We’ll use gender-neutral defaults.',
  },
];

export const GOAL_OPTIONS: OptionDef<FitnessGoal>[] = [
  {
    id: 'lose_fat',
    title: 'Lose fat',
    description: 'Lean out with sustainable training density.',
  },
  {
    id: 'build_muscle',
    title: 'Build muscle',
    description: 'Progressive overload and recovery focus.',
  },
  {
    id: 'strength',
    title: 'Get stronger',
    description: 'Lift heavier with intentional progression.',
  },
  {
    id: 'endurance',
    title: 'Build endurance',
    description: 'Cardio capacity and work capacity.',
  },
  {
    id: 'general_health',
    title: 'Stay consistent',
    description: 'Feel better, move better, keep the habit.',
  },
];

export const EXPERIENCE_OPTIONS: OptionDef<ExperienceLevel>[] = [
  {
    id: 'beginner',
    title: 'Beginner',
    description: 'New to structured training or returning after a long break.',
  },
  {
    id: 'intermediate',
    title: 'Intermediate',
    description: 'Train regularly and understand basic progressive overload.',
  },
  {
    id: 'advanced',
    title: 'Advanced',
    description: 'Years of consistent training with advanced programming needs.',
  },
];

export const EQUIPMENT_OPTIONS: OptionDef<EquipmentId>[] = [
  {
    id: 'bodyweight',
    title: 'Bodyweight',
    description: 'No equipment required.',
  },
  {
    id: 'dumbbells',
    title: 'Dumbbells',
    description: 'Adjustable or fixed pairs.',
  },
  {
    id: 'barbell',
    title: 'Barbell',
    description: 'Barbell and plates.',
  },
  {
    id: 'machines',
    title: 'Machines',
    description: 'Selectorized or cable machines.',
  },
  {
    id: 'bands',
    title: 'Bands',
    description: 'Resistance bands and light accessories.',
  },
  {
    id: 'full_gym',
    title: 'Full gym',
    description: 'Access to a complete commercial gym.',
  },
];

export const WEEKDAY_OPTIONS: { id: WeekdayId; label: string; short: string }[] =
  [
    { id: 'mon', label: 'Monday', short: 'M' },
    { id: 'tue', label: 'Tuesday', short: 'T' },
    { id: 'wed', label: 'Wednesday', short: 'W' },
    { id: 'thu', label: 'Thursday', short: 'T' },
    { id: 'fri', label: 'Friday', short: 'F' },
    { id: 'sat', label: 'Saturday', short: 'S' },
    { id: 'sun', label: 'Sunday', short: 'S' },
  ];

export const ONBOARDING_STEPS: {
  id: OnboardingStepId;
  path: `/onboarding/${OnboardingStepId}`;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'gender',
    path: '/onboarding/gender',
    title: 'About you',
    subtitle: 'This helps calibrate intensity recommendations.',
  },
  {
    id: 'age',
    path: '/onboarding/age',
    title: 'Your age',
    subtitle: 'We’ll keep training progressions age-appropriate.',
  },
  {
    id: 'height',
    path: '/onboarding/height',
    title: 'Your height',
    subtitle: 'Used for relative load and body metrics.',
  },
  {
    id: 'weight',
    path: '/onboarding/weight',
    title: 'Your weight',
    subtitle: 'A quiet baseline — never shared publicly.',
  },
  {
    id: 'goal',
    path: '/onboarding/goal',
    title: 'Primary goal',
    subtitle: 'One clear north star for your first plan.',
  },
  {
    id: 'experience',
    path: '/onboarding/experience',
    title: 'Experience',
    subtitle: 'So we pace difficulty and recovery correctly.',
  },
  {
    id: 'equipment',
    path: '/onboarding/equipment',
    title: 'Equipment',
    subtitle: 'Select everything you can realistically use.',
  },
  {
    id: 'days',
    path: '/onboarding/days',
    title: 'Training days',
    subtitle: 'Consistency beats volume. Pick days you can keep.',
  },
  {
    id: 'summary',
    path: '/onboarding/summary',
    title: 'Review',
    subtitle: 'Confirm before we lock in your profile.',
  },
  {
    id: 'save',
    path: '/onboarding/save',
    title: 'Almost ready',
    subtitle: 'Saving your profile on this device.',
  },
];

export function getStepIndex(stepId: OnboardingStepId): number {
  return ONBOARDING_STEPS.findIndex((step) => step.id === stepId);
}

export function getStepProgress(stepId: OnboardingStepId): number {
  const index = getStepIndex(stepId);
  if (index < 0) {
    return 0;
  }
  return (index + 1) / ONBOARDING_STEPS.length;
}

export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  const totalInches = cm / 2.54;
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches - feet * 12);
  if (inches === 12) {
    return { feet: feet + 1, inches: 0 };
  }
  return { feet, inches };
}

export function feetInchesToCm(feet: number, inches: number): number {
  return Math.round((feet * 12 + inches) * 2.54);
}

export function kgToLb(kg: number): number {
  return Math.round(kg * 2.20462);
}

export function lbToKg(lb: number): number {
  return Math.round(lb / 2.20462);
}

export function formatHeight(cm: number, unit: 'cm' | 'ft'): string {
  if (unit === 'cm') {
    return `${Math.round(cm)} cm`;
  }
  const { feet, inches } = cmToFeetInches(cm);
  return `${feet}'${inches}"`;
}

export function formatWeight(kg: number, unit: 'kg' | 'lb'): string {
  if (unit === 'kg') {
    return `${Math.round(kg)} kg`;
  }
  return `${kgToLb(kg)} lb`;
}

export function labelForGender(id: Gender): string {
  return GENDER_OPTIONS.find((o) => o.id === id)?.title ?? id;
}

export function labelForGoal(id: FitnessGoal): string {
  return GOAL_OPTIONS.find((o) => o.id === id)?.title ?? id;
}

export function labelForExperience(id: ExperienceLevel): string {
  return EXPERIENCE_OPTIONS.find((o) => o.id === id)?.title ?? id;
}

export function labelForEquipment(id: EquipmentId): string {
  return EQUIPMENT_OPTIONS.find((o) => o.id === id)?.title ?? id;
}

export function labelForDay(id: WeekdayId): string {
  return WEEKDAY_OPTIONS.find((o) => o.id === id)?.label ?? id;
}

export interface StepValidation {
  valid: boolean;
  message?: string;
}

export function validateGender(draft: OnboardingDraft): StepValidation {
  if (!draft.gender) {
    return { valid: false, message: 'Select an option to continue.' };
  }
  return { valid: true };
}

export function validateAge(draft: OnboardingDraft): StepValidation {
  if (draft.age == null) {
    return { valid: false, message: 'Set your age to continue.' };
  }
  if (draft.age < 13 || draft.age > 90) {
    return { valid: false, message: 'Age must be between 13 and 90.' };
  }
  return { valid: true };
}

export function validateHeight(draft: OnboardingDraft): StepValidation {
  if (draft.heightCm == null) {
    return { valid: false, message: 'Set your height to continue.' };
  }
  if (draft.heightCm < 120 || draft.heightCm > 230) {
    return { valid: false, message: 'Height must be between 120 and 230 cm.' };
  }
  return { valid: true };
}

export function validateWeight(draft: OnboardingDraft): StepValidation {
  if (draft.weightKg == null) {
    return { valid: false, message: 'Set your weight to continue.' };
  }
  if (draft.weightKg < 35 || draft.weightKg > 250) {
    return { valid: false, message: 'Weight must be between 35 and 250 kg.' };
  }
  return { valid: true };
}

export function validateGoal(draft: OnboardingDraft): StepValidation {
  if (!draft.goal) {
    return { valid: false, message: 'Choose a primary goal.' };
  }
  return { valid: true };
}

export function validateExperience(draft: OnboardingDraft): StepValidation {
  if (!draft.experience) {
    return { valid: false, message: 'Choose your experience level.' };
  }
  return { valid: true };
}

export function validateEquipment(draft: OnboardingDraft): StepValidation {
  if (draft.equipment.length === 0) {
    return { valid: false, message: 'Select at least one equipment option.' };
  }
  return { valid: true };
}

export function validateDays(draft: OnboardingDraft): StepValidation {
  if (draft.trainingDays.length === 0) {
    return { valid: false, message: 'Pick at least one training day.' };
  }
  if (draft.trainingDays.length > 6) {
    return {
      valid: false,
      message: 'Leave at least one recovery day each week.',
    };
  }
  return { valid: true };
}

export function validateStep(
  stepId: OnboardingStepId,
  draft: OnboardingDraft,
): StepValidation {
  switch (stepId) {
    case 'gender':
      return validateGender(draft);
    case 'age':
      return validateAge(draft);
    case 'height':
      return validateHeight(draft);
    case 'weight':
      return validateWeight(draft);
    case 'goal':
      return validateGoal(draft);
    case 'experience':
      return validateExperience(draft);
    case 'equipment':
      return validateEquipment(draft);
    case 'days':
      return validateDays(draft);
    case 'summary':
    case 'save':
      return validateDraftComplete(draft);
  }
}

export function validateDraftComplete(draft: OnboardingDraft): StepValidation {
  const checks = [
    validateGender(draft),
    validateAge(draft),
    validateHeight(draft),
    validateWeight(draft),
    validateGoal(draft),
    validateExperience(draft),
    validateEquipment(draft),
    validateDays(draft),
  ];
  const firstInvalid = checks.find((check) => !check.valid);
  if (firstInvalid) {
    return firstInvalid;
  }
  return { valid: true };
}

export function buildProfileFromDraft(draft: OnboardingDraft): UserProfile {
  const complete = validateDraftComplete(draft);
  if (
    !complete.valid ||
    draft.gender == null ||
    draft.age == null ||
    draft.heightCm == null ||
    draft.weightKg == null ||
    draft.goal == null ||
    draft.experience == null
  ) {
    throw new Error(complete.message ?? 'Onboarding draft is incomplete.');
  }

  return {
    gender: draft.gender,
    age: draft.age,
    heightCm: draft.heightCm,
    weightKg: draft.weightKg,
    goal: draft.goal,
    experience: draft.experience,
    equipment: [...draft.equipment],
    trainingDays: [...draft.trainingDays],
    createdAt: new Date().toISOString(),
  };
}

export const DEFAULT_ONBOARDING_DRAFT: OnboardingDraft = {
  gender: null,
  age: 28,
  heightCm: 170,
  weightKg: 70,
  heightUnit: 'cm',
  weightUnit: 'kg',
  goal: null,
  experience: null,
  equipment: [],
  trainingDays: [],
};
