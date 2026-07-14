import { StyleSheet, View } from 'react-native';

import { OnboardingShell } from '@/components/onboarding/OnboardingShell';
import { UnitToggle } from '@/components/onboarding/UnitToggle';
import { ValueStepper } from '@/components/onboarding/ValueStepper';
import {
  formatWeight,
  kgToLb,
  lbToKg,
} from '@/business/onboarding/profileRules';
import { useOnboardingStore } from '@/store/onboardingStore';
import { theme } from '@/theme';

export function WeightScreen() {
  const weightKg = useOnboardingStore((state) => state.draft.weightKg) ?? 70;
  const weightUnit = useOnboardingStore((state) => state.draft.weightUnit);
  const setWeightKg = useOnboardingStore((state) => state.setWeightKg);
  const setWeightUnit = useOnboardingStore((state) => state.setWeightUnit);

  const displayLb = kgToLb(weightKg);

  return (
    <OnboardingShell stepId="weight" testID="onboarding-weight">
      <View style={styles.unitRow}>
        <UnitToggle
          value={weightUnit}
          onChange={setWeightUnit}
          options={[
            { value: 'kg', label: 'kg' },
            { value: 'lb', label: 'lb' },
          ]}
          testID="weight-unit"
        />
      </View>
      {weightUnit === 'kg' ? (
        <ValueStepper
          valueLabel={formatWeight(weightKg, 'kg')}
          accessibilityLabel={`Weight ${weightKg} kilograms`}
          testID="weight-stepper"
          decrementDisabled={weightKg <= 35}
          incrementDisabled={weightKg >= 250}
          onDecrement={() => setWeightKg(Math.max(35, weightKg - 1))}
          onIncrement={() => setWeightKg(Math.min(250, weightKg + 1))}
        />
      ) : (
        <ValueStepper
          valueLabel={formatWeight(weightKg, 'lb')}
          accessibilityLabel={`Weight ${displayLb} pounds`}
          testID="weight-stepper"
          decrementDisabled={weightKg <= 35}
          incrementDisabled={weightKg >= 250}
          onDecrement={() => setWeightKg(Math.max(35, lbToKg(displayLb - 1)))}
          onIncrement={() => setWeightKg(Math.min(250, lbToKg(displayLb + 1)))}
        />
      )}
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({
  unitRow: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
});
