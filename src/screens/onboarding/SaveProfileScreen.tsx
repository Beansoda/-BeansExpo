import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { LoadingState } from '@/components/feedback/LoadingState';
import { OnboardingShell } from '@/components/onboarding/OnboardingShell';
import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useToast } from '@/hooks/useToast';
import { useOnboardingStore } from '@/store/onboardingStore';
import { theme } from '@/theme';

export function SaveProfileScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const [attempt, setAttempt] = useState(0);
  const isSaving = useOnboardingStore((state) => state.isSaving);
  const saveError = useOnboardingStore((state) => state.saveError);
  const saveProfile = useOnboardingStore((state) => state.saveProfile);
  const clearSaveError = useOnboardingStore((state) => state.clearSaveError);

  useEffect(() => {
    let cancelled = false;

    const runSave = async () => {
      try {
        await saveProfile();
        // Completion flag is set inside saveProfile before return.
        if (cancelled) {
          return;
        }
        showToast({
          title: 'Profile saved',
          message: 'Your training profile is ready.',
          variant: 'success',
        });
        router.replace('/home');
      } catch {
        // Error rendered from store.saveError
      }
    };

    void runSave();

    return () => {
      cancelled = true;
    };
  }, [attempt, router, saveProfile, showToast]);

  return (
    <OnboardingShell
      stepId="save"
      hideContinue
      scroll={false}
      testID="onboarding-save"
    >
      {isSaving || !saveError ? (
        <LoadingState message="Saving your profile…" />
      ) : (
        <View style={styles.error}>
          <AppText variant="headline" color="danger">
            Couldn’t save
          </AppText>
          <AppText variant="body" color="textSecondary" style={styles.message}>
            {saveError}
          </AppText>
          <PrimaryButton
            label="Try again"
            onPress={() => {
              clearSaveError();
              setAttempt((value) => value + 1);
            }}
            testID="save-retry"
          />
        </View>
      )}
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({
  error: {
    flex: 1,
    justifyContent: 'center',
    gap: theme.spacing.md,
  },
  message: {
    marginBottom: theme.spacing.lg,
  },
});
