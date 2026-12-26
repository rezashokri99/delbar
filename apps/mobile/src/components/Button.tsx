import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { useLocale } from '../i18n/LocaleContext';
import { colors, radii, spacing, type } from '../theme/tokens';

interface ButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'telegram';
}

export function Button({ label, onPress, disabled, loading, variant = 'primary' }: ButtonProps) {
  const { fonts } = useLocale();
  const isPrimary = variant === 'primary';
  const isTelegram = variant === 'telegram';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.base,
        isPrimary && styles.primary,
        variant === 'secondary' && styles.secondary,
        isTelegram && styles.telegram,
        (disabled || loading) && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.textPrimary} />
      ) : (
        <Text
          style={[
            styles.label,
            { fontFamily: fonts.medium },
            variant === 'secondary' && styles.secondaryLabel,
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 56,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  primary: { backgroundColor: colors.pomegranate },
  secondary: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.textMuted },
  telegram: { backgroundColor: '#2AABEE', flexDirection: 'row', gap: spacing.sm },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.85 },
  label: { color: colors.textPrimary, fontSize: type.body },
  secondaryLabel: { color: colors.textSecondary },
});
