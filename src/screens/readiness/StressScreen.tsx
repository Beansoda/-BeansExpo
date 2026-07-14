import { OptionCard } from '@/components/onboarding/OptionCard';
import { ReadinessShell } from '@/components/readiness/ReadinessShell';
import { STRESS_OPTIONS } from '@/business/readiness/readinessRules';
import { useReadinessStore } from '@/store/readinessStore';

export function StressScreen() {
  const stress = useReadinessStore((state) => state.today.stress);
  const setStress = useReadinessStore((state) => state.setStress);

  return (
    <ReadinessShell stepId="stress" testID="readiness-stress">
      {STRESS_OPTIONS.map((option) => (
        <OptionCard
          key={option.id}
          title={option.title}
          description={option.description}
          selected={stress === option.id}
          onPress={() => setStress(option.id)}
          testID={`stress-${option.id}`}
        />
      ))}
    </ReadinessShell>
  );
}
