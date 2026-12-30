import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { interpolate, localizeNumber } from '@app/i18n';
import { useLocale } from '../i18n/LocaleContext';
import { useAuthStore } from '../store/authStore';
import { onboardingApi, type FullProfile } from '../api/onboarding';
import { resolveMediaUrl } from '../api/client';
import { CircularProgress } from '../components/CircularProgress';
import { Body, Caption, Title } from '../components/Text';
import { colors, radii, shadows, spacing } from '../theme/tokens';

const AVATAR_SIZE = 96;

export function MyProfileScreen() {
  const { t, row, locale } = useLocale();
  const navigation = useNavigation<any>();
  const clearSession = useAuthStore((s) => s.clearSession);
  const [profile, setProfile] = useState<FullProfile | null>(null);

  useFocusEffect(
    useCallback(() => {
      onboardingApi
        .getProfile()
        .then(({ data }) => setProfile(data))
        .catch(() => undefined);
    }, []),
  );

  if (!profile) {
    return (
      <SafeAreaView style={[styles.safe, styles.center]} edges={['top']}>
        <ActivityIndicator color={colors.pomegranate} />
      </SafeAreaView>
    );
  }

  const primaryPhoto = profile.photos.find((p) => p.isPrimary) ?? profile.photos[0] ?? null;
  const isComplete = profile.completionPercent >= 100;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.content}>
        <View style={styles.identity}>
          <CircularProgress progress={profile.completionPercent / 100} size={AVATAR_SIZE + 10}>
            <View style={styles.avatarWrap}>
              {primaryPhoto ? (
                <Image source={{ uri: resolveMediaUrl(primaryPhoto.url) }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.avatarPlaceholder]}>
                  <Ionicons name="person" size={40} color={colors.textMuted} />
                </View>
              )}
            </View>
          </CircularProgress>
          <View style={[styles.nameRow, { flexDirection: row }]}>
            <Title>{profile.firstName ?? ''}</Title>
            {isComplete && <Ionicons name="checkmark-circle" size={20} color={colors.saffron} />}
          </View>
          <Caption style={styles.percentText}>
            {interpolate('{{percent}}%', { percent: localizeNumber(profile.completionPercent, locale) })}
          </Caption>
        </View>

        {!isComplete && (
          <View style={styles.completionCard}>
            <Title style={styles.centerText}>{t.profileEditor.completionTitle}</Title>
            <Body style={styles.centerText}>{t.profileEditor.completionBody}</Body>
            <Pressable
              style={styles.primaryCta}
              onPress={() => navigation.navigate('EditProfile')}
              accessibilityRole="button"
            >
              <Body style={styles.primaryCtaText}>{t.profileEditor.editButton}</Body>
            </Pressable>
          </View>
        )}

        <View style={styles.rowsCard}>
          <SettingsRow
            icon="create-outline"
            label={t.profileEditor.editButton}
            onPress={() => navigation.navigate('EditProfile')}
            row={row}
          />
          <View style={styles.divider} />
          <SettingsRow
            icon="log-out-outline"
            label={t.common.logout}
            destructive
            onPress={() => clearSession()}
            row={row}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

function SettingsRow({
  icon,
  label,
  onPress,
  row,
  destructive,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
  row: 'row' | 'row-reverse';
  destructive?: boolean;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.row, { flexDirection: row }, pressed && styles.rowPressed]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <View style={[styles.rowIcon, destructive && styles.rowIconDanger]}>
        <Ionicons name={icon} size={18} color={destructive ? colors.danger : colors.pomegranate} />
      </View>
      <Body style={[styles.rowLabel, destructive && styles.rowLabelDanger]}>{label}</Body>
      <Ionicons
        name={row === 'row' ? 'chevron-forward' : 'chevron-back'}
        size={16}
        color={colors.textMuted}
        style={styles.rowChevron}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: { alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1, padding: spacing.lg, gap: spacing.lg },
  identity: { alignItems: 'center', gap: spacing.xs, marginTop: spacing.sm },
  avatarWrap: { width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: AVATAR_SIZE / 2, overflow: 'hidden' },
  avatar: { width: '100%', height: '100%' },
  avatarPlaceholder: { backgroundColor: colors.surfaceHigh, alignItems: 'center', justifyContent: 'center' },
  nameRow: { alignItems: 'center', gap: spacing.xs, marginTop: spacing.sm },
  percentText: { color: colors.textMuted },
  completionCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.sm,
    ...shadows.card,
  },
  centerText: { textAlign: 'center' },
  primaryCta: {
    backgroundColor: colors.pomegranate,
    borderRadius: radii.pill,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  primaryCtaText: { color: '#FFFFFF', fontWeight: '700' },
  rowsCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    ...shadows.card,
    overflow: 'hidden',
  },
  row: { alignItems: 'center', gap: spacing.md, padding: spacing.md },
  rowPressed: { backgroundColor: colors.surfaceHigh },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.saffronLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconDanger: { backgroundColor: '#F4DAD6' },
  rowLabel: { flex: 1, color: colors.textPrimary },
  rowLabelDanger: { color: colors.danger },
  rowChevron: { opacity: 0.6 },
  divider: { height: 1, backgroundColor: colors.border, marginHorizontal: spacing.md },
});
