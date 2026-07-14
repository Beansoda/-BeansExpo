import { OnboardingShell } from '@/components/onboarding/OnboardingShell';
import { ValueStepper } from '@/components/onboarding/ValueStepper';
import { useOnboardingStore } from '@/store/onboardingStore';

export function AgeScreen() {
  const age = useOnboardingStore((state) => state.draft.age) ?? 28;
  const setAge = useOnboardingStore((state) => state.setAge);

  return (
    <OnboardingShell stepId="age" testID="onboarding-age">
      <ValueStepper
        valueLabel={`${age}`}
        accessibilityLabel={`Age ${age}`}
        testID="age-stepper"
        decrementDisabled={age <= 13}
        incrementDisabled={age >= 90}
        onDecrement={() => setAge(Math.max(13, age - 1))}
        onIncrement={() => setAge(Math.min(90, age + 1))}
      />
    </OnboardingShell>
  );
}
