import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Screen } from '../../components/Screen';
import { Heading, Body, Caption } from '../../components/Text';
import { Button } from '../../components/Button';
import { useLocale } from '../../i18n/LocaleContext';
import { onboardingApi } from '../../api/onboarding';
import { colors, radii, spacing } from '../../theme/tokens';

type Stage = 'submitted' | 'reviewing' | 'granted' | 'rejected';

export function ReviewScreen() {
  const { t } = useLocale();
  const navigation = useNavigation<any>();
  const [stage, setStage] = useState<Stage>('reviewing');

  useEffect(() => {
    let cancelled = false;
    async function poll() {
      try {
        const { data } = await onboardingApi.getVerificationStatus();
        if (cancelled) return;
        if (data.userStatus === 'active') setStage('granted');
        else if (data.attemptStatus === 'rejected') setStage('rejected');
      } catch {
        // keep showing "reviewing" — a transient network issue shouldn't flip the UI to an error
      }
    }
    poll();
    const id = setInterval(poll, 3000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  if (stage === 'rejected') {
    return (
      <Screen
        footer={
          <Button
            label={t.common.retry}
            onPress={() => navigation.navigate('VerificationCamera')}
          />
        }
      >
        <Heading style={styles.title}>{t.onboarding.review.rejectedTitle}</Heading>
        <Body>{t.onboarding.review.rejectedBody}</Body>
      </Screen>
    );
  }

  const steps: { key: Stage; label: string }[] = [
    { key: 'submitted', label: t.onboarding.review.step1 },
    { key: 'reviewing', label: t.onboarding.review.step2 },
    { key: 'granted', label: t.onboarding.review.step3 },
  ];
  const stageOrder: Stage[] = ['submitted', 'reviewing', 'granted'];
  const currentIndex = stageOrder.indexOf(stage);

  return (
    <Screen
      footer={
        stage === 'granted' ? (
          <Button label={t.onboarding.review.continue} onPress={() => navigation.getParent()?.navigate('Home')} />
        ) : undefined
      }
    >
      <Heading style={styles.title}>{t.onboarding.review.title}</Heading>
      <Body>{t.onboarding.review.body}</Body>

      <View style={styles.steps}>
        {steps.map((s, i) => (
          <View key={s.key} style={styles.stepRow}>
            {i === currentIndex && stage !== 'granted' ? (
              <ActivityIndicator size="small" color={colors.pomegranate} style={styles.stepDot} />
            ) : (
              <View style={[styles.stepDot, i <= currentIndex && styles.stepDotDone]} />
            )}
            <Caption style={i <= currentIndex ? styles.stepLabelDone : undefined}>{s.label}</Caption>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
  steps: { marginTop: spacing.xl, gap: spacing.md },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepDot: { width: 16, height: 16, borderRadius: radii.pill, backgroundColor: colors.surface },
  stepDotDone: { backgroundColor: colors.success },
  stepLabelDone: { color: colors.textPrimary },
});
