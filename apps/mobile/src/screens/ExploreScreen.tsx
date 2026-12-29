import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { FeedCard } from '@app/shared-types';
import { interpolate, localizeNumber } from '@app/i18n';
import { useLocale } from '../i18n/LocaleContext';
import { discoveryApi } from '../api/discovery';
import { FeedCardView } from '../components/FeedCardView';
import { MatchModal } from '../components/MatchModal';
import { Button } from '../components/Button';
import { Body, Heading, Title } from '../components/Text';
import { colors, radii, spacing } from '../theme/tokens';
import type { DiscoveryStackParamList } from '../navigation/discoveryTypes';

type Nav = NativeStackNavigationProp<DiscoveryStackParamList, 'ExploreHome'>;

export function ExploreScreen() {
  const { t, row, locale } = useLocale();
  const navigation = useNavigation<Nav>();

  const [cards, setCards] = useState<FeedCard[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [roses, setRoses] = useState(0);
  const [nextFreeRoseAt, setNextFreeRoseAt] = useState<string | null>(null);
  const [matchedCard, setMatchedCard] = useState<FeedCard | null>(null);
  const [showOutOfRoses, setShowOutOfRoses] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      Promise.all([discoveryApi.getStandouts(), discoveryApi.getRoseBalance()])
        .then(([feed, balance]) => {
          setCards(feed.data);
          setIndex(0);
          setRoses(balance.data.remaining);
          setNextFreeRoseAt(balance.data.nextFreeRoseAt);
        })
        .finally(() => setLoading(false));
    }, []),
  );

  const current = cards[index] ?? null;

  function advance() {
    setIndex((i) => i + 1);
  }

  async function handleSendRose() {
    if (!current || sending) return;
    setSending(true);
    try {
      const { data } = await discoveryApi.sendRose(current.userId);
      setRoses(data.remaining);
      setNextFreeRoseAt(data.nextFreeRoseAt);
      if (!data.sent) {
        setShowOutOfRoses(true);
        return;
      }
      if (data.matched) setMatchedCard(current);
      advance();
    } finally {
      setSending(false);
    }
  }

  const daysUntilNextRose = nextFreeRoseAt
    ? Math.max(1, Math.ceil((new Date(nextFreeRoseAt).getTime() - Date.now()) / (24 * 60 * 60 * 1000)))
    : 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={[styles.header, { flexDirection: row }]}>
        <Title>{t.discovery.standouts.title}</Title>
        <View style={[styles.roseBadge, { flexDirection: row }]}>
          <Ionicons name="flower" size={16} color={colors.saffron} />
          <Body style={styles.roseCount}>
            {interpolate(t.discovery.standouts.rosesRemaining, { count: localizeNumber(roses, locale) })}
          </Body>
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.pomegranate} />
        </View>
      ) : !current ? (
        <View style={styles.center}>
          <Title style={styles.centerText}>{t.discovery.standouts.emptyTitle}</Title>
          <Body style={styles.centerText}>{t.discovery.standouts.emptyBody}</Body>
        </View>
      ) : (
        <>
          <View style={styles.cardWrap}>
            <FeedCardView
              card={current}
              onOpenDetail={() => navigation.navigate('ProfileDetail', { userId: current.userId })}
            />
          </View>
          <View style={[styles.actions, { flexDirection: row }]}>
            <Pressable
              style={[styles.actionButton, styles.skipButton]}
              onPress={advance}
              accessibilityRole="button"
              accessibilityLabel={t.discovery.standouts.skip}
            >
              <Ionicons name="close" size={28} color={colors.danger} />
            </Pressable>
            <Pressable
              style={[styles.actionButton, styles.roseButton]}
              onPress={handleSendRose}
              disabled={sending}
              accessibilityRole="button"
              accessibilityLabel={t.discovery.standouts.sendRose}
            >
              <Ionicons name="flower" size={28} color={colors.saffron} />
            </Pressable>
          </View>
        </>
      )}

      <MatchModal
        visible={!!matchedCard}
        matchedName={matchedCard?.firstName ?? null}
        onKeepSwiping={() => setMatchedCard(null)}
        onSendMessage={() => {
          setMatchedCard(null);
          Alert.alert(t.common.somethingWentWrong, t.discovery.sendMessage);
        }}
      />

      <Modal visible={showOutOfRoses} transparent animationType="fade" onRequestClose={() => setShowOutOfRoses(false)}>
        <View style={styles.backdrop}>
          <View style={styles.paywallCard}>
            <Ionicons name="flower" size={40} color={colors.saffron} />
            <Heading style={styles.centerText}>{t.discovery.standouts.outOfRosesTitle}</Heading>
            <Body style={styles.centerText}>
              {interpolate(t.discovery.standouts.outOfRosesBody, {
                days: localizeNumber(daysUntilNextRose, locale),
              })}
            </Body>
            <Button
              label={t.discovery.standouts.buyRoses}
              onPress={() => Alert.alert(t.discovery.standouts.comingSoonNote)}
            />
            <Button label={t.common.notNow} variant="secondary" onPress={() => setShowOutOfRoses(false)} />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  roseBadge: {
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  roseCount: { color: colors.textPrimary, fontWeight: '600' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.lg },
  centerText: { textAlign: 'center' },
  cardWrap: { flex: 1, padding: spacing.md, borderRadius: radii.lg, overflow: 'hidden' },
  actions: { alignItems: 'center', justifyContent: 'center', gap: spacing.xl, paddingVertical: spacing.md },
  actionButton: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  skipButton: {},
  roseButton: {},
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(36,26,29,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  paywallCard: {
    backgroundColor: colors.background,
    borderRadius: 24,
    padding: spacing.xl,
    width: '100%',
    gap: spacing.md,
    alignItems: 'center',
  },
});
