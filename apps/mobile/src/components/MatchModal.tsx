import React from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { useLocale } from '../i18n/LocaleContext';
import { Button } from './Button';
import { Heading, Body } from './Text';
import { colors, spacing } from '../theme/tokens';

interface MatchModalProps {
  visible: boolean;
  matchedName: string | null;
  onKeepSwiping: () => void;
  onSendMessage: () => void;
}

export function MatchModal({ visible, matchedName, onKeepSwiping, onSendMessage }: MatchModalProps) {
  const { t } = useLocale();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onKeepSwiping}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Heading style={styles.title}>{t.discovery.matchTitle}</Heading>
          <Body style={styles.body}>
            {t.discovery.matchBody.replace('{{name}}', matchedName ?? '')}
          </Body>
          <View style={styles.actions}>
            <Button label={t.discovery.sendMessage} onPress={onSendMessage} />
            <Button label={t.discovery.keepSwiping} variant="secondary" onPress={onKeepSwiping} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(36,26,29,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    backgroundColor: colors.background,
    borderRadius: 24,
    padding: spacing.xl,
    width: '100%',
    gap: spacing.md,
    alignItems: 'center',
  },
  title: { textAlign: 'center' },
  body: { textAlign: 'center' },
  actions: { width: '100%', gap: spacing.sm, marginTop: spacing.sm },
});
