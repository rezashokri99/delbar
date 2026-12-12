import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Caption } from './Text';
import { colors, spacing } from '../theme/tokens';

export function VisibilityToggle({
  visible,
  onToggle,
  visibleLabel,
  hiddenLabel,
}: {
  visible: boolean;
  onToggle: () => void;
  visibleLabel: string;
  hiddenLabel?: string;
}) {
  return (
    <Pressable onPress={onToggle} style={styles.row}>
      <View style={[styles.checkbox, visible && styles.checkboxOn]} />
      <Caption>{visible ? visibleLabel : hiddenLabel ?? visibleLabel}</Caption>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  checkbox: { width: 20, height: 20, borderRadius: 6, borderWidth: 2, borderColor: colors.ivoryFaint },
  checkboxOn: { backgroundColor: colors.saffron, borderColor: colors.saffron },
});
