import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Heading, Body } from '../components/Text';
import { useLocale } from '../i18n/LocaleContext';
import { colors, spacing } from '../theme/tokens';

/**
 * Placeholder landing screen for a fully onboarded + verified user. The
 * swipe deck, matches, and chat (Phase 2+ in the build plan) live here
 * next — intentionally out of scope for this onboarding-focused build.
 */
export function HomeScreen() {
  const { t } = useLocale();
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.center}>
        <Heading>{t.common.appName}</Heading>
        <Body style={styles.body}>
          {t.onboarding.review.step3} 🎉
        </Body>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.lg },
  body: { textAlign: 'center' },
});
