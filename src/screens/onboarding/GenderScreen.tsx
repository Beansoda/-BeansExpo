import { OnboardingShell } from '@/components/onboarding/OnboardingShell';
import { OptionCard } from '@/components/onboarding/OptionCard';
import { GENDER_OPTIONS } from '@/business/onboarding/profileRules';
import { useOnboardingStore } from '@/store/onboardingStore';

export function GenderScreen() {
  const gender = useOnboardingStore((state) => state.draft.gender);
  const setGender = useOnboardingStore((state) => state.setGender);

  return (
    <OnboardingShell stepId="gender" testID="onboarding-gender">
      {GENDER_OPTIONS.map((option) => (
        <OptionCard
          key={option.id}
          title={option.title}
          description={option.description}
          selected={gender === option.id}
          onPress={() => setGender(option.id)}
          testID={`gender-${option.id}`}
        />
      ))}
    </OnboardingShell>
  );
}
