import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { PARTNER_VALUES, PARTNER_VALUES_REQUIRED_COUNT } from '@app/shared-types';
import { Screen } from '../../components/Screen';
import { Heading, Body, Caption } from '../../components/Text';
import { Chip, ChipGroup } from '../../components/Chip';
import { Button } from '../../components/Button';
import { useLocale } from '../../i18n/LocaleContext';
import { onboardingApi } from '../../api/onboarding';
import { progressFor } from '../../navigation/onboardingRoutes';
import { interpolate, localizeNumber } from '@app/i18n';
import { spacing } from '../../theme/tokens';

export function PartnerValuesScreen() {
  const { t, locale } = useLocale();
  const navigation = useNavigation<any>();
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  function toggle(value: string) {
    setSelected((prev) => {
      if (prev.includes(value)) return prev.filter((v) => v !== value);
      if (prev.length >= PARTNER_VALUES_REQUIRED_COUNT) return prev;
      return [...prev, value];
    });
  }

  async function handleContinue() {
    setLoading(true);
    try {
      await onboardingApi.savePartnerValues(selected);
      navigation.navigate('NextDetails');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen
      progress={progressFor('partner-values')}
      onBack={() => navigation.goBack()}
      footer={
        <Button
          label={t.common.continue}
          onPress={handleContinue}
          disabled={selected.length !== PARTNER_VALUES_REQUIRED_COUNT}
          loading={loading}
        />
      }
    >
      <Heading style={styles.title}>{t.onboarding.partnerValues.title}</Heading>
      <Body>{t.onboarding.partnerValues.subtitle}</Body>
      <Caption>
        {interpolate(t.onboarding.partnerValues.counter, {
          count: localizeNumber(selected.length, locale),
          total: localizeNumber(PARTNER_VALUES_REQUIRED_COUNT, locale),
        })}
      </Caption>

      <ChipGroup>
        {PARTNER_VALUES.map((v) => (
          <Chip
            key={v.value}
            label={t.onboarding.partnerValues[v.value as keyof typeof t.onboarding.partnerValues]}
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
