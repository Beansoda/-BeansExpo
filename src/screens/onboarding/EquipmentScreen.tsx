import { StyleSheet } from 'react-native';

import { OnboardingShell } from '@/components/onboarding/OnboardingShell';
import { OptionCard } from '@/components/onboarding/OptionCard';
import { AppText } from '@/components/ui/AppText';
import { EQUIPMENT_OPTIONS } from '@/business/onboarding/profileRules';
import { useOnboardingStore } from '@/store/onboardingStore';
import { theme } from '@/theme';

export function EquipmentScreen() {
  const equipment = useOnboardingStore((state) => state.draft.equipment);
  const toggleEquipment = useOnboardingStore((state) => state.toggleEquipment);

  return (
    <OnboardingShell stepId="equipment" testID="onboarding-equipment">
      <AppText variant="caption" color="textTertiary" style={styles.hint}>
        Select all that apply
      </AppText>
      {EQUIPMENT_OPTIONS.map((option) => (
        <OptionCard
          key={option.id}
          title={option.title}
          description={option.description}
          selected={equipment.includes(option.id)}
          onPress={() => toggleEquipment(option.id)}
          testID={`equipment-${option.id}`}
        />
      ))}
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({
  hint: {
    marginBottom: theme.spacing.md,
  },
});
