import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { DEGREE_LEVELS, type DegreeLevel } from '@app/shared-types';
import { Screen } from '../../components/Screen';
import { Heading, Body, Title } from '../../components/Text';
import { TextField } from '../../components/TextField';
import { Chip, ChipGroup } from '../../components/Chip';
import { VisibilityToggle } from '../../components/VisibilityToggle';
import { Button } from '../../components/Button';
import { useLocale } from '../../i18n/LocaleContext';
import { onboardingApi } from '../../api/onboarding';
import { progressFor } from '../../navigation/onboardingRoutes';
import { spacing } from '../../theme/tokens';

export function EducationScreen() {
  const { t } = useLocale();
  const navigation = useNavigation<any>();
  const [universityName, setUniversityName] = useState('');
  const [universityVisible, setUniversityVisible] = useState(true);
  const [degreeLevel, setDegreeLevel] = useState<DegreeLevel | null>(null);
  const [degreeLevelVisible, setDegreeLevelVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleContinue() {
    setLoading(true);
    try {
      await onboardingApi.saveEducation({
        universityName: universityName.trim() || undefined,
        universityVisible,
        degreeLevel: degreeLevel ?? undefined,
        degreeLevelVisible,
      });
      navigation.navigate('Job');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen
      progress={progressFor('education')}
      onBack={() => navigation.goBack()}
      footer={<Button label={t.common.continue} onPress={handleContinue} loading={loading} />}
    >
      <Heading style={styles.title}>{t.onboarding.education.title}</Heading>
      <Body>{t.onboarding.education.subtitle}</Body>

      <View style={styles.section}>
        <Title style={styles.label}>{t.onboarding.education.universityLabel}</Title>
        <TextField
          placeholder={t.onboarding.education.universityPlaceholder}
          value={universityName}
          onChangeText={setUniversityName}
        />
        <VisibilityToggle
          visible={universityVisible}
          onToggle={() => setUniversityVisible((v) => !v)}
          visibleLabel={t.onboarding.education.visibleOnProfile}
          hiddenLabel={t.onboarding.education.hiddenFromProfile}
        />
      </View>

      <View style={styles.section}>
        <Title style={styles.label}>{t.onboarding.education.degreeLabel}</Title>
        <ChipGroup>
          {DEGREE_LEVELS.map((d) => (
            <Chip
              key={d.value}
              label={t.onboarding.education[d.value]}
              selected={degreeLevel === d.value}
              onPress={() => setDegreeLevel(d.value)}
            />
          ))}
        </ChipGroup>
        <VisibilityToggle
          visible={degreeLevelVisible}
          onToggle={() => setDegreeLevelVisible((v) => !v)}
          visibleLabel={t.onboarding.education.visibleOnProfile}
          hiddenLabel={t.onboarding.education.hiddenFromProfile}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
  section: { marginTop: spacing.lg, gap: spacing.sm },
  label: { marginBottom: 0 },
});
