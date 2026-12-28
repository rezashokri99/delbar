import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { FeedCard } from '@app/shared-types';
import { ZODIAC_FA_LABEL } from '@app/shared-types';
import { useLocale } from '../../i18n/LocaleContext';
import { resolveMediaUrl } from '../../api/client';
import { discoveryApi } from '../../api/discovery';
import { Body, Caption, Title } from '../../components/Text';
import { ChipGroup } from '../../components/Chip';
import { colors, radii, spacing, type } from '../../theme/tokens';
import type { SwipeStackParamList } from '../../navigation/SwipeStack';

type Route = RouteProp<SwipeStackParamList, 'ProfileDetail'>;
type Nav = NativeStackNavigationProp<SwipeStackParamList, 'ProfileDetail'>;

export function ProfileDetailScreen() {
  const { t, locale, row, isRtl } = useLocale();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<Route>();
  const [card, setCard] = useState<FeedCard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    discoveryApi
      .getProfile(params.userId)
      .then(({ data }) => setCard(data))
      .catch(() => setCard(null))
      .finally(() => setLoading(false));
  }, [params.userId]);

  const confirmReport = () => {
    Alert.alert(t.discovery.reportConfirmTitle, undefined, [
      { text: t.common.cancel, style: 'cancel' },
      {
        text: t.discovery.report,
        style: 'destructive',
        onPress: () => discoveryApi.report(params.userId, 'other'),
      },
    ]);
  };

  const confirmBlock = () => {
    Alert.alert(t.discovery.blockConfirmTitle, t.discovery.blockConfirmBody, [
      { text: t.common.cancel, style: 'cancel' },
      {
        text: t.discovery.block,
        style: 'destructive',
        onPress: async () => {
          await discoveryApi.block(params.userId);
          navigation.goBack();
        },
      },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.pomegranate} />
        </View>
      </SafeAreaView>
    );
  }

  if (!card) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.center}>
          <Body>{t.discovery.loadError}</Body>
        </View>
      </SafeAreaView>
    );
  }

  const photos = card.photos.length > 0 ? card.photos : [];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={[styles.header, { flexDirection: row }]}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.closeButton}>
          <View style={[styles.chevron, isRtl ? styles.chevronLeft : styles.chevronRight]} />
        </Pressable>
        <Title numberOfLines={1} style={styles.headerTitle}>
          {card.firstName} {card.age ?? ''}
        </Title>
        <View style={styles.closeButton} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {photos.map((photo) => (
          <Image
            key={photo.id}
            source={{ uri: resolveMediaUrl(photo.url) }}
            style={styles.photo}
            resizeMode="cover"
          />
        ))}

        {card.prompts.map((prompt) => (
          <View key={prompt.id} style={styles.card}>
            <Caption>{prompt.promptText}</Caption>
            <Title style={styles.answer}>{prompt.answerText}</Title>
          </View>
        ))}

        <View style={styles.card}>
          <Caption>{t.discovery.profileDetail.aboutMe}</Caption>
          <ChipGroup>
            {card.heightCm && <InfoChip text={t.discovery.profileDetail.heightValue.replace('{{cm}}', String(card.heightCm))} />}
            {card.jobTitle && <InfoChip text={card.jobTitle} />}
            {card.workplace && <InfoChip text={card.workplace} />}
            {card.universityName && <InfoChip text={card.universityName} />}
            {(card.neighborhood ?? card.city) && <InfoChip text={card.neighborhood ?? card.city ?? ''} />}
          </ChipGroup>
        </View>

        {card.interests.length > 0 && (
          <View style={styles.card}>
            <Caption>{t.onboarding.interests.title}</Caption>
            <ChipGroup>
              {card.interests.map((i) => (
                <InfoChip key={i} text={i} />
              ))}
            </ChipGroup>
          </View>
        )}

        {card.zodiacSign && (
          <View style={styles.card}>
            <Caption>{t.discovery.astrology.compatibility}</Caption>
            <Title style={styles.answer}>{ZODIAC_FA_LABEL[card.zodiacSign]}</Title>
            {card.compatibilityLabel && <Body>{card.compatibilityLabel}</Body>}
          </View>
        )}

        {card.anthemTrack && (
          <View style={styles.card}>
            <Caption>{t.discovery.music.myAnthem}</Caption>
            <Title style={styles.answer}>{card.anthemTrack.title}</Title>
            <Body>{card.anthemTrack.artist}</Body>
          </View>
        )}

        <View style={[styles.actionsRow, { flexDirection: row }]}>
          <Pressable onPress={confirmReport} style={styles.actionButton}>
            <Caption style={styles.destructiveText}>{t.discovery.report}</Caption>
          </Pressable>
          <Pressable onPress={confirmBlock} style={styles.actionButton}>
            <Caption style={styles.destructiveText}>{t.discovery.block}</Caption>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoChip({ text }: { text: string }) {
  return (
    <View style={styles.infoChip}>
      <Caption>{text}</Caption>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, height: 48 },
  closeButton: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  chevron: { width: 10, height: 10, borderColor: colors.textPrimary, borderBottomWidth: 2, borderLeftWidth: 2 },
  chevronLeft: { transform: [{ rotate: '45deg' }] },
  chevronRight: { transform: [{ rotate: '225deg' }] },
  headerTitle: { flex: 1, textAlign: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scrollContent: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xxl },
  photo: { width: '100%', aspectRatio: 3 / 4, borderRadius: radii.md },
  card: { backgroundColor: colors.surface, borderRadius: radii.md, padding: spacing.md, gap: spacing.sm },
  answer: { fontSize: type.body },
  infoChip: {
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surfaceHigh,
  },
  actionsRow: { justifyContent: 'center', gap: spacing.lg, paddingVertical: spacing.lg },
  actionButton: { padding: spacing.sm },
  destructiveText: { color: colors.danger },
});
