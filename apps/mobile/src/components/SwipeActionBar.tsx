import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocale } from '../i18n/LocaleContext';
import { colors, spacing } from '../theme/tokens';

interface SwipeActionBarProps {
  onRewind: () => void;
  onPass: () => void;
  onSuperlike: () => void;
  onLike: () => void;
  onDirectMessage: () => void;
  rewindDisabled?: boolean;
}

export function SwipeActionBar({
  onRewind,
  onPass,
  onSuperlike,
  onLike,
  onDirectMessage,
  rewindDisabled,
}: SwipeActionBarProps) {
  const { t, row } = useLocale();
  return (
    <View style={[styles.row, { flexDirection: row }]}>
      <ActionButton
        icon="arrow-undo"
        color={colors.textMuted}
        size={48}
        onPress={onRewind}
        disabled={rewindDisabled}
        accessibilityLabel={t.discovery.actions.rewind}
      />
      <ActionButton
        icon="close"
        color={colors.danger}
        size={58}
        onPress={onPass}
        accessibilityLabel={t.discovery.actions.pass}
      />
      <ActionButton
        icon="flower"
        color={colors.saffron}
        size={48}
        onPress={onSuperlike}
        accessibilityLabel={t.discovery.actions.superlike}
      />
      <ActionButton
        icon="heart"
        color={colors.pomegranate}
        size={58}
        onPress={onLike}
        accessibilityLabel={t.discovery.actions.like}
      />
      <ActionButton
        icon="paper-plane"
        color={colors.saffron}
        size={48}
        onPress={onDirectMessage}
        accessibilityLabel={t.discovery.actions.directMessage}
      />
    </View>
  );
}

function ActionButton({
  icon,
  color,
  size,
  onPress,
  disabled,
  accessibilityLabel,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
  size: number;
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.button,
        { width: size, height: size, borderRadius: size / 2 },
        disabled && styles.buttonDisabled,
        pressed && !disabled && styles.buttonPressed,
      ]}
    >
      <Ionicons name={icon} size={size * 0.45} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', justifyContent: 'center', gap: spacing.sm, paddingVertical: spacing.md },
  button: {
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  buttonDisabled: { opacity: 0.35 },
  buttonPressed: { opacity: 0.8 },
});
