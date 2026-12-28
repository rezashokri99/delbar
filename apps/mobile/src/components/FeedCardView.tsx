import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { DiscoveryMode, FeedCard } from '@app/shared-types';
import { resolveMediaUrl } from '../api/client';
import { useLocale } from '../i18n/LocaleContext';
import { localizeNumber } from '@app/i18n';
import { Caption, Title } from './Text';
import { colors, radii, spacing, type } from './../theme/tokens';
import { ChipGroup } from './Chip';

interface FeedCardViewProps {
  card: FeedCard;
  mode?: DiscoveryMode;
  interactive?: boolean;
  onOpenDetail?: () => void;
  onOpenCompatibility?: () => void;
}

/** The visual content of one swipe card: photo pager + name/badges overlay
 * + one rotating info block (interests / top prompt / attributes) so the
 * card isn't just a static photo, matching the competitor's pattern of
 * mixing extra context into the card without a second screen. */
export function FeedCardView({
  card,
  mode,
  interactive = true,
  onOpenDetail,
  onOpenCompatibility,
}: FeedCardViewProps) {
  const { t, locale, row, isRtl } = useLocale();
  const [photoIndex, setPhotoIndex] = useState(0);
  const photos = card.photos.length > 0 ? card.photos : [{ id: 'placeholder', url: '' }];
  const photo = photos[Math.min(photoIndex, photos.length - 1)];

  const infoBlocks: Array<'interests' | 'prompt' | 'attributes'> = [];
  if (card.interests.length > 0) infoBlocks.push('interests');
  if (card.prompts.length > 0) infoBlocks.push('prompt');
  if (card.heightCm || card.jobTitle || card.universityName) infoBlocks.push('attributes');
  const activeInfoBlock = infoBlocks.length > 0 ? infoBlocks[photoIndex % infoBlocks.length] : null;

  const goToPhoto = (direction: 1 | -1) => {
    setPhotoIndex((i) => Math.max(0, Math.min(photos.length - 1, i + direction)));
  };

  return (
    <Pressable style={styles.fill} onPress={onOpenDetail} disabled={!onOpenDetail}>
      {photo.url ? (
        <Image source={{ uri: resolveMediaUrl(photo.url) }} style={styles.photo} resizeMode="cover" />
      ) : (
        <View style={[styles.photo, styles.photoPlaceholder]} />
      )}

      {interactive && photos.length > 1 && (
        <View style={styles.tapZones} pointerEvents="box-none">
          <Pressable style={styles.tapZone} onPress={() => goToPhoto(isRtl ? 1 : -1)} />
          <Pressable style={styles.tapZone} onPress={() => goToPhoto(isRtl ? -1 : 1)} />
        </View>
      )}

      {photos.length > 1 && (
        <View style={[styles.dotsRow, { flexDirection: row }]} pointerEvents="none">
          {photos.map((p, i) => (
            <View key={p.id} style={[styles.dot, i === photoIndex && styles.dotActive]} />
          ))}
        </View>
      )}

      <LinearGradient
        colors={['transparent', 'rgba(36,26,29,0.75)', 'rgba(36,26,29,0.92)']}
        style={styles.gradient}
        pointerEvents="none"
      >
        {activeInfoBlock === 'interests' && (
          <ChipGroup>
            {card.interests.slice(0, 4).map((interest) => (
              <View key={interest} style={styles.pill}>
                <Caption style={styles.pillText}>{interest}</Caption>
              </View>
            ))}
          </ChipGroup>
        )}
        {activeInfoBlock === 'prompt' && card.prompts[0] && (
          <View style={styles.promptCard}>
            <Caption style={styles.promptStem}>{card.prompts[0].promptText}</Caption>
            <Title style={styles.promptAnswer}>{card.prompts[0].answerText}</Title>
          </View>
        )}
        {activeInfoBlock === 'attributes' && (
          <ChipGroup>
            {card.heightCm && (
              <View style={styles.pill}>
                <Caption style={styles.pillText}>
                  {t.discovery.profileDetail.heightValue.replace(
                    '{{cm}}',
                    localizeNumber(card.heightCm, locale),
                  )}
                </Caption>
              </View>
            )}
            {card.jobTitle && (
              <View style={styles.pill}>
                <Caption style={styles.pillText}>{card.jobTitle}</Caption>
              </View>
            )}
            {card.universityName && (
              <View style={styles.pill}>
                <Caption style={styles.pillText}>{card.universityName}</Caption>
              </View>
            )}
          </ChipGroup>
        )}

        {mode === 'astrology' && card.compatibilityLabel && (
          <Pressable
            onPress={onOpenCompatibility}
            style={[styles.astrologyPill, { flexDirection: row }]}
            accessibilityRole="button"
          >
            <Caption style={styles.astrologyText}>{card.compatibilityLabel}</Caption>
            <Caption style={styles.astrologyLink}>{t.discovery.astrology.compatibility}</Caption>
          </Pressable>
        )}
        {mode === 'music' && card.anthemTrack && (
          <View style={[styles.musicPill, { flexDirection: row }]}>
            <Caption style={styles.musicText}>
              {card.anthemTrack.title} · {card.anthemTrack.artist}
            </Caption>
          </View>
        )}

        <View style={[styles.nameRow, { flexDirection: row }]}>
          <Title style={styles.name}>
            {card.firstName}
            {card.age != null ? `  ${localizeNumber(card.age, locale)}` : ''}
          </Title>
          {card.isVerified && <View style={styles.verifiedBadge} />}
        </View>
        {card.isActive && (
          <View style={[styles.metaRow, { flexDirection: row }]}>
            <View style={styles.activeDot} />
            <Caption style={styles.metaText}>{t.discovery.activeNow}</Caption>
          </View>
        )}
        {(card.neighborhood || card.city) && (
          <Caption style={styles.metaText}>{card.neighborhood ?? card.city}</Caption>
        )}
        {card.distanceKm != null && (
          <Caption style={styles.metaText}>
            {t.discovery.distanceAway.replace('{{km}}', localizeNumber(card.distanceKm, locale))}
          </Caption>
        )}
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  photo: { ...StyleSheet.absoluteFill },
  photoPlaceholder: { backgroundColor: colors.surfaceHigh },
  tapZones: { ...StyleSheet.absoluteFill, flexDirection: 'row' },
  tapZone: { flex: 1 },
  dotsRow: { position: 'absolute', top: spacing.sm, left: spacing.sm, right: spacing.sm, gap: 4 },
  dot: { flex: 1, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.35)' },
  dotActive: { backgroundColor: '#FFFFFF' },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
    paddingTop: spacing.xl,
    gap: spacing.xs,
  },
  pill: {
    backgroundColor: 'rgba(217,139,30,0.9)',
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  pillText: { color: '#FFFFFF', fontWeight: '600' },
  promptCard: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: radii.md,
    padding: spacing.md,
    marginBottom: spacing.xs,
    gap: 2,
  },
  promptStem: { color: colors.textSecondary },
  promptAnswer: { color: colors.textPrimary, fontSize: type.body },
  astrologyPill: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  astrologyText: { color: colors.textSecondary, flexShrink: 1 },
  astrologyLink: { color: colors.pomegranate, fontWeight: '700' },
  musicPill: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.xs,
    alignSelf: 'flex-start',
  },
  musicText: { color: colors.textPrimary, fontWeight: '600' },
  nameRow: { alignItems: 'center', gap: spacing.xs, marginTop: spacing.xs },
  name: { color: '#FFFFFF', fontSize: type.title },
  verifiedBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.saffron,
  },
  metaRow: { alignItems: 'center', gap: spacing.xs },
  activeDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.success },
  metaText: { color: 'rgba(255,255,255,0.85)' },
});
