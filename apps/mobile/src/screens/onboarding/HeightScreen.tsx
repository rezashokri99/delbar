import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Screen } from '../../components/Screen';
import { Heading, Caption } from '../../components/Text';
import { Button } from '../../components/Button';
import { useLocale } from '../../i18n/LocaleContext';
import { onboardingApi } from '../../api/onboarding';
import { progressFor } from '../../navigation/onboardingRoutes';
import { colors, radii, spacing } from '../../theme/tokens';

const MIN_CM = 140;
const MAX_CM = 210;

export function HeightScreen() {
  const { t, fonts } = useLocale();
  const navigation = useNavigation<any>();
  const [heightCm, setHeightCm] = useState(170);
  const [loading, setLoading] = useState(false);

  async function handleContinue() {
    setLoading(true);
    try {
      await onboardingApi.saveHeight(heightCm);
      navigation.navigate('Goals');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen
      progress={progressFor('height')}
      onBack={() => navigation.goBack()}
      footer={<Button label={t.common.continue} onPress={handleContinue} loading={loading} />}
      scroll={false}
    >
      <Heading style={styles.title}>{t.onboarding.height.title}</Heading>

      <View style={styles.stepperWrap}>
        <Pressable
          onPress={() => setHeightCm((h) => Math.max(MIN_CM, h - 1))}
          style={styles.stepButton}
          accessibilityLabel="decrease"
        >
          <Text style={styles.stepLabel}>−</Text>
        </Pressable>
        <View style={styles.valueBox}>
          <Text style={[styles.value, { fontFamily: fonts.display }]}>{heightCm}</Text>
          <Caption>{t.onboarding.height.unitCm}</Caption>
        </View>
        <Pressable
          onPress={() => setHeightCm((h) => Math.min(MAX_CM, h + 1))}
          style={styles.stepButton}
          accessibilityLabel="increase"
        >
          <Text style={styles.stepLabel}>+</Text>
        </Pressable>
      </View>

      <Caption style={styles.footerNote}>{t.onboarding.height.footerNote}</Caption>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg, marginBottom: spacing.xl },
  stepperWrap: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  stepButton: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepLabel: { color: colors.textPrimary, fontSize: 24 },
  valueBox: { alignItems: 'center', minWidth: 120 },
  value: { color: colors.textPrimary, fontSize: 64 },
  footerNote: { textAlign: 'center', marginTop: spacing.xl },
});
