import React, { useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Screen } from '../../components/Screen';
import { Heading, Body, Caption, Title } from '../../components/Text';
import { TextField } from '../../components/TextField';
import { Button } from '../../components/Button';
import { useLocale } from '../../i18n/LocaleContext';
import { onboardingApi } from '../../api/onboarding';
import { progressFor } from '../../navigation/onboardingRoutes';
import { colors, radii, spacing } from '../../theme/tokens';

export function NameScreen() {
  const { t } = useLocale();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [showWhy, setShowWhy] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleContinue() {
    setLoading(true);
    try {
      await onboardingApi.saveName(firstName.trim(), lastName.trim() || undefined);
      navigation.navigate('Birthday');
    } finally {
      setLoading(false);
    }
  }

  const valid = /^[A-Za-z\s'-]{1,30}$/.test(firstName.trim());

  return (
    <Screen
      progress={progressFor('name')}
      onBack={() => navigation.goBack()}
      footer={<Button label={t.common.continue} onPress={handleContinue} disabled={!valid} loading={loading} />}
    >
      <Heading style={styles.title}>{t.onboarding.name.title}</Heading>
      <Body>{t.onboarding.name.subtitle}</Body>

      <TextField
        label={t.onboarding.name.firstNameLabel}
        placeholder={t.onboarding.name.firstNamePlaceholder}
        value={firstName}
        onChangeText={setFirstName}
        autoCapitalize="words"
      />
      <TextField
        label={t.onboarding.name.lastNameLabel}
        placeholder={t.onboarding.name.lastNamePlaceholder}
        value={lastName}
        onChangeText={setLastName}
        autoCapitalize="words"
      />

      <Caption onPress={() => setShowWhy(true)} style={styles.link}>
        {t.onboarding.name.whyLink}
      </Caption>

      <Modal visible={showWhy} transparent animationType="slide" onRequestClose={() => setShowWhy(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
            <Title>{t.onboarding.name.whyTitle}</Title>
            <Body>{t.onboarding.name.whyBody}</Body>
            <Button label={t.common.done} onPress={() => setShowWhy(false)} />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
  link: { color: colors.saffron, marginTop: spacing.sm },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
});
