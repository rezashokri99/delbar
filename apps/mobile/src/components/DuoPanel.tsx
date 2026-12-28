import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useLocale } from '../i18n/LocaleContext';
import { duoApi, type DuoSummary } from '../api/discovery';
import { Button } from './Button';
import { TextField } from './TextField';
import { Body, Caption, Title } from './Text';
import { spacing } from '../theme/tokens';

interface DuoPanelProps {
  duo: DuoSummary | null;
  onChanged: () => void;
}

/** Shown in place of the Double Date deck until the user has formed an
 * active duo (invited a friend and they've joined, or joined someone
 * else's invite). */
export function DuoPanel({ duo, onChanged }: DuoPanelProps) {
  const { t } = useLocale();
  const [joinCode, setJoinCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createInvite = async () => {
    setBusy(true);
    setError(null);
    try {
      await duoApi.createInvite();
      onChanged();
    } catch {
      setError(t.common.somethingWentWrong);
    } finally {
      setBusy(false);
    }
  };

  const join = async () => {
    if (!joinCode.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await duoApi.join(joinCode.trim().toUpperCase());
      onChanged();
    } catch {
      setError(t.common.somethingWentWrong);
    } finally {
      setBusy(false);
    }
  };

  const leave = async () => {
    setBusy(true);
    try {
      await duoApi.leave();
      onChanged();
    } finally {
      setBusy(false);
    }
  };

  if (duo?.status === 'pending') {
    return (
      <View style={styles.center}>
        <Title style={styles.centerText}>{t.discovery.duo.waitingForFriend}</Title>
        <Body style={styles.centerText}>{t.discovery.duo.shareCode}</Body>
        <Title style={styles.code}>{duo.inviteCode}</Title>
        <Button label={t.discovery.duo.leave} variant="secondary" onPress={leave} loading={busy} />
      </View>
    );
  }

  return (
    <View style={styles.center}>
      <Title style={styles.centerText}>{t.discovery.duo.needDuoTitle}</Title>
      <Body style={styles.centerText}>{t.discovery.duo.needDuoBody}</Body>
      <Button label={t.discovery.duo.createInvite} onPress={createInvite} loading={busy} />
      <Caption>— {t.common.notNow} —</Caption>
      <TextField
        value={joinCode}
        onChangeText={setJoinCode}
        placeholder={t.discovery.duo.inviteCodePlaceholder}
        autoCapitalize="characters"
      />
      <Button label={t.discovery.duo.join} variant="secondary" onPress={join} loading={busy} disabled={!joinCode.trim()} />
      {busy && <ActivityIndicator />}
      {error && <Caption style={styles.error}>{error}</Caption>}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.lg },
  centerText: { textAlign: 'center' },
  code: { letterSpacing: 6 },
  error: { color: 'red' },
});
