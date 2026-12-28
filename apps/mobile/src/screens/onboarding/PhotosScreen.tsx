import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { interpolate, localizeNumber } from '@app/i18n';
import { Screen } from '../../components/Screen';
import { Heading, Caption } from '../../components/Text';
import { Button } from '../../components/Button';
import { useLocale } from '../../i18n/LocaleContext';
import { onboardingApi } from '../../api/onboarding';
import { progressFor } from '../../navigation/onboardingRoutes';
import { colors, radii, spacing } from '../../theme/tokens';

const SLOT_COUNT = 6;

interface PhotoSlot {
  id?: string;
  uri: string;
}

export function PhotosScreen() {
  const { t, locale } = useLocale();
  const navigation = useNavigation<any>();
  const [slots, setSlots] = useState<(PhotoSlot | null)[]>(Array(SLOT_COUNT).fill(null));
  const [error, setError] = useState<string | null>(null);
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const [showTips, setShowTips] = useState(true);

  async function pickAndUpload(tappedIndex: number) {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;

    const emptyIndexes = slots
      .map((slot, i) => (slot ? -1 : i))
      .filter((i) => i >= 0 && i >= tappedIndex)
      .concat(slots.map((slot, i) => (slot ? -1 : i)).filter((i) => i >= 0 && i < tappedIndex));
    if (emptyIndexes.length === 0) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsMultipleSelection: true,
      selectionLimit: emptyIndexes.length,
    });
    if (result.canceled || result.assets.length === 0) return;

    setError(null);
    for (let i = 0; i < result.assets.length && i < emptyIndexes.length; i++) {
      const asset = result.assets[i];
      const index = emptyIndexes[i];
      setUploadingIndex(index);
      try {
        const file = {
          uri: asset.uri,
          name: asset.fileName ?? `photo-${index}.jpg`,
          type: asset.mimeType ?? 'image/jpeg',
        };
        const { data } = await onboardingApi.uploadPhoto(file, index);
        setSlots((prev) => {
          const next = [...prev];
          next[index] = { id: data.id, uri: asset.uri };
          return next;
        });
      } catch (e: any) {
        setError(e?.response?.data?.message ?? t.common.somethingWentWrong);
        break;
      }
    }
    setUploadingIndex(null);
  }

  const filledCount = slots.filter(Boolean).length;

  async function handleContinue() {
    navigation.navigate('Prompts');
  }

  return (
    <Screen
      progress={progressFor('photos')}
      onBack={() => navigation.goBack()}
      footer={<Button label={t.common.continue} onPress={handleContinue} disabled={filledCount < SLOT_COUNT} />}
    >
      <Heading style={styles.title}>{t.onboarding.photos.title}</Heading>
      <Caption>
        {interpolate(t.onboarding.photos.counter, {
          count: localizeNumber(filledCount, locale),
          total: localizeNumber(SLOT_COUNT, locale),
        })}
      </Caption>

      {showTips && (
        <View style={styles.tipBanner}>
          <Caption style={styles.tipTitle}>{t.onboarding.photos.tipTitle}</Caption>
          <Caption>{t.onboarding.photos.tipBody}</Caption>
          <Pressable onPress={() => setShowTips(false)}>
            <Caption style={styles.link}>{t.onboarding.photos.gotIt}</Caption>
          </Pressable>
        </View>
      )}

      {error && <Caption style={{ color: colors.danger }}>{error}</Caption>}

      <View style={styles.grid}>
        {slots.map((slot, index) => (
          <Pressable key={index} style={styles.slot} onPress={() => pickAndUpload(index)}>
            {slot ? (
              <Image source={{ uri: slot.uri }} style={styles.slotImage} />
            ) : (
              <Caption style={styles.plus}>{uploadingIndex === index ? '...' : '+'}</Caption>
            )}
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
  tipBanner: { backgroundColor: colors.surface, borderRadius: radii.md, padding: spacing.md, gap: 4 },
  tipTitle: { color: colors.textPrimary },
  link: { color: colors.saffron, marginTop: spacing.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.md },
  slot: {
    width: '31%',
    aspectRatio: 0.75,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  slotImage: { width: '100%', height: '100%' },
  plus: { fontSize: 24, color: colors.textMuted },
});
