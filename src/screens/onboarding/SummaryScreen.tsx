import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { OnboardingShell } from '@/components/onboarding/OnboardingShell';
import { AppText } from '@/components/ui/AppText';
import {
  formatHeight,
  formatWeight,
  labelForDay,
  labelForEquipment,
  labelForExperience,
  labelForGender,
  labelForGoal,
} from '@/business/onboarding/profileRules';
import { useOnboardingStore } from '@/store/onboardingStore';
import { theme } from '@/theme';
import { OnboardingStepId } from '@/types/profile';

interface SummaryRowProps {
  label: string;
  value: string;
  onEdit: () => void;
  testID?: string;
}

function SummaryRow({ label, value, onEdit, testID }: SummaryRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Edit ${label}`}
      onPress={onEdit}
      style={styles.row}
      testID={testID}
    >
      <View style={styles.rowCopy}>
        <AppText variant="caption" color="textTertiary">
          {label}
        </AppText>
        <AppText variant="bodyStrong">{value}</AppText>
      </View>
      <AppText variant="caption" color="accent">
        Edit
      </AppText>
    </Pressable>
  );
}

export function SummaryScreen() {
  const router = useRouter();
  const draft = useOnboardingStore((state) => state.draft);

  const go = (stepId: OnboardingStepId) => {
    router.push(`/onboarding/${stepId}?from=summary`);
  };

  return (
    <OnboardingShell
      stepId="summary"
      continueLabel="Looks good"
      testID="onboarding-summary"
    >
      <View style={styles.card}>
        <SummaryRow
          label="Gender"
          value={draft.gender ? labelForGender(draft.gender) : '—'}
          onEdit={() => go('gender')}
          testID="summary-gender"
        />
        <SummaryRow
          label="Age"
          value={draft.age != null ? `${draft.age}` : '—'}
          onEdit={() => go('age')}
          testID="summary-age"
        />
        <SummaryRow
          label="Height"
          value={
            draft.heightCm != null
              ? formatHeight(draft.heightCm, draft.heightUnit)
              : '—'
          }
          onEdit={() => go('height')}
          testID="summary-height"
        />
        <SummaryRow
          label="Weight"
          value={
            draft.weightKg != null
              ? formatWeight(draft.weightKg, draft.weightUnit)
              : '—'
          }
          onEdit={() => go('weight')}
          testID="summary-weight"
        />
        <SummaryRow
          label="Goal"
          value={draft.goal ? labelForGoal(draft.goal) : '—'}
          onEdit={() => go('goal')}
          testID="summary-goal"
        />
        <SummaryRow
          label="Experience"
          value={draft.experience ? labelForExperience(draft.experience) : '—'}
          onEdit={() => go('experience')}
          testID="summary-experience"
        />
        <SummaryRow
          label="Equipment"
          value={
            draft.equipment.length > 0
              ? draft.equipment.map(labelForEquipment).join(', ')
              : '—'
          }
          onEdit={() => go('equipment')}
          testID="summary-equipment"
        />
        <SummaryRow
          label="Training days"
          value={
            draft.trainingDays.length > 0
              ? draft.trainingDays.map(labelForDay).join(', ')
              : '—'
          }
          onEdit={() => go('days')}
          testID="summary-days"
        />
      </View>
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: theme.radius.xl,
    backgroundColor: theme.colors.glassFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.glassBorder,
    paddingHorizontal: theme.spacing.lg,
    ...theme.shadows.softSm,
  },
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.borderSubtle,
    paddingVertical: theme.spacing.md,
  },
  rowCopy: {
    flex: 1,
    gap: theme.spacing.xxs,
  },
});
