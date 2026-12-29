import React from 'react';
import { StyleSheet, View, ScrollView, Pressable } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing } from '../theme/tokens';
import { ProgressBar } from './ProgressBar';
import { useLocale } from '../i18n/LocaleContext';

interface ScreenProps {
  children: React.ReactNode;
  /** 0-1, omit to hide the progress bar entirely. */
  progress?: number;
  onBack?: () => void;
  scroll?: boolean;
  footer?: React.ReactNode;
}

/** Shared full-screen wizard layout: optional progress bar + back chevron
 * up top, scrollable content in the middle, a footer (usually the primary
 * CTA) pinned to the bottom so its position never shifts between steps. */
export function Screen({ children, progress, onBack, scroll = true, footer }: ScreenProps) {
  const navigation = useNavigation();
  const { isRtl, row } = useLocale();
  const insets = useSafeAreaInsets();
  const Content = scroll ? ScrollView : View;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={[styles.header, { flexDirection: row }]}>
        {onBack !== undefined ? (
          <Pressable
            onPress={onBack ?? (() => navigation.goBack())}
            hitSlop={12}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="back"
          >
            <View style={[styles.chevron, isRtl ? styles.chevronRight : styles.chevronLeft]} />
          </Pressable>
        ) : (
          <View style={styles.backButton} />
        )}
        {progress !== undefined && (
          <View style={styles.progressWrap}>
            <ProgressBar progress={progress} />
          </View>
        )}
      </View>
      <Content
        style={styles.content}
        contentContainerStyle={scroll ? styles.scrollContent : undefined}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </Content>
      {footer && (
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
          {footer}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    height: 48,
  },
  backButton: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  chevron: {
    width: 10,
    height: 10,
    borderColor: colors.textPrimary,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
  },
  chevronLeft: { transform: [{ rotate: '45deg' }] },
  chevronRight: { transform: [{ rotate: '225deg' }] },
  progressWrap: { flex: 1, marginHorizontal: spacing.md },
  content: { flex: 1, paddingHorizontal: spacing.lg },
  scrollContent: { paddingBottom: spacing.xl, gap: spacing.md },
  footer: { padding: spacing.lg },
});
