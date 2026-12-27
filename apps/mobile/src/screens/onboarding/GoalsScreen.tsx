import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { RELATIONSHIP_GOALS, type RelationshipGoal } from '@app/shared-types';
import { Screen } from '../../components/Screen';
import { Heading, Body, Caption, Title } from '../../components/Text';
import { SelectableRow } from '../../components/SelectableRow';
import { TextField } from '../../components/TextField';
import { Button } from '../../components/Button';
import { useLocale } from '../../i18n/LocaleContext';
import { onboardingApi } from '../../api/onboarding';
import { progressFor } from '../../navigation/onboardingRoutes';
import { colors, radii, spacing } from '../../theme/tokens';

export function GoalsScreen() {
  const { t } = useLocale();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [goal, setGoal] = useState<RelationshipGoal | null>(null);
  const [note, setNote] = useState('');
  const [visible, setVisible] = useState(true);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [loading, setLoading] = useState(false);

  function selectGoal(value: RelationshipGoal) {
    setGoal(value);
    if (value !== 'prefer_not_to_say') setShowNoteModal(true);
  }

  async function handleContinue() {
    if (!goal) return;
    setLoading(true);
    try {
      await onboardingApi.saveGoals(goal, visible, note.trim() || undefined);
      navigation.navigate('PartnerValues');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen
      progress={progressFor('goals')}
      onBack={() => navigation.goBack()}
      footer={<Button label={t.common.continue} onPress={handleContinue} disabled={!goal} loading={loading} />}
    >
      <Heading style={styles.title}>{t.onboarding.goals.title}</Heading>

      {RELATIONSHIP_GOALS.map((option) => (
        <View key={option.value} style={styles.optionWrap}>
          <SelectableRow
            label={t.onboarding.goals[option.value]}
            description={option.value === 'prefer_not_to_say' ? t.onboarding.goals.positiveNudge : undefined}
            selected={goal === option.value}
            onPress={() => selectGoal(option.value)}
          />
        </View>
      ))}

      <Pressable onPress={() => setVisible((v) => !v)} style={styles.visibilityRow}>
        <View style={[styles.checkbox, visible && styles.checkboxOn]} />
        <Caption>{t.onboarding.goals.visibleOnProfile}</Caption>
      </Pressable>

      <Modal visible={showNoteModal} transparent animationType="slide" onRequestClose={() => setShowNoteModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
            <Title>{t.onboarding.goals.addNoteLink}</Title>
            <TextField
              placeholder={t.onboarding.goals.notePlaceholder}
              value={note}
              onChangeText={(v) => setNote(v.slice(0, 180))}
              multiline
              style={{ height: 100, paddingTop: spacing.sm }}
            />
            <Caption>{note.length}/180</Caption>
            <Button label={t.common.done} onPress={() => setShowNoteModal(false)} />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
  optionWrap: { marginBottom: 0 },
  visibilityRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm },
  checkbox: { width: 20, height: 20, borderRadius: 6, borderWidth: 2, borderColor: colors.textMuted },
  checkboxOn: { backgroundColor: colors.saffron, borderColor: colors.saffron },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
});
