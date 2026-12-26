import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Body } from './Text';
import { Caption } from './Text';
import { colors, radii, spacing } from '../theme/tokens';

export function SelectableRow({
  label,
  description,
  selected,
  onPress,
}: {
  label: string;
  description?: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.row, selected && styles.rowSelected]}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
    >
      <View style={styles.textCol}>
        <Body style={styles.label}>{label}</Body>
        {description && <Caption>{description}</Caption>}
      </View>
      <View style={[styles.dot, selected && styles.dotSelected]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  rowSelected: { borderColor: colors.saffron },
  textCol: { flex: 1, gap: 2 },
  label: { color: colors.textPrimary },
  dot: {
    width: 20,
    height: 20,
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: colors.textMuted,
  },
  dotSelected: { borderColor: colors.saffron, backgroundColor: colors.saffron },
});
