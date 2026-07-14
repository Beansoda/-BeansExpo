import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { WEEKDAY_OPTIONS } from '@/business/onboarding/profileRules';
import { theme } from '@/theme';
import { WeekdayId } from '@/types/profile';

export interface DayPickerProps {
  selected: WeekdayId[];
  onToggle: (day: WeekdayId) => void;
  testID?: string;
}

export function DayPicker({
  selected,
  onToggle,
  testID = 'day-picker',
}: DayPickerProps) {
  return (
    <View style={styles.row} testID={testID}>
      {WEEKDAY_OPTIONS.map((day) => {
        const isSelected = selected.includes(day.id);
        return (
          <Pressable
            key={day.id}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={day.label}
            onPress={() => onToggle(day.id)}
            style={[styles.day, isSelected && styles.daySelected]}
            testID={`${testID}-${day.id}`}
          >
            <AppText
              variant="bodyStrong"
              color={isSelected ? 'chipSelectedText' : 'textSecondary'}
            >
              {day.short}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: theme.spacing.xs,
    marginTop: theme.spacing['2xl'],
  },
  day: {
    flex: 1,
    aspectRatio: 1,
    maxWidth: 48,
    borderRadius: theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.glassFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.glassBorder,
  },
  daySelected: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
});
