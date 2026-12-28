import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocale } from '../i18n/LocaleContext';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/Button';
import { Body, Title } from '../components/Text';
import { colors, spacing } from '../theme/tokens';

/** Placeholder for the "edit my own profile" screen — rebuilding the
 * onboarding photo/prompt/anthem editors for post-signup editing is a
 * separate piece of work; for now this tab just offers logout so the
 * account flow stays reachable. */
export function MyProfileScreen() {
  const { t } = useLocale();
  const clearSession = useAuthStore((s) => s.clearSession);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.center}>
        <Title style={styles.text}>{t.nav.profile}</Title>
        <Body style={styles.text}>{t.common.comingSoon}</Body>
        <Button label={t.common.logout} variant="secondary" onPress={() => clearSession()} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.lg },
  text: { textAlign: 'center' },
});
