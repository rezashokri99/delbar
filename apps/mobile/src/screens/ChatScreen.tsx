import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocale } from '../i18n/LocaleContext';
import { Body, Title } from '../components/Text';
import { colors, spacing } from '../theme/tokens';

/** Placeholder: chat/messaging is a later phase. Matches are created by
 * the discovery module already, but there's no thread/message backend
 * yet to show here — kept honest rather than faked. */
export function ChatScreen() {
  const { t } = useLocale();
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.center}>
        <Title style={styles.text}>{t.nav.chat}</Title>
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
