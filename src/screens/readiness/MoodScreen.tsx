import { OptionCard } from '@/components/onboarding/OptionCard';
import { ReadinessShell } from '@/components/readiness/ReadinessShell';
import { MOOD_OPTIONS } from '@/business/readiness/readinessRules';
import { useReadinessStore } from '@/store/readinessStore';

export function MoodScreen() {
  const mood = useReadinessStore((state) => state.today.mood);
  const setMood = useReadinessStore((state) => state.setMood);

  return (
    <ReadinessShell stepId="mood" testID="readiness-mood">
      {MOOD_OPTIONS.map((option) => (
        <OptionCard
          key={option.id}
          title={option.title}
          description={option.description}
          selected={mood === option.id}
          onPress={() => setMood(option.id)}
          testID={`mood-${option.id}`}
        />
      ))}
    </ReadinessShell>
  );
}
