import { StyleSheet, View } from 'react-native';

import { OnboardingShell } from '@/components/onboarding/OnboardingShell';
import { UnitToggle } from '@/components/onboarding/UnitToggle';
import { ValueStepper } from '@/components/onboarding/ValueStepper';
import {
  cmToFeetInches,
  feetInchesToCm,
  formatHeight,
} from '@/business/onboarding/profileRules';
import { useOnboardingStore } from '@/store/onboardingStore';
import { theme } from '@/theme';

export function HeightScreen() {
  const heightCm = useOnboardingStore((state) => state.draft.heightCm) ?? 170;
  const heightUnit = useOnboardingStore((state) => state.draft.heightUnit);
  const setHeightCm = useOnboardingStore((state) => state.setHeightCm);
  const setHeightUnit = useOnboardingStore((state) => state.setHeightUnit);

  const imperial = cmToFeetInches(heightCm);

  return (
    <OnboardingShell stepId="height" testID="onboarding-height">
      <View style={styles.unitRow}>
        <UnitToggle
          value={heightUnit}
          onChange={setHeightUnit}
          options={[
            { value: 'cm', label: 'cm' },
            { value: 'ft', label: 'ft' },
          ]}
          testID="height-unit"
        />
      </View>
      {heightUnit === 'cm' ? (
        <ValueStepper
          valueLabel={formatHeight(heightCm, 'cm')}
          accessibilityLabel={`Height ${heightCm} centimeters`}
          testID="height-stepper"
          decrementDisabled={heightCm <= 120}
          incrementDisabled={heightCm >= 230}
          onDecrement={() => setHeightCm(Math.max(120, heightCm - 1))}
          onIncrement={() => setHeightCm(Math.min(230, heightCm + 1))}
        />
      ) : (
        <ValueStepper
          valueLabel={formatHeight(heightCm, 'ft')}
          accessibilityLabel={`Height ${imperial.feet} feet ${imperial.inches} inches`}
          testID="height-stepper"
          decrementDisabled={heightCm <= 120}
          incrementDisabled={heightCm >= 230}
          onDecrement={() => {
            const nextInches = imperial.feet * 12 + imperial.inches - 1;
            setHeightCm(
              Math.max(120, feetInchesToCm(Math.floor(nextInches / 12), nextInches % 12)),
            );
          }}
          onIncrement={() => {
            const nextInches = imperial.feet * 12 + imperial.inches + 1;
            setHeightCm(
              Math.min(230, feetInchesToCm(Math.floor(nextInches / 12), nextInches % 12)),
            );
          }}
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
