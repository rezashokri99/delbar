import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Heading } from './Text';
import { Button } from './Button';
import { colors, spacing } from '../theme/tokens';
import { useLocale } from '../i18n/LocaleContext';

/**
 * Full-bleed pacing screen shown between data-collection steps. Rather
 * than stock photography (none is available to bundle here, and licensing
 * real photos for a dating app needs a decision we shouldn't make
 * silently), each interstitial is a soft tint of the pomegranate accent
 * against the app's own light background — a gentle color moment, not a
 * dark detour, so it stays consistent with the rest of the (now light)
 * app. Swap in real photography here once the product has a shoot to
 * draw from.
 */
export function Interstitial({ title, onContinue }: { title: string; onContinue: () => void }) {
  const { t } = useLocale();
  return (
    <LinearGradient colors={['#F7DADD', colors.background]} style={styles.fill}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.spacer} />
        <Heading style={styles.title}>{title}</Heading>
        <View style={styles.ctaWrap}>
          <Button label={t.common.continue} onPress={onContinue} />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  safe: { flex: 1, justifyContent: 'flex-end', padding: spacing.lg },
  spacer: { flex: 1 },
  title: { marginBottom: spacing.lg, textAlign: 'center' },
  ctaWrap: { paddingBottom: spacing.md },
});
