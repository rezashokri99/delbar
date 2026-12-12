import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { INTERESTS, INTERESTS_REQUIRED_COUNT } from '@app/shared-types';
import { interpolate, localizeNumber } from '@app/i18n';
import { Screen } from '../../components/Screen';
import { Heading, Body, Caption } from '../../components/Text';
import { Chip, ChipGroup } from '../../components/Chip';
import { Button } from '../../components/Button';
import { useLocale } from '../../i18n/LocaleContext';
import { onboardingApi } from '../../api/onboarding';
import { progressFor } from '../../navigation/onboardingRoutes';
import { spacing } from '../../theme/tokens';

export function InterestsScreen() {
  const { t, locale } = useLocale();
  const navigation = useNavigation<any>();
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  function toggle(value: string) {
    setSelected((prev) => {
      if (prev.includes(value)) return prev.filter((v) => v !== value);
      if (prev.length >= INTERESTS_REQUIRED_COUNT) return prev;
      return [...prev, value];
    });
  }

  async function handleContinue() {
    setLoading(true);
    try {
      await onboardingApi.saveInterests(selected);
      navigation.navigate('PhotosIntro');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen
      progress={progressFor('interests')}
      onBack={() => navigation.goBack()}
      footer={
        <Button
          label={t.common.continue}
          onPress={handleContinue}
          disabled={selected.length !== INTERESTS_REQUIRED_COUNT}
          loading={loading}
        />
      }
    >
      <Heading style={styles.title}>{t.onboarding.interests.title}</Heading>
      <Body>{t.onboarding.interests.subtitle}</Body>
      <Caption>
        {interpolate(t.onboarding.interests.counter, {
          count: localizeNumber(selected.length, locale),
          total: localizeNumber(INTERESTS_REQUIRED_COUNT, locale),
        })}
      </Caption>

      <ChipGroup>
        {INTERESTS.map((v) => (
          <Chip
            key={v.value}
            label={t.onboarding.interests[v.value as keyof typeof t.onboarding.interests]}
            selected={selected.includes(v.value)}
            onPress={() => toggle(v.value)}
          />
        ))}
      </ChipGroup>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
});
