import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Screen } from '../../components/Screen';
import { Heading, Body, Caption } from '../../components/Text';
import { Button } from '../../components/Button';
import { useLocale } from '../../i18n/LocaleContext';
import { onboardingApi } from '../../api/onboarding';
import { progressFor } from '../../navigation/onboardingRoutes';
import { colors, radii, spacing } from '../../theme/tokens';

export function NotificationsScreen() {
  const { t } = useLocale();
  const navigation = useNavigation<any>();
  const [loading, setLoading] = useState(false);

  async function respond(pushOptIn: boolean) {
    setLoading(true);
    try {
      await onboardingApi.acknowledgeNotifications(pushOptIn);
      navigation.navigate('Location');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen
      progress={progressFor('notifications')}
      onBack={() => navigation.goBack()}
      footer={
        <View style={{ gap: spacing.sm }}>
          <Button label={t.onboarding.notifications.enable} onPress={() => respond(true)} loading={loading} />
          <Button label={t.common.notNow} variant="secondary" onPress={() => respond(false)} />
        </View>
      }
    >
      <Heading style={styles.emoji}>🔔</Heading>
      <Heading>{t.onboarding.notifications.title}</Heading>
      <Body>{t.onboarding.notifications.subtitle}</Body>

      <View style={styles.pwaBox}>
        <Body style={styles.pwaTitle}>{t.onboarding.notifications.pwaTitle}</Body>
        <Caption>{t.onboarding.notifications.pwaBody}</Caption>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  emoji: { fontSize: 40 },
  pwaBox: { backgroundColor: colors.surface, borderRadius: radii.md, padding: spacing.md, marginTop: spacing.lg, gap: 4 },
  pwaTitle: { color: colors.textPrimary },
});
