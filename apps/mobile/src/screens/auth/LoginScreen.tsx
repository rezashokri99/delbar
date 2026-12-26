import React, { useState } from 'react';
import { StyleSheet, View, Pressable, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Screen } from '../../components/Screen';
import { Heading, Body, Caption } from '../../components/Text';
import { TextField } from '../../components/TextField';
import { Button } from '../../components/Button';
import { useLocale } from '../../i18n/LocaleContext';
import { authApi } from '../../api/auth';
import { colors, spacing } from '../../theme/tokens';
import type { AuthStackParamList } from '../../navigation/AuthStack';
import { toE164 } from '../../utils/phone';

export function LoginScreen() {
  const { t, locale, setLocale } = useLocale();
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const e164 = toE164(phone);

  async function handleSendCode() {
    setLoading(true);
    setError(null);
    try {
      const { data } = await authApi.sendOtp(e164);
      navigation.navigate('Otp', { phone: e164, devCode: data.devCode });
    } catch {
      setError(t.common.somethingWentWrong);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen
      footer={
        <Button label={t.auth.sendCode} onPress={handleSendCode} loading={loading} disabled={phone.length < 6} />
      }
    >
      <Pressable onPress={() => setLocale(locale === 'fa' ? 'en' : 'fa')} style={styles.langToggle}>
        <Text style={{ color: colors.textSecondary }}>{t.languageToggle}</Text>
      </Pressable>

      <Heading style={styles.title}>{t.auth.title}</Heading>
      <Body>{t.auth.subtitle}</Body>

      <View style={styles.row}>
        <View style={styles.countryBox}>
          <Caption>{t.auth.countryLabel}</Caption>
          <Text style={styles.flag}>🇮🇷 IR</Text>
        </View>
        <View style={{ flex: 1 }}>
          <TextField
            placeholder={t.auth.phonePlaceholder}
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
        </View>
      </View>

      {error && <Caption style={{ color: colors.danger }}>{error}</Caption>}

      <Caption style={styles.orDivider}>{t.auth.orContinueWith}</Caption>
      <Button label={t.auth.continueWithTelegram} variant="telegram" onPress={() => undefined} />

      <Caption style={styles.privacy}>{t.auth.privacyNote}</Caption>
    </Screen>
  );
}

const styles = StyleSheet.create({
  langToggle: { alignSelf: 'flex-end', marginBottom: spacing.sm },
  title: { marginTop: spacing.lg },
  row: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  countryBox: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    gap: 4,
  },
  flag: { color: colors.textPrimary, fontSize: 16 },
  orDivider: { textAlign: 'center', marginTop: spacing.lg, marginBottom: spacing.sm },
  privacy: { textAlign: 'center', marginTop: spacing.lg },
});
