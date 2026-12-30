import React, { useEffect, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import {
  INTERESTS,
  INTERESTS_REQUIRED_COUNT,
  LANGUAGES,
  SMOKING_HABITS,
  WANTS_KIDS_OPTIONS,
} from '@app/shared-types';
import { Screen } from '../components/Screen';
import { Heading, Body, Caption } from '../components/Text';
import { TextField } from '../components/TextField';
import { Chip, ChipGroup } from '../components/Chip';
import { Button } from '../components/Button';
import { useLocale } from '../i18n/LocaleContext';
import { onboardingApi, FullProfile } from '../api/onboarding';
import { resolveMediaUrl } from '../api/client';
import { colors, radii, spacing } from '../theme/tokens';

const PHOTO_SLOTS = 6;

export function EditProfileScreen() {
  const { t, locale } = useLocale();
  const navigation = useNavigation<any>();

  const [profile, setProfile] = useState<FullProfile | null>(null);
  const [bio, setBio] = useState('');
  const [smoking, setSmoking] = useState<string | undefined>();
  const [wantsKids, setWantsKids] = useState<string | undefined>();
  const [languages, setLanguages] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState<number | null>(null);

  useEffect(() => {
    onboardingApi
      .getProfile()
      .then(({ data }) => {
        setProfile(data);
        setBio(data.bio ?? '');
        setSmoking(data.smoking ?? undefined);
        setWantsKids(data.wantsKids ?? undefined);
        setLanguages(data.languages ?? []);
        setInterests(data.interests ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  function toggleLanguage(value: string) {
    setLanguages((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
  }

  function toggleInterest(value: string) {
    setInterests((prev) => {
      if (prev.includes(value)) return prev.filter((v) => v !== value);
      if (prev.length >= INTERESTS_REQUIRED_COUNT) return prev;
      return [...prev, value];
    });
  }

  async function handleAddPhoto(slot: number) {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (result.canceled || !result.assets[0]) return;

    setUploadingSlot(slot);
    try {
      const asset = result.assets[0];
      const file = {
        uri: asset.uri,
        name: asset.fileName ?? `photo-${slot}.jpg`,
        type: asset.mimeType ?? 'image/jpeg',
      };
      await onboardingApi.uploadPhoto(file, slot);
      const { data } = await onboardingApi.getProfile();
      setProfile(data);
    } catch {
      Alert.alert(t.common.somethingWentWrong);
    } finally {
      setUploadingSlot(null);
    }
  }

  async function handleDeletePhoto(id: string) {
    if (!profile) return;
    setProfile({ ...profile, photos: profile.photos.filter((p) => p.id !== id) });
    try {
      await onboardingApi.deletePhoto(id);
    } catch {
      const { data } = await onboardingApi.getProfile();
      setProfile(data);
    }
  }

  async function movePhoto(index: number, direction: -1 | 1) {
    if (!profile) return;
    const target = index + direction;
    if (target < 0 || target >= profile.photos.length) return;
    const next = [...profile.photos];
    [next[index], next[target]] = [next[target], next[index]];
    setProfile({ ...profile, photos: next });
    try {
      await onboardingApi.reorderPhotos(next.map((p) => p.id));
    } catch {
      const { data } = await onboardingApi.getProfile();
      setProfile(data);
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      await Promise.all([
        onboardingApi.saveBio(bio.trim()),
        onboardingApi.saveLifestyle({ smoking, wantsKids, languages }),
        onboardingApi.saveInterests(interests),
      ]);
      Alert.alert(t.profileEditor.saved);
      navigation.goBack();
    } catch {
      Alert.alert(t.common.somethingWentWrong);
    } finally {
      setSaving(false);
    }
  }

  const photos = profile?.photos ?? [];

  return (
    <Screen
      onBack={() => navigation.goBack()}
      footer={<Button label={t.profileEditor.save} onPress={handleSave} loading={saving || loading} />}
    >
      <Heading style={styles.title}>{t.profileEditor.title}</Heading>

      <Caption style={styles.sectionTitle}>{t.profileEditor.photosTitle}</Caption>
      <View style={styles.grid}>
        {Array.from({ length: PHOTO_SLOTS }).map((_, i) => {
          const photo = photos[i];
          return (
            <View key={i} style={styles.slot}>
              {photo ? (
                <>
                  <Image source={{ uri: resolveMediaUrl(photo.url) }} style={styles.slotImage} />
                  {i === 0 && (
                    <View style={styles.primaryTag}>
                      <Caption style={styles.primaryTagText}>{t.profileEditor.primaryPhotoLabel}</Caption>
                    </View>
                  )}
                  <Pressable style={styles.removeBtn} onPress={() => handleDeletePhoto(photo.id)}>
                    <Ionicons name="close" size={14} color="#FFFFFF" />
                  </Pressable>
                  <View style={styles.reorderRow}>
                    <Pressable onPress={() => movePhoto(i, -1)} disabled={i === 0} hitSlop={6}>
                      <Ionicons
                        name="chevron-back"
                        size={16}
                        color={i === 0 ? colors.textMuted : colors.textPrimary}
                      />
                    </Pressable>
                    <Pressable onPress={() => movePhoto(i, 1)} disabled={i === photos.length - 1} hitSlop={6}>
                      <Ionicons
                        name="chevron-forward"
                        size={16}
                        color={i === photos.length - 1 ? colors.textMuted : colors.textPrimary}
                      />
                    </Pressable>
                  </View>
                </>
              ) : (
                <Pressable style={styles.addSlot} onPress={() => handleAddPhoto(i)}>
                  <Caption>{uploadingSlot === i ? '...' : '+'}</Caption>
                </Pressable>
              )}
            </View>
          );
        })}
      </View>

      <Caption style={styles.sectionTitle}>{t.profileEditor.bioTitle}</Caption>
      <TextField
        placeholder={t.profileEditor.bioPlaceholder}
        value={bio}
        onChangeText={(v) => setBio(v.slice(0, 500))}
        multiline
        style={styles.bioInput}
      />

      <Caption style={styles.sectionTitle}>{t.profileEditor.lifestyleTitle}</Caption>
      <Body style={styles.fieldLabel}>{t.profileEditor.smokingLabel}</Body>
      <ChipGroup>
        {SMOKING_HABITS.map((o) => (
          <Chip
            key={o.value}
            label={locale === 'fa' ? o.labelFa : o.labelEn}
            selected={smoking === o.value}
            onPress={() => setSmoking(o.value)}
          />
        ))}
      </ChipGroup>

      <Body style={styles.fieldLabel}>{t.profileEditor.wantsKidsLabel}</Body>
      <ChipGroup>
        {WANTS_KIDS_OPTIONS.map((o) => (
          <Chip
            key={o.value}
            label={locale === 'fa' ? o.labelFa : o.labelEn}
            selected={wantsKids === o.value}
            onPress={() => setWantsKids(o.value)}
          />
        ))}
      </ChipGroup>

      <Body style={styles.fieldLabel}>{t.profileEditor.languagesLabel}</Body>
      <Caption>{t.profileEditor.languagesHint}</Caption>
      <ChipGroup>
        {LANGUAGES.map((o) => (
          <Chip
            key={o.value}
            label={locale === 'fa' ? o.labelFa : o.labelEn}
            selected={languages.includes(o.value)}
            onPress={() => toggleLanguage(o.value)}
          />
        ))}
      </ChipGroup>

      <Caption style={styles.sectionTitle}>{t.profileEditor.interestsTitle}</Caption>
      <ChipGroup>
        {INTERESTS.map((o) => (
          <Chip
            key={o.value}
            label={t.onboarding.interests[o.value as keyof typeof t.onboarding.interests]}
            selected={interests.includes(o.value)}
            onPress={() => toggleInterest(o.value)}
          />
        ))}
      </ChipGroup>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
  sectionTitle: { marginTop: spacing.lg, textTransform: 'uppercase', color: colors.textMuted },
  fieldLabel: { marginTop: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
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
  addSlot: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  primaryTag: {
    position: 'absolute',
    top: spacing.xs,
    left: spacing.xs,
    backgroundColor: colors.saffron,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.xs,
  },
  primaryTagText: { color: '#FFFFFF', fontSize: 10 },
  removeBtn: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(36,26,29,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reorderRow: {
    position: 'absolute',
    bottom: spacing.xs,
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: 'rgba(36,26,29,0.5)',
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  bioInput: { height: 100, paddingTop: spacing.sm },
});
