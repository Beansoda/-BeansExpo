import { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  SlideInRight,
  SlideOutLeft,
} from 'react-native-reanimated';
import { useLocalSearchParams, useRouter } from 'expo-router';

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
  ONBOARDING_STEPS,
  validateStep,
} from '@/business/onboarding/profileRules';
import { useToast } from '@/hooks/useToast';
import { useAppStore } from '@/store/appStore';
import { useOnboardingStore } from '@/store/onboardingStore';
import { theme } from '@/theme';
import { OnboardingStepId } from '@/types/profile';

export interface OnboardingShellProps extends PropsWithChildren {
  stepId: OnboardingStepId;
  title?: string;
  subtitle?: string;
  scroll?: boolean;
  continueLabel?: string;
  onContinue?: () => void | Promise<void>;
  continueDisabled?: boolean;
  continueLoading?: boolean;
  hideContinue?: boolean;
  testID?: string;
}

function readFromParam(value: string | string[] | undefined): string | null {
  if (typeof value === 'string') {
    return value;
  }
  if (Array.isArray(value) && value[0]) {
    return value[0];
  }
  return null;
}

export function OnboardingShell({
  stepId,
  title,
  subtitle,
  scroll = true,
  continueLabel = 'Continue',
  onContinue,
  continueDisabled,
  continueLoading = false,
  hideContinue = false,
  children,
  testID,
}: OnboardingShellProps) {
  const router = useRouter();
  const params = useLocalSearchParams<{ from?: string | string[] }>();
  const draft = useOnboardingStore((state) => state.draft);
  const reduceMotion = useAppStore((state) => state.reduceMotion);
  const { showToast } = useToast();

  const fromSummary = readFromParam(params.from) === 'summary';
  const meta = ONBOARDING_STEPS.find((step) => step.id === stepId);
  const index = getStepIndex(stepId);
  const progress = getStepProgress(stepId);
  const heading = title ?? meta?.title ?? '';
  const support = subtitle ?? meta?.subtitle ?? '';
  const validation = validateStep(stepId, draft);
  const isContinueDisabled =
    continueDisabled ?? (stepId !== 'summary' && stepId !== 'save'
      ? !validation.valid
      : false);

  const goBack = () => {
    if (fromSummary) {
      router.replace('/onboarding/summary');
      return;
    }
    if (index <= 0) {
      router.replace('/welcome');
      return;
    }
    const previous = ONBOARDING_STEPS[index - 1];
    router.replace(previous.path);
  };

  const handleContinue = async () => {
    const currentValidation = validateStep(stepId, draft);
    if (!currentValidation.valid) {
      showToast({
        title: 'Almost there',
        message: currentValidation.message,
        variant: 'info',
      });
      return;
    }

    if (onContinue) {
      await onContinue();
      return;
    }

    if (fromSummary) {
      router.replace('/onboarding/summary');
      return;
    }

    const next = ONBOARDING_STEPS[index + 1];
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

  const primaryLabel = fromSummary ? 'Save changes' : continueLabel;

  return (
    <SafeAreaScreen
      scroll={scroll}
      fadeIn={false}
      testID={testID}
      bottomBar={
        hideContinue ? undefined : (
          <BottomActionBar>
            <PrimaryButton
              label={primaryLabel}
              onPress={() => {
                void handleContinue();
              }}
              disabled={isContinueDisabled}
              loading={continueLoading}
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
        label={`Step ${index + 1} of ${ONBOARDING_STEPS.length}`}
      />
      <AppHeader title="Profile" onBack={goBack} />
      <Animated.View entering={entering} exiting={exiting} style={styles.body}>
        <AppText variant="caption" color="textTertiary" style={styles.stepLabel}>
          Step {index + 1} of {ONBOARDING_STEPS.length}
          {fromSummary ? ' · Editing' : ''}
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
