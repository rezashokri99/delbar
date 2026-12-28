import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocale } from '../i18n/LocaleContext';
import { Body, Title } from '../components/Text';
import { colors, spacing } from '../theme/tokens';

/** Placeholder landing spot for a future "Explore" tab (events, nearby
 * spots, etc.) — not part of this phase's scope; kept as a simple
 * coming-soon screen rather than left out of the tab bar entirely, since
 * the tab layout itself was requested. */
export function ExploreScreen() {
  const { t } = useLocale();
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.center}>
        <Title style={styles.text}>{t.nav.explore}</Title>
        <Body style={styles.text}>{t.common.comingSoon}</Body>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.lg },
  text: { textAlign: 'center' },
});
