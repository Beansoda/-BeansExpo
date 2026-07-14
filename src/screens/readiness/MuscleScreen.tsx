import { ReadinessShell } from '@/components/readiness/ReadinessShell';
import { ScoreSlider } from '@/components/readiness/ScoreSlider';
import { MUSCLE_GROUPS } from '@/business/readiness/readinessRules';
import { useReadinessStore } from '@/store/readinessStore';

export function MuscleScreen() {
  const muscle = useReadinessStore((state) => state.today.muscle);
  const setMuscleScore = useReadinessStore((state) => state.setMuscleScore);

  return (
    <ReadinessShell stepId="muscle" testID="readiness-muscle">
      {MUSCLE_GROUPS.map((group) => (
        <ScoreSlider
          key={group.id}
          label={group.title}
          value={muscle[group.id]}
          onChange={(value) => setMuscleScore(group.id, value)}
          testID={`muscle-${group.id}`}
        />
      ))}
    </ReadinessShell>
  );
}
