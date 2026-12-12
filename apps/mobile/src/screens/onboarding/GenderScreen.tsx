import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { Gender } from '@app/shared-types';
import { Screen } from '../../components/Screen';
import { Heading, Body, Title } from '../../components/Text';
import { SelectableRow } from '../../components/SelectableRow';
import { Button } from '../../components/Button';
import { useLocale } from '../../i18n/LocaleContext';
import { onboardingApi } from '../../api/onboarding';
import { progressFor } from '../../navigation/onboardingRoutes';
import { spacing } from '../../theme/tokens';

export function GenderScreen() {
  const { t } = useLocale();
  const navigation = useNavigation<any>();
  const [gender, setGender] = useState<Gender | null>(null);
  const [seeking, setSeeking] = useState<Gender[]>([]);
  const [loading, setLoading] = useState(false);

  function toggleSeeking(value: Gender[]) {
    setSeeking(value);
  }

  async function handleContinue() {
    if (!gender || seeking.length === 0) return;
    setLoading(true);
    try {
      await onboardingApi.saveGender(gender, seeking);
      navigation.navigate('Height');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen
      progress={progressFor('gender')}
      onBack={() => navigation.goBack()}
      footer={<Button label={t.common.continue} onPress={handleContinue} disabled={!gender || seeking.length === 0} loading={loading} />}
    >
      <Heading style={styles.title}>{t.onboarding.gender.title}</Heading>
      <Body>{t.onboarding.gender.subtitle}</Body>

      <SelectableRow label={t.onboarding.gender.male} selected={gender === 'male'} onPress={() => setGender('male')} />
      <SelectableRow label={t.onboarding.gender.female} selected={gender === 'female'} onPress={() => setGender('female')} />

      <Title style={styles.sectionTitle}>{t.onboarding.gender.seekingTitle}</Title>
      <View style={{ gap: spacing.sm }}>
        <SelectableRow
          label={t.onboarding.gender.seekingMale}
          selected={seeking.length === 1 && seeking[0] === 'male'}
          onPress={() => toggleSeeking(['male'])}
        />
        <SelectableRow
          label={t.onboarding.gender.seekingFemale}
          selected={seeking.length === 1 && seeking[0] === 'female'}
          onPress={() => toggleSeeking(['female'])}
        />
        <SelectableRow
          label={t.onboarding.gender.seekingBoth}
          selected={seeking.length === 2}
          onPress={() => toggleSeeking(['male', 'female'])}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
  sectionTitle: { marginTop: spacing.lg },
});
