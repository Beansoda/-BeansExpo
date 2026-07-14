import { useEffect, useRef } from 'react';
import { StyleSheet, Vibration, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { SecondaryButton } from '@/components/ui/SecondaryButton';
import { formatRestClock } from '@/business/session/restTimer';
import { useAppStore } from '@/store/appStore';
import { useWorkoutSessionStore } from '@/store/workoutSessionStore';
import { theme } from '@/theme';

export function RestTimerPanel({ testID = 'rest-timer' }: { testID?: string }) {
  const reduceMotion = useAppStore((state) => state.reduceMotion);
  const remainingSeconds = useWorkoutSessionStore(
    (state) => state.session?.restTimer.remainingSeconds ?? 0,
  );
  const durationSeconds = useWorkoutSessionStore(
    (state) => state.session?.restTimer.durationSeconds ?? 0,
  );
  const running = useWorkoutSessionStore(
    (state) => state.session?.restTimer.running ?? false,
  );
  const endsAt = useWorkoutSessionStore(
    (state) => state.session?.restTimer.endsAt ?? null,
  );
  const sessionStatus = useWorkoutSessionStore(
    (state) => state.session?.sessionStatus,
  );
  const pauseRest = useWorkoutSessionStore((state) => state.pauseRest);
  const resumeRest = useWorkoutSessionStore((state) => state.resumeRest);
  const addRest = useWorkoutSessionStore((state) => state.addRest);
  const skipRest = useWorkoutSessionStore((state) => state.skipRest);
  const tickRest = useWorkoutSessionStore((state) => state.tickRest);
  const finishedRef = useRef(false);

  useEffect(() => {
    if (!running || sessionStatus !== 'active') {
      return;
    }
    finishedRef.current = false;
    const id = setInterval(() => {
      const finished = tickRest();
      if (finished && !finishedRef.current) {
        finishedRef.current = true;
        if (!reduceMotion) {
          Vibration.vibrate(400);
        }
      }
    }, 1000);
    return () => {
      clearInterval(id);
      Vibration.cancel();
    };
  }, [running, endsAt, tickRest, reduceMotion, sessionStatus]);

  if (durationSeconds <= 0) {
    return null;
  }

  if (remainingSeconds <= 0 && !running) {
    return (
      <View style={styles.done} testID={testID}>
        <AppText variant="headline" color="accent">
          Rest complete
        </AppText>
        <AppText variant="caption" color="textSecondary">
          Ready for the next set.
        </AppText>
      </View>
    );
  }

  const disabled = sessionStatus !== 'active';

  return (
    <View style={styles.panel} testID={testID}>
      <AppText variant="caption" color="textTertiary">
        Rest timer
      </AppText>
      <AppText variant="display" style={styles.clock}>
        {formatRestClock(remainingSeconds)}
      </AppText>
      <View style={styles.row}>
        {running ? (
          <SecondaryButton
            label="Pause"
            onPress={pauseRest}
            disabled={disabled}
            testID="rest-pause"
            style={styles.btn}
          />
        ) : (
          <SecondaryButton
            label="Resume"
            onPress={resumeRest}
            disabled={disabled}
            testID="rest-resume"
            style={styles.btn}
          />
        )}
        <SecondaryButton
          label="+15s"
          onPress={() => addRest(15)}
          disabled={disabled}
          testID="rest-add"
          style={styles.btn}
        />
        <PrimaryButton
          label="Skip Rest"
          onPress={skipRest}
          disabled={disabled}
          testID="rest-skip"
          style={styles.btn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderRadius: theme.radius.xl,
    backgroundColor: theme.colors.glassFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.glassBorder,
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
    marginTop: theme.spacing.lg,
  },
  done: {
    marginTop: theme.spacing.lg,
    gap: theme.spacing.xs,
  },
  clock: {
    marginVertical: theme.spacing.sm,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  btn: {
    flexGrow: 1,
    minWidth: 96,
  },
});
