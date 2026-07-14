import { OnboardingShell } from '@/components/onboarding/OnboardingShell';
import { OptionCard } from '@/components/onboarding/OptionCard';
import { GOAL_OPTIONS } from '@/business/onboarding/profileRules';
import { useOnboardingStore } from '@/store/onboardingStore';

export function GoalScreen() {
  const goal = useOnboardingStore((state) => state.draft.goal);
  const setGoal = useOnboardingStore((state) => state.setGoal);

  return (
    <OnboardingShell stepId="goal" testID="onboarding-goal">
      {GOAL_OPTIONS.map((option) => (
        <OptionCard
          key={option.id}
          title={option.title}
          description={option.description}
          selected={goal === option.id}
          onPress={() => setGoal(option.id)}
          testID={`goal-${option.id}`}
        />
      ))}
    </OnboardingShell>
  );
}
