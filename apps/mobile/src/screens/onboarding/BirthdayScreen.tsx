import React, { useMemo, useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { ageFromBirthDate, birthdayToGregorianDate, MIN_SIGNUP_AGE } from '@app/shared-types';
import { interpolate, localizeNumber } from '@app/i18n';
import { Screen } from '../../components/Screen';
import { Heading, Body, Caption, Title } from '../../components/Text';
import { TextField } from '../../components/TextField';
import { Button } from '../../components/Button';
import { useLocale } from '../../i18n/LocaleContext';
import { onboardingApi } from '../../api/onboarding';
import { progressFor } from '../../navigation/onboardingRoutes';
import { colors, radii, spacing } from '../../theme/tokens';

export function BirthdayScreen() {
  const { t, locale } = useLocale();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [calendar, setCalendar] = useState<'jalali' | 'gregorian'>('jalali');
  const [year, setYear] = useState('');
  const [month, setMonth] = useState('');
  const [day, setDay] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parsed = useMemo(() => {
    const y = Number(year);
    const m = Number(month);
    const d = Number(day);
    if (!y || !m || !d) return null;
    try {
      const date = birthdayToGregorianDate({ year: y, month: m, day: d, calendar });
      return { date, age: ageFromBirthDate(date) };
    } catch {
      return null;
    }
  }, [year, month, day, calendar]);

  async function handleConfirm() {
    if (!parsed) return;
    setLoading(true);
    setError(null);
    try {
      await onboardingApi.saveBirthday(Number(year), Number(month), Number(day), calendar);
      navigation.navigate('Connect');
    } catch {
      setError(t.onboarding.birthday.underageError);
      setShowConfirm(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen
      progress={progressFor('birthday')}
      onBack={() => navigation.goBack()}
      footer={
        <Button
          label={t.common.continue}
          onPress={() => setShowConfirm(true)}
          disabled={!parsed}
        />
      }
    >
      <Heading style={styles.title}>{t.onboarding.birthday.title}</Heading>
      <Body>{t.onboarding.birthday.subtitle}</Body>

      <View style={styles.row}>
        <View style={styles.field}>
          <TextField label={t.onboarding.birthday.year} keyboardType="number-pad" value={year} onChangeText={setYear} maxLength={4} />
        </View>
        <View style={styles.field}>
          <TextField label={t.onboarding.birthday.month} keyboardType="number-pad" value={month} onChangeText={setMonth} maxLength={2} />
        </View>
        <View style={styles.field}>
          <TextField label={t.onboarding.birthday.day} keyboardType="number-pad" value={day} onChangeText={setDay} maxLength={2} />
        </View>
      </View>

      <Caption>{t.onboarding.birthday.hint}</Caption>

      <View style={styles.toggleRow}>
        <Caption
          onPress={() => setCalendar('jalali')}
          style={[styles.toggle, calendar === 'jalali' && styles.toggleActive]}
        >
          {t.onboarding.birthday.calendarToggleJalali}
        </Caption>
        <Caption
          onPress={() => setCalendar('gregorian')}
          style={[styles.toggle, calendar === 'gregorian' && styles.toggleActive]}
        >
          {t.onboarding.birthday.calendarToggleGregorian}
        </Caption>
      </View>

      {error && <Caption style={{ color: colors.danger }}>{error}</Caption>}

      <Modal visible={showConfirm} transparent animationType="slide" onRequestClose={() => setShowConfirm(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
            {parsed && (
              <>
                <Title>
                  {interpolate(t.onboarding.birthday.confirmTitle, { age: localizeNumber(parsed.age, locale) })}
                </Title>
                <Body>{t.onboarding.birthday.confirmBody}</Body>
                {parsed.age < MIN_SIGNUP_AGE && (
                  <Caption style={{ color: colors.danger }}>{t.onboarding.birthday.underageError}</Caption>
                )}
                <Button label={t.common.confirm} onPress={handleConfirm} loading={loading} disabled={parsed.age < MIN_SIGNUP_AGE} />
                <Button label={t.common.edit} variant="secondary" onPress={() => setShowConfirm(false)} />
              </>
            )}
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
  row: { flexDirection: 'row', gap: spacing.sm },
  field: { flex: 1 },
  toggleRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  toggle: { paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radii.pill, backgroundColor: colors.surface },
  toggleActive: { backgroundColor: colors.saffron, color: colors.textPrimary },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
});
