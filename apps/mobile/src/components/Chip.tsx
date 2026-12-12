import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocale } from '../i18n/LocaleContext';
import { colors, radii, spacing, type } from '../theme/tokens';

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { fonts } = useLocale();
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <Text style={[styles.label, { fontFamily: fonts.body }, selected && styles.labelSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function ChipGroup({ children }: { children: React.ReactNode }) {
  const { row } = useLocale();
  return <View style={[styles.group, { flexDirection: row === 'row' ? 'row' : 'row-reverse' }]}>{children}</View>;
}

const styles = StyleSheet.create({
  group: { flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderWidth: 1,
    borderColor: colors.nightRaisedHigh,
    backgroundColor: colors.nightRaised,
  },
  chipSelected: { backgroundColor: colors.saffron, borderColor: colors.saffron },
  label: { color: colors.ivoryDim, fontSize: type.body },
  labelSelected: { color: colors.night, fontWeight: '600' },
});
