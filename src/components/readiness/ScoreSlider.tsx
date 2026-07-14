import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { theme } from '@/theme';

export interface ScoreSliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  testID?: string;
}

export function ScoreSlider({
  label,
  value,
  onChange,
  min = 0,
  max = 5,
  testID,
}: ScoreSliderProps) {
  const options = Array.from({ length: max - min + 1 }, (_, index) => min + index);

  return (
    <View style={styles.wrap} testID={testID}>
      <View style={styles.header}>
        <AppText variant="bodyStrong">{label}</AppText>
        <AppText variant="caption" color="accent">
          {value}
        </AppText>
      </View>
      <View style={styles.row}>
        {options.map((option) => {
          const selected = option === value;
          return (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${label} ${option}`}
              onPress={() => onChange(option)}
              style={[styles.chip, selected && styles.chipSelected]}
              testID={testID ? `${testID}-${option}` : undefined}
            >
              <AppText
                variant="caption"
                color={selected ? 'chipSelectedText' : 'textSecondary'}
              >
                {option}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: theme.spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
  },
  chip: {
    flex: 1,
    minHeight: 40,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.glassFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.glassBorder,
  },
  chipSelected: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
});
