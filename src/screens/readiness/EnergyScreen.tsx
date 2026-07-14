import { OptionCard } from '@/components/onboarding/OptionCard';
import { ReadinessShell } from '@/components/readiness/ReadinessShell';
import { ENERGY_OPTIONS } from '@/business/readiness/readinessRules';
import { useReadinessStore } from '@/store/readinessStore';

export function EnergyScreen() {
  const energy = useReadinessStore((state) => state.today.energy);
  const setEnergy = useReadinessStore((state) => state.setEnergy);

  return (
    <ReadinessShell stepId="energy" testID="readiness-energy">
      {ENERGY_OPTIONS.map((option) => (
        <OptionCard
          key={option.id}
          title={option.title}
          selected={energy === option.id}
          onPress={() => setEnergy(option.id)}
          testID={`energy-${option.id}`}
        />
      ))}
    </ReadinessShell>
  );
}
