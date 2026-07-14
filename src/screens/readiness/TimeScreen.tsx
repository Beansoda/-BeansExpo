import { OptionCard } from '@/components/onboarding/OptionCard';
import { ReadinessShell } from '@/components/readiness/ReadinessShell';
import { TIME_OPTIONS } from '@/business/readiness/readinessRules';
import { useReadinessStore } from '@/store/readinessStore';

export function TimeScreen() {
  const time = useReadinessStore((state) => state.today.time);
  const setTime = useReadinessStore((state) => state.setTime);

  return (
    <ReadinessShell stepId="time" testID="readiness-time">
      {TIME_OPTIONS.map((option) => (
        <OptionCard
          key={option.id}
          title={option.title}
          selected={time === option.id}
          onPress={() => setTime(option.id)}
          testID={`time-${option.id}`}
        />
      ))}
    </ReadinessShell>
  );
}
