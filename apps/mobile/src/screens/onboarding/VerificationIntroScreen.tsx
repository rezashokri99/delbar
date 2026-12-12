import React from 'react';
import { StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Screen } from '../../components/Screen';
import { Heading, Body } from '../../components/Text';
import { Button } from '../../components/Button';
import { useLocale } from '../../i18n/LocaleContext';
import { progressFor } from '../../navigation/onboardingRoutes';
import { spacing } from '../../theme/tokens';

export function VerificationIntroScreen() {
  const { t } = useLocale();
  const navigation = useNavigation<any>();

  return (
    <Screen
      progress={progressFor('verification')}
      onBack={() => navigation.goBack()}
      footer={<Button label={t.onboarding.verificationIntro.cta} onPress={() => navigation.navigate('VerificationCamera')} />}
    >
      <Heading style={styles.title}>{t.onboarding.verificationIntro.title}</Heading>
      <Body>{t.onboarding.verificationIntro.body}</Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
});
