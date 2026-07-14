import { OnboardingShell } from '@/components/onboarding/OnboardingShell';
import { OptionCard } from '@/components/onboarding/OptionCard';
import { EXPERIENCE_OPTIONS } from '@/business/onboarding/profileRules';
import { useOnboardingStore } from '@/store/onboardingStore';

export function ExperienceScreen() {
  const experience = useOnboardingStore((state) => state.draft.experience);
  const setExperience = useOnboardingStore((state) => state.setExperience);

  return (
    <OnboardingShell stepId="experience" testID="onboarding-experience">
      {EXPERIENCE_OPTIONS.map((option) => (
        <OptionCard
          key={option.id}
          title={option.title}
          description={option.description}
          selected={experience === option.id}
          onPress={() => setExperience(option.id)}
          testID={`experience-${option.id}`}
        />
      ))}
    </OnboardingShell>
  );
}
