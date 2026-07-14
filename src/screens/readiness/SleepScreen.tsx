import { OptionCard } from '@/components/onboarding/OptionCard';
import { ReadinessShell } from '@/components/readiness/ReadinessShell';
import { SLEEP_OPTIONS } from '@/business/readiness/readinessRules';
import { useReadinessStore } from '@/store/readinessStore';

export function SleepScreen() {
  const sleep = useReadinessStore((state) => state.today.sleep);
  const setSleep = useReadinessStore((state) => state.setSleep);

  return (
    <ReadinessShell stepId="sleep" testID="readiness-sleep">
      {SLEEP_OPTIONS.map((option) => (
        <OptionCard
          key={option.id}
          title={option.title}
          selected={sleep === option.id}
          onPress={() => setSleep(option.id)}
          testID={`sleep-${option.id}`}
        />
      ))}
    </ReadinessShell>
  );
}
