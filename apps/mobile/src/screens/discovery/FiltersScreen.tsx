import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { INTERESTS, type DiscoveryFilters } from '@app/shared-types';
import { useLocale } from '../../i18n/LocaleContext';
import { localizeNumber } from '@app/i18n';
import { discoveryApi } from '../../api/discovery';
import { Screen } from '../../components/Screen';
import { Button } from '../../components/Button';
import { Caption, Title } from '../../components/Text';
import { Chip, ChipGroup } from '../../components/Chip';
import { VisibilityToggle } from '../../components/VisibilityToggle';
import { colors, spacing } from '../../theme/tokens';
import type { SwipeStackParamList } from '../../navigation/SwipeStack';

type Nav = NativeStackNavigationProp<SwipeStackParamList, 'Filters'>;

export function FiltersScreen() {
  const { t, locale } = useLocale();
  const navigation = useNavigation<Nav>();
  const [filters, setFilters] = useState<DiscoveryFilters | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    discoveryApi.getFilters().then(({ data }) => setFilters(data));
  }, []);

  if (!filters) {
    return (
      <Screen onBack={() => navigation.goBack()}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.pomegranate} />
        </View>
      </Screen>
    );
  }

  const toggleInterest = (value: string) => {
    setFilters((prev) =>
      prev
        ? {
            ...prev,
            interestFilters: prev.interestFilters.includes(value)
              ? prev.interestFilters.filter((v) => v !== value)
              : [...prev.interestFilters, value],
          }
        : prev,
    );
  };

  const save = async () => {
    if (!filters) return;
    setSaving(true);
    try {
      await discoveryApi.updateFilters(filters);
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      onBack={() => navigation.goBack()}
      footer={<Button label={t.discovery.filters.save} onPress={save} loading={saving} />}
    >
      <Title>{t.discovery.filters.title}</Title>

      <View style={styles.section}>
        <Caption>{t.discovery.filters.distance}</Caption>
        <Title style={styles.value}>
          {t.discovery.filters.distanceUnit.replace('{{km}}', localizeNumber(filters.distanceKm, locale))}
        </Title>
        <Slider
          minimumValue={1}
          maximumValue={150}
          step={1}
          value={filters.distanceKm}
          onValueChange={(v) => setFilters((prev) => (prev ? { ...prev, distanceKm: Math.round(v) } : prev))}
          minimumTrackTintColor={colors.pomegranate}
          maximumTrackTintColor={colors.surfaceHigh}
          thumbTintColor={colors.pomegranate}
        />
      </View>

      <View style={styles.section}>
        <Caption>{t.discovery.filters.ageRange}</Caption>
        <Title style={styles.value}>
          {t.discovery.filters.ageRangeValue
            .replace('{{min}}', localizeNumber(filters.ageMin, locale))
            .replace('{{max}}', localizeNumber(filters.ageMax, locale))}
        </Title>
        <Slider
          minimumValue={18}
          maximumValue={filters.ageMax}
          step={1}
          value={filters.ageMin}
          onValueChange={(v) => setFilters((prev) => (prev ? { ...prev, ageMin: Math.round(v) } : prev))}
          minimumTrackTintColor={colors.pomegranate}
          maximumTrackTintColor={colors.surfaceHigh}
          thumbTintColor={colors.pomegranate}
        />
        <Slider
          minimumValue={filters.ageMin}
          maximumValue={99}
          step={1}
          value={filters.ageMax}
          onValueChange={(v) => setFilters((prev) => (prev ? { ...prev, ageMax: Math.round(v) } : prev))}
          minimumTrackTintColor={colors.saffron}
          maximumTrackTintColor={colors.surfaceHigh}
          thumbTintColor={colors.saffron}
        />
        <VisibilityToggle
          visible={filters.expandIfFew}
          onToggle={() => setFilters((prev) => (prev ? { ...prev, expandIfFew: !prev.expandIfFew } : prev))}
          visibleLabel={t.discovery.filters.expandIfFew}
        />
      </View>

      <View style={styles.section}>
        <Caption>{t.discovery.filters.interestsTitle}</Caption>
        <Caption>{t.discovery.filters.interestsHint}</Caption>
        <ChipGroup>
          {INTERESTS.map((interest) => (
            <Chip
              key={interest.value}
              label={locale === 'fa' ? interest.labelFa : interest.labelEn}
              selected={filters.interestFilters.includes(interest.value)}
              onPress={() => toggleInterest(interest.value)}
            />
          ))}
        </ChipGroup>
      </View>

      <View style={styles.section}>
        <VisibilityToggle
          visible={filters.verifiedOnly}
          onToggle={() => setFilters((prev) => (prev ? { ...prev, verifiedOnly: !prev.verifiedOnly } : prev))}
          visibleLabel={t.discovery.filters.verifiedOnly}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  section: { gap: spacing.sm, marginBottom: spacing.lg },
  value: { marginBottom: spacing.xs },
});
