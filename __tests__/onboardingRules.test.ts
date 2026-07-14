import {
  DEFAULT_ONBOARDING_DRAFT,
  validateAge,
  validateDays,
  validateDraftComplete,
  validateEquipment,
  validateGender,
  buildProfileFromDraft,
} from '@/business/onboarding/profileRules';
import { OnboardingDraft } from '@/types/profile';

function completeDraft(
  overrides: Partial<OnboardingDraft> = {},
): OnboardingDraft {
  return {
    ...DEFAULT_ONBOARDING_DRAFT,
    gender: 'male',
    age: 28,
    heightCm: 175,
    weightKg: 72,
    goal: 'build_muscle',
    experience: 'intermediate',
    equipment: ['dumbbells'],
    trainingDays: ['mon', 'wed', 'fri'],
    ...overrides,
  };
}

describe('onboarding profileRules', () => {
  it('requires gender', () => {
    expect(validateGender(DEFAULT_ONBOARDING_DRAFT).valid).toBe(false);
    expect(validateGender(completeDraft()).valid).toBe(true);
  });

  it('validates age bounds', () => {
    expect(validateAge(completeDraft({ age: 12 })).valid).toBe(false);
    expect(validateAge(completeDraft({ age: 28 })).valid).toBe(true);
  });

  it('requires equipment and training days', () => {
    expect(validateEquipment(completeDraft({ equipment: [] })).valid).toBe(
      false,
    );
    expect(validateDays(completeDraft({ trainingDays: [] })).valid).toBe(false);
    expect(validateDays(completeDraft()).valid).toBe(true);
  });

  it('builds a profile from a complete draft', () => {
    const profile = buildProfileFromDraft(completeDraft());
    expect(profile.goal).toBe('build_muscle');
    expect(profile.equipment).toEqual(['dumbbells']);
    expect(profile.trainingDays).toHaveLength(3);
  });

  it('marks incomplete drafts invalid', () => {
    expect(validateDraftComplete(DEFAULT_ONBOARDING_DRAFT).valid).toBe(false);
    expect(validateDraftComplete(completeDraft()).valid).toBe(true);
  });
});
