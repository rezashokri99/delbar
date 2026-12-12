import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Screen } from '../../components/Screen';
import { Heading, Body, Title, Caption } from '../../components/Text';
import { TextField } from '../../components/TextField';
import { VisibilityToggle } from '../../components/VisibilityToggle';
import { Button } from '../../components/Button';
import { useLocale } from '../../i18n/LocaleContext';
import { onboardingApi } from '../../api/onboarding';
import { progressFor } from '../../navigation/onboardingRoutes';
import { spacing } from '../../theme/tokens';

export function JobScreen() {
  const { t } = useLocale();
  const navigation = useNavigation<any>();
  const [workplace, setWorkplace] = useState('');
  const [workplaceVisible, setWorkplaceVisible] = useState(true);
  const [jobTitle, setJobTitle] = useState('');
  const [jobTitleVisible, setJobTitleVisible] = useState(true);
  const [loading, setLoading] = useState(false);

  async function handleContinue() {
    setLoading(true);
    try {
      await onboardingApi.saveJob({
        workplace: workplace.trim() || undefined,
        workplaceVisible,
        jobTitle: jobTitle.trim() || undefined,
        jobTitleVisible,
      });
      navigation.navigate('Interests');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen
      progress={progressFor('job')}
      onBack={() => navigation.goBack()}
      footer={<Button label={t.common.continue} onPress={handleContinue} loading={loading} />}
    >
      <Heading style={styles.title}>{t.onboarding.job.title}</Heading>
      <Body>{t.onboarding.job.subtitle}</Body>

      <View style={styles.section}>
        <Title style={styles.label}>{t.onboarding.job.workplaceLabel}</Title>
        <TextField placeholder={t.onboarding.job.placeholder} value={workplace} onChangeText={setWorkplace} />
        <VisibilityToggle visible={workplaceVisible} onToggle={() => setWorkplaceVisible((v) => !v)} visibleLabel={t.onboarding.job.visibleOnProfile} />
      </View>

      <View style={styles.section}>
        <Title style={styles.label}>{t.onboarding.job.jobTitleLabel}</Title>
        <Caption>{t.onboarding.job.jobTitleHint}</Caption>
        <TextField placeholder={t.onboarding.job.placeholder} value={jobTitle} onChangeText={setJobTitle} />
        <VisibilityToggle visible={jobTitleVisible} onToggle={() => setJobTitleVisible((v) => !v)} visibleLabel={t.onboarding.job.visibleOnProfile} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
  section: { marginTop: spacing.lg, gap: spacing.sm },
  label: { marginBottom: 0 },
});
