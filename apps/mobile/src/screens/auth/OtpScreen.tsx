import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Screen } from '../../components/Screen';
import { Heading, Body, Caption } from '../../components/Text';
import { Button } from '../../components/Button';
import { useLocale } from '../../i18n/LocaleContext';
import { authApi } from '../../api/auth';
import { useAuthStore } from '../../store/authStore';
import { colors, radii, spacing } from '../../theme/tokens';
import type { AuthStackParamList } from '../../navigation/AuthStack';

const CODE_LENGTH = 6;
const RESEND_SECONDS = 120;

export function OtpScreen() {
  const { t } = useLocale();
  const navigation = useNavigation();
  const route = useRoute<RouteProp<AuthStackParamList, 'Otp'>>();
  const { phone } = route.params;
  const setSession = useAuthStore((s) => s.setSession);

  const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [devCode, setDevCode] = useState<string | undefined>(route.params.devCode);
  const inputs = useRef<(React.ComponentRef<typeof TextInput> | null)[]>([]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [secondsLeft]);

  // Temporary, until a real SMS vendor is configured on the backend: the
  // send response carries the code directly (see AuthStackParamList),
  // so auto-fill and auto-verify instead of making the tester copy it off
  // a server log. Remove this effect once devCode stops showing up.
  useEffect(() => {
    if (devCode && devCode.length === CODE_LENGTH) {
      setDigits(devCode.split(''));
      handleVerify(devCode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [devCode]);

  async function handleVerify(code: string) {
    setLoading(true);
    setError(null);
    try {
      const { data } = await authApi.verifyOtp(phone, code);
      await setSession(data.accessToken, data.userId);
    } catch {
      setError(t.auth.invalidCode);
      setDigits(Array(CODE_LENGTH).fill(''));
      inputs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  }

  function handleChange(index: number, value: string) {
    const char = value.slice(-1);
    const next = [...digits];
    next[index] = char;
    setDigits(next);

    if (char && index < CODE_LENGTH - 1) {
      inputs.current[index + 1]?.focus();
    }
    if (next.every((d) => d.length === 1)) {
      handleVerify(next.join(''));
    }
  }

  async function handleResend() {
    setSecondsLeft(RESEND_SECONDS);
    const { data } = await authApi.sendOtp(phone);
    setDevCode(data.devCode);
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <Screen onBack={() => navigation.goBack()}>
      <Heading style={styles.title}>{t.auth.otpTitle}</Heading>
      <Body>
        {t.auth.otpSubtitle} {phone}
      </Body>

      {devCode && (
        <View style={styles.devBanner}>
          <Caption style={styles.devBannerText}>
            {t.auth.devCodeNotice}: {devCode}
          </Caption>
        </View>
      )}

      <View style={styles.codeRow}>
        {digits.map((d, i) => (
          <TextInput
            key={i}
            ref={(ref) => {
              inputs.current[i] = ref;
            }}
            value={d}
            onChangeText={(v) => handleChange(i, v)}
            keyboardType="number-pad"
            maxLength={1}
            style={styles.codeBox}
          />
        ))}
      </View>

      {error && <Caption style={{ color: colors.danger }}>{error}</Caption>}
      {loading && <Caption>{t.common.loading}</Caption>}

      <View style={styles.footerRow}>
        <Caption onPress={() => navigation.goBack()} style={styles.link}>
          {t.auth.changeNumber}
        </Caption>
        {secondsLeft > 0 ? (
          <Caption>
            {t.auth.resendIn} {mm}:{ss}
          </Caption>
        ) : (
          <Caption onPress={handleResend} style={styles.link}>
            {t.auth.resendNow}
          </Caption>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
  devBanner: {
    backgroundColor: colors.surfaceHigh,
    borderRadius: radii.md,
    padding: spacing.sm,
    marginTop: spacing.sm,
  },
  devBannerText: { textAlign: 'center' },
  codeRow: { flexDirection: 'row', gap: spacing.sm, marginVertical: spacing.lg },
  codeBox: {
    width: 44,
    height: 56,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
    textAlign: 'center',
    fontSize: 20,
  },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.md },
  link: { color: colors.saffron },
});
