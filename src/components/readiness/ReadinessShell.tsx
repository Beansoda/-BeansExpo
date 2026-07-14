import { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  SlideInRight,
  SlideOutLeft,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';

import { StepProgress } from '@/components/onboarding/StepProgress';
import { AppHeader } from '@/components/layout/AppHeader';
import { BottomActionBar } from '@/components/layout/BottomActionBar';
import { SafeAreaScreen } from '@/components/layout/SafeAreaScreen';
import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { SecondaryButton } from '@/components/ui/SecondaryButton';
import {
  getStepIndex,
  getStepProgress,
  READINESS_STEPS,
  validateStep,
} from '@/business/readiness/readinessRules';
import { useToast } from '@/hooks/useToast';
import { useAppStore } from '@/store/appStore';
import { useReadinessStore } from '@/store/readinessStore';
import { theme } from '@/theme';
import { ReadinessStepId } from '@/types/readiness';

export interface ReadinessShellProps extends PropsWithChildren {
  stepId: ReadinessStepId;
  title?: string;
  subtitle?: string;
  scroll?: boolean;
  continueLabel?: string;
  onContinue?: () => void | Promise<void>;
  continueDisabled?: boolean;
  hideContinue?: boolean;
  testID?: string;
}

export function ReadinessShell({
  stepId,
  title,
  subtitle,
  scroll = true,
  continueLabel = 'Continue',
  onContinue,
  continueDisabled,
  hideContinue = false,
  children,
  testID,
}: ReadinessShellProps) {
  const router = useRouter();
  const today = useReadinessStore((state) => state.today);
  const reduceMotion = useAppStore((state) => state.reduceMotion);
  const { showToast } = useToast();

  const meta = READINESS_STEPS.find((step) => step.id === stepId);
  const index = getStepIndex(stepId);
  const progress = getStepProgress(stepId);
  const heading = title ?? meta?.title ?? '';
  const support = subtitle ?? meta?.subtitle ?? '';
  const validation = validateStep(stepId, today);
  const isContinueDisabled = continueDisabled ?? !validation.valid;

  const goBack = () => {
    if (index <= 0) {
      router.replace('/home');
      return;
    }
    const previous = READINESS_STEPS[index - 1];
    router.replace(previous.path);
  };

  const handleContinue = async () => {
    const current = validateStep(stepId, today);
    if (!current.valid) {
      showToast({
        title: 'Almost there',
        message: current.message,
        variant: 'info',
      });
      return;
    }

    if (onContinue) {
      await onContinue();
      return;
    }

    const next = READINESS_STEPS[index + 1];
    if (next) {
      router.push(next.path);
    }
  };

  const entering = reduceMotion
    ? FadeIn.duration(theme.motion.duration.fast)
    : SlideInRight.duration(theme.motion.duration.normal);
  const exiting = reduceMotion
    ? FadeOut.duration(theme.motion.duration.fast)
    : SlideOutLeft.duration(theme.motion.duration.normal);

  return (
    <SafeAreaScreen
      scroll={scroll}
      fadeIn={false}
      testID={testID}
      bottomBar={
        hideContinue ? undefined : (
          <BottomActionBar>
            <PrimaryButton
              label={continueLabel}
              onPress={() => {
                void handleContinue();
              }}
              disabled={isContinueDisabled}
              testID={`${stepId}-continue`}
            />
            <SecondaryButton
              label="Back"
              onPress={goBack}
              testID={`${stepId}-back`}
            />
          </BottomActionBar>
        )
      }
    >
      <StepProgress
        progress={progress}
        label={`Step ${index + 1} of ${READINESS_STEPS.length}`}
      />
      <AppHeader title="Readiness" onBack={goBack} />
      <Animated.View entering={entering} exiting={exiting} style={styles.body}>
        <AppText variant="caption" color="textTertiary" style={styles.stepLabel}>
          Step {index + 1} of {READINESS_STEPS.length}
        </AppText>
        <AppText variant="title" style={styles.title}>
          {heading}
        </AppText>
        {support ? (
          <AppText variant="body" color="textSecondary" style={styles.subtitle}>
            {support}
          </AppText>
        ) : null}
        <View style={styles.content}>{children}</View>
        {!validation.valid && validation.message ? (
          <AppText
            variant="caption"
            color="danger"
            style={styles.error}
            testID={`${stepId}-validation`}
          >
            {validation.message}
          </AppText>
        ) : null}
      </Animated.View>
    </SafeAreaScreen>
  );
}

const styles = StyleSheet.create({
  body: {
    flexGrow: 1,
  },
  stepLabel: {
    marginBottom: theme.spacing.sm,
  },
  title: {
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    marginBottom: theme.spacing['2xl'],
    maxWidth: 340,
  },
  content: {
    flexGrow: 1,
    paddingBottom: theme.spacing.xl,
  },
  error: {
    marginTop: theme.spacing.md,
  },
});
