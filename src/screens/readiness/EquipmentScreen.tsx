import { OptionCard } from '@/components/onboarding/OptionCard';
import { ReadinessShell } from '@/components/readiness/ReadinessShell';
import { EQUIPMENT_OPTIONS } from '@/business/readiness/readinessRules';
import { useReadinessStore } from '@/store/readinessStore';

export function EquipmentScreen() {
  const equipment = useReadinessStore((state) => state.today.equipment);
  const setEquipment = useReadinessStore((state) => state.setEquipment);

  return (
    <ReadinessShell stepId="equipment" testID="readiness-equipment">
      {EQUIPMENT_OPTIONS.map((option) => (
        <OptionCard
          key={option.id}
          title={option.title}
          description={option.description}
          selected={equipment === option.id}
          onPress={() => setEquipment(option.id)}
          testID={`equipment-${option.id}`}
        />
      ))}
    </ReadinessShell>
  );
}
