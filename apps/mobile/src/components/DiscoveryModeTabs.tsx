import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { DiscoveryMode } from '@app/shared-types';
import { useLocale } from '../i18n/LocaleContext';
import { Caption } from './Text';
import { colors, spacing } from '../theme/tokens';

const MODES: DiscoveryMode[] = ['for_you', 'double_date', 'astrology', 'music'];

interface DiscoveryModeTabsProps {
  mode: DiscoveryMode;
  onChange: (mode: DiscoveryMode) => void;
}

export function DiscoveryModeTabs({ mode, onChange }: DiscoveryModeTabsProps) {
  const { t, row } = useLocale();
  return (
    <View style={[styles.row, { flexDirection: row }]}>
      {MODES.map((m) => {
        const selected = m === mode;
        return (
          <Pressable
            key={m}
            onPress={() => onChange(m)}
            style={[styles.tab, selected && styles.tabSelected]}
            accessibilityRole="button"
            accessibilityState={{ selected }}
          >
            <Caption style={[styles.label, selected && styles.labelSelected]} numberOfLines={1}>
              {t.discovery.modes[m]}
            </Caption>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: spacing.md, gap: spacing.md, alignItems: 'center' },
  tab: { paddingVertical: spacing.sm },
  tabSelected: { borderBottomWidth: 2, borderBottomColor: colors.pomegranate },
  label: { color: colors.textMuted },
  labelSelected: { color: colors.textPrimary, fontWeight: '700' },
});
