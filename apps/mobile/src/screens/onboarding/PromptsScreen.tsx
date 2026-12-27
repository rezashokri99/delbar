import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { PROMPT_BANK, type PromptCategory, type PromptStem } from '@app/shared-types';
import { Screen } from '../../components/Screen';
import { Heading, Body, Caption, Title } from '../../components/Text';
import { TextField } from '../../components/TextField';
import { Button } from '../../components/Button';
import { useLocale } from '../../i18n/LocaleContext';
import { onboardingApi } from '../../api/onboarding';
import { progressFor } from '../../navigation/onboardingRoutes';
import { colors, radii, spacing } from '../../theme/tokens';

interface Answer {
  category: PromptCategory;
  promptId: string;
  text: string;
  label: string;
}

const MAX_PROMPTS = 3;

export function PromptsScreen() {
  const { t, locale } = useLocale();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [activeCategory, setActiveCategory] = useState<PromptCategory>(PROMPT_BANK[0].category);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [editingStem, setEditingStem] = useState<PromptStem | null>(null);
  const [draftText, setDraftText] = useState('');
  const [loading, setLoading] = useState(false);

  function openStem(stem: PromptStem) {
    if (answers.length >= MAX_PROMPTS && !answers.find((a) => a.promptId === stem.id)) return;
    const existing = answers.find((a) => a.promptId === stem.id);
    setDraftText(existing?.text ?? '');
    setEditingStem(stem);
  }

  function saveAnswer() {
    if (!editingStem || !draftText.trim()) return;
    setAnswers((prev) => {
      const withoutThis = prev.filter((a) => a.promptId !== editingStem.id);
      return [
        ...withoutThis,
        {
          category: activeCategory,
          promptId: editingStem.id,
          text: draftText.trim(),
          label: locale === 'fa' ? editingStem.fa : editingStem.en,
        },
      ];
    });
    setEditingStem(null);
  }

  async function handleContinue() {
    setLoading(true);
    try {
      await onboardingApi.savePrompts(
        answers.map((a) => ({ category: a.category, promptId: a.promptId, answerText: a.text })),
      );
      navigation.navigate('VoicePrompt');
    } finally {
      setLoading(false);
    }
  }

  const activeStems = PROMPT_BANK.find((c) => c.category === activeCategory)?.stems ?? [];

  return (
    <Screen
      progress={progressFor('prompts')}
      onBack={() => navigation.goBack()}
      footer={<Button label={t.common.continue} onPress={handleContinue} disabled={answers.length === 0} loading={loading} />}
    >
      <Heading style={styles.title}>{t.onboarding.prompts.title}</Heading>
      <Body>{t.onboarding.prompts.subtitle}</Body>

      {answers.map((a) => (
        <Pressable
          key={a.promptId}
          style={styles.answerCard}
          onPress={() => openStem({ id: a.promptId, fa: a.label, en: a.label })}
        >
          <Caption>{a.label}</Caption>
          <Body>{a.text}</Body>
        </Pressable>
      ))}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabs}>
        {PROMPT_BANK.map((c) => (
          <Pressable
            key={c.category}
            onPress={() => setActiveCategory(c.category)}
            style={[styles.tab, activeCategory === c.category && styles.tabActive]}
          >
            <Caption style={activeCategory === c.category ? styles.tabLabelActive : undefined}>
              {t.onboarding.prompts.categories[c.category]}
            </Caption>
          </Pressable>
        ))}
      </ScrollView>

      {activeStems
        .filter((s) => !answers.find((a) => a.promptId === s.id))
        .map((stem) => (
          <Pressable key={stem.id} style={styles.stemCard} onPress={() => openStem(stem)}>
            <Body>{locale === 'fa' ? stem.fa : stem.en}</Body>
          </Pressable>
        ))}

      <Modal visible={!!editingStem} transparent animationType="slide" onRequestClose={() => setEditingStem(null)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
            {editingStem && <Title>{locale === 'fa' ? editingStem.fa : editingStem.en}</Title>}
            <TextField
              placeholder={t.onboarding.prompts.answerPlaceholder}
              value={draftText}
              onChangeText={(v) => setDraftText(v.slice(0, 300))}
              multiline
              style={{ height: 100, paddingTop: spacing.sm }}
            />
            <Button label={t.common.done} onPress={saveAnswer} disabled={!draftText.trim()} />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
  answerCard: { backgroundColor: colors.surfaceHigh, borderRadius: radii.md, padding: spacing.md, gap: 4, borderWidth: 1, borderColor: colors.saffron },
  tabs: { marginVertical: spacing.sm },
  tab: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radii.pill, backgroundColor: colors.surface, marginRight: spacing.sm },
  tabActive: { backgroundColor: colors.saffron },
  tabLabelActive: { color: colors.textPrimary },
  stemCard: { backgroundColor: colors.surface, borderRadius: radii.md, padding: spacing.md },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
});
