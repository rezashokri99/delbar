import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { DiscoveryMode, FeedCard } from '@app/shared-types';
import { useLocale } from '../../i18n/LocaleContext';
import { discoveryApi, duoApi, type DuoSummary } from '../../api/discovery';
import { SwipeDeck, type SwipeDeckHandle } from '../../components/SwipeDeck';
import { FeedCardView } from '../../components/FeedCardView';
import { SwipeActionBar } from '../../components/SwipeActionBar';
import { DiscoveryModeTabs } from '../../components/DiscoveryModeTabs';
import { DuoPanel } from '../../components/DuoPanel';
import { MatchModal } from '../../components/MatchModal';
import { Body, Title } from '../../components/Text';
import { colors, spacing } from '../../theme/tokens';
import type { SwipeStackParamList } from '../../navigation/SwipeStack';

type Nav = NativeStackNavigationProp<SwipeStackParamList, 'SwipeHome'>;

export function SwipeScreen() {
  const { t, row } = useLocale();
  const navigation = useNavigation<Nav>();
  const deckRef = useRef<SwipeDeckHandle>(null);

  const [mode, setMode] = useState<DiscoveryMode>('for_you');
  const [deck, setDeck] = useState<FeedCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [duo, setDuo] = useState<DuoSummary | null>(null);
  const [canRewind, setCanRewind] = useState(false);
  const [matchedCard, setMatchedCard] = useState<FeedCard | null>(null);

  const loadFeed = useCallback(async (nextMode: DiscoveryMode) => {
    setLoading(true);
    setCanRewind(false);
    try {
      if (nextMode === 'double_date') {
        const { data: myDuo } = await duoApi.getMine();
        setDuo(myDuo);
        if (!myDuo || myDuo.status !== 'active') {
          setDeck([]);
          return;
        }
      }
      const { data } = await discoveryApi.getFeed(nextMode);
      setDeck(data);
    } catch {
      setDeck([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeed(mode);
  }, [mode, loadFeed]);

  useFocusEffect(
    useCallback(() => {
      if (mode === 'double_date') loadFeed('double_date');
    }, [mode, loadFeed]),
  );

  const handleSwiped = async (item: FeedCard, action: 'pass' | 'like' | 'superlike') => {
    setDeck((prev) => prev.filter((c) => c.userId !== item.userId));
    setCanRewind(true);
    try {
      const payload = item.duo
        ? { targetDuoId: item.duo.id, action }
        : { targetUserId: item.userId, action };
      const { data } = await discoveryApi.swipe(payload);
      if (data.matched) setMatchedCard(item);
    } catch {
      // Swipe is fire-and-forget from the UI's perspective — the card is
      // already gone from the deck either way; a failed network call just
      // means that one decision doesn't persist, not worth blocking on.
    }
  };

  const handleRewind = async () => {
    if (!canRewind) return;
    const { data } = await discoveryApi.rewind();
    if (data) {
      setDeck((prev) => [data, ...prev]);
      setCanRewind(false);
    }
  };

  const openFilters = () => navigation.navigate('Filters');
  const openMusicPicker = () => navigation.navigate('MusicPicker');
  const openProfileDetail = (card: FeedCard) =>
    navigation.navigate('ProfileDetail', { userId: card.userId, mode });

  const showingDuoPanel = mode === 'double_date' && duo?.status !== 'active';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={[styles.header, { flexDirection: row }]}>
        <DiscoveryModeTabs mode={mode} onChange={setMode} />
        <View style={[styles.headerActions, { flexDirection: row }]}>
          {mode === 'music' && (
            <Pressable onPress={openMusicPicker} accessibilityRole="button" hitSlop={8}>
              <Ionicons name="musical-notes" size={22} color={colors.textPrimary} />
            </Pressable>
          )}
          <Pressable onPress={openFilters} accessibilityRole="button" hitSlop={8}>
            <Ionicons name="options-outline" size={22} color={colors.textPrimary} />
          </Pressable>
          <Pressable
            onPress={() => Alert.alert(t.common.notNow)}
            accessibilityRole="button"
            hitSlop={8}
          >
            <Ionicons name="flash" size={22} color={colors.saffron} />
          </Pressable>
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.pomegranate} />
        </View>
      ) : showingDuoPanel ? (
        <DuoPanel duo={duo} onChanged={() => loadFeed('double_date')} />
      ) : (
        <>
          <View style={styles.deckWrap}>
            <SwipeDeck
              ref={deckRef}
              cards={deck.map((c) => ({ ...c, id: c.userId }))}
              onSwiped={handleSwiped}
              renderCard={(card) => (
                <FeedCardView
                  card={card}
                  mode={mode}
                  onOpenDetail={() => openProfileDetail(card)}
                  onOpenCompatibility={() => openProfileDetail(card)}
                />
              )}
              renderEmpty={() => (
                <View style={styles.center}>
                  <Title style={styles.centerText}>{t.discovery.emptyFeedTitle}</Title>
                  <Body style={styles.centerText}>{t.discovery.emptyFeedBody}</Body>
                </View>
              )}
            />
          </View>
          <SwipeActionBar
            rewindDisabled={!canRewind}
            onRewind={handleRewind}
            onPass={() => deckRef.current?.swipe('pass')}
            onSuperlike={() => deckRef.current?.swipe('superlike')}
            onLike={() => deckRef.current?.swipe('like')}
            onDirectMessage={() => deckRef.current?.swipe('like')}
          />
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md },
  headerActions: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  deckWrap: { flex: 1, padding: spacing.md },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.lg },
  centerText: { textAlign: 'center' },
});
