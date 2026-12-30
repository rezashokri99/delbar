import React, { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { interpolate } from '@app/i18n';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocale } from '../i18n/LocaleContext';
import { useAuthStore } from '../store/authStore';
import { onboardingApi } from '../api/onboarding';
import { Button } from '../components/Button';
import { ProgressBar } from '../components/ProgressBar';
import { Body, Caption, Title } from '../components/Text';
import { colors, spacing } from '../theme/tokens';

export function MyProfileScreen() {
  const { t } = useLocale();
  const navigation = useNavigation<any>();
  const clearSession = useAuthStore((s) => s.clearSession);
  const [completionPercent, setCompletionPercent] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      onboardingApi
        .getProfile()
        .then(({ data }) => setCompletionPercent(data.completionPercent))
        .catch(() => undefined);
    }, []),
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.content}>
        <Title style={styles.heading}>{t.nav.profile}</Title>

        {completionPercent === null ? (
          <ActivityIndicator color={colors.pomegranate} />
        ) : (
          <View style={styles.completionCard}>
            <Title style={styles.centerText}>{t.profileEditor.completionTitle}</Title>
            <Body style={styles.centerText}>{t.profileEditor.completionBody}</Body>
            <ProgressBar progress={completionPercent / 100} />
            <Caption style={styles.centerText}>
              {interpolate('{{percent}}%', { percent: String(completionPercent) })}
            </Caption>
            <Button
              label={t.profileEditor.editButton}
              onPress={() => navigation.navigate('EditProfile')}
            />
          </View>
        )}

        <Button label={t.common.logout} variant="secondary" onPress={() => clearSession()} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, padding: spacing.lg, gap: spacing.lg },
  heading: { textAlign: 'center' },
  centerText: { textAlign: 'center' },
  completionCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
    gap: spacing.sm,
  },
});
