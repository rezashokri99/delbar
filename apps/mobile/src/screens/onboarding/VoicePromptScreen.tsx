import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Audio } from 'expo-av';
import { VOICE_PROMPT_STEMS, type PromptStem } from '@app/shared-types';
import { Screen } from '../../components/Screen';
import { Heading, Body, Caption } from '../../components/Text';
import { Button } from '../../components/Button';
import { useLocale } from '../../i18n/LocaleContext';
import { onboardingApi } from '../../api/onboarding';
import { progressFor } from '../../navigation/onboardingRoutes';
import { colors, radii, spacing } from '../../theme/tokens';

const MAX_SECONDS = 30;

export function VoicePromptScreen() {
  const { t, locale } = useLocale();
  const navigation = useNavigation<any>();
  const [stem, setStem] = useState<PromptStem | null>(null);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [uri, setUri] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  async function startRecording() {
    const permission = await Audio.requestPermissionsAsync();
    if (!permission.granted) return;
    await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
    const { recording: rec } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
    setRecording(rec);
    setSeconds(0);
    timerRef.current = setInterval(() => {
      setSeconds((s) => {
        if (s + 1 >= MAX_SECONDS) stopRecording(rec);
        return s + 1;
      });
    }, 1000);
  }

  async function stopRecording(rec?: Audio.Recording) {
    const target = rec ?? recording;
    if (!target) return;
    if (timerRef.current) clearInterval(timerRef.current);
    await target.stopAndUnloadAsync();
    setUri(target.getURI());
    setRecording(null);
  }

  async function handleContinue() {
    if (!stem || !uri) return;
    setLoading(true);
    try {
      await onboardingApi.saveVoicePrompt(
        { uri, name: 'voice-prompt.m4a', type: 'audio/m4a' },
        stem.id,
        seconds,
        'public',
      );
      navigation.navigate('VerificationIntro');
    } finally {
      setLoading(false);
    }
  }

  async function handleSkip() {
    await onboardingApi.skipVoicePrompt();
    navigation.navigate('VerificationIntro');
  }

  if (!stem) {
    return (
      <Screen progress={progressFor('voice-prompt')} onBack={() => navigation.goBack()}>
        <Heading style={styles.title}>{t.onboarding.voicePrompt.title}</Heading>
        <ScrollView>
          {VOICE_PROMPT_STEMS.map((s) => (
            <Pressable key={s.id} style={styles.stemCard} onPress={() => setStem(s)}>
              <Body>{locale === 'fa' ? s.fa : s.en}</Body>
            </Pressable>
          ))}
        </ScrollView>
        <Caption onPress={handleSkip} style={styles.skipLink}>
          {t.common.skip}
        </Caption>
      </Screen>
    );
  }

  return (
    <Screen
      progress={progressFor('voice-prompt')}
      onBack={() => setStem(null)}
      footer={<Button label={t.common.continue} onPress={handleContinue} disabled={!uri} loading={loading} />}
    >
      <Heading style={styles.title}>{locale === 'fa' ? stem.fa : stem.en}</Heading>

      <View style={styles.recordBox}>
        <Caption>
          {String(Math.floor(seconds / 60)).padStart(1, '0')}:{String(seconds % 60).padStart(2, '0')} /{' '}
          {t.onboarding.voicePrompt.maxDuration}
        </Caption>
        <Pressable
          style={[styles.micButton, recording && styles.micButtonActive]}
          onPress={recording ? () => stopRecording() : startRecording}
        >
          <Body style={styles.micIcon}>{recording ? '■' : '●'}</Body>
        </Pressable>
        <Caption>{recording ? t.onboarding.voicePrompt.stop : uri ? t.onboarding.voicePrompt.rerecord : t.onboarding.voicePrompt.recordHint}</Caption>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
  stemCard: { backgroundColor: colors.nightRaised, borderRadius: radii.md, padding: spacing.md, marginBottom: spacing.sm },
  skipLink: { textAlign: 'center', color: colors.saffron, marginTop: spacing.md },
  recordBox: { alignItems: 'center', justifyContent: 'center', marginTop: spacing.xxl, gap: spacing.md },
  micButton: {
    width: 88,
    height: 88,
    borderRadius: radii.pill,
    backgroundColor: colors.nightRaised,
    borderWidth: 2,
    borderColor: colors.pomegranate,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micButtonActive: { backgroundColor: colors.pomegranate },
  micIcon: { fontSize: 28, color: colors.ivory },
});
