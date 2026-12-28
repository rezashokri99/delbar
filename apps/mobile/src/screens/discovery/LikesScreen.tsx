import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { FeedCard } from '@app/shared-types';
import { useLocale } from '../../i18n/LocaleContext';
import { resolveMediaUrl } from '../../api/client';
import { discoveryApi } from '../../api/discovery';
import { Body, Title } from '../../components/Text';
import { colors, radii, spacing } from '../../theme/tokens';
import type { DiscoveryStackParamList } from '../../navigation/discoveryTypes';

type Nav = NativeStackNavigationProp<DiscoveryStackParamList, 'LikesHome'>;

export function LikesScreen() {
  const { t } = useLocale();
  const navigation = useNavigation<Nav>();
  const [likes, setLikes] = useState<FeedCard[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      discoveryApi
        .getLikes()
        .then(({ data }) => setLikes(data))
        .finally(() => setLoading(false));
    }, []),
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Title>{t.nav.likes}</Title>
      </View>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.pomegranate} />
        </View>
      ) : likes.length === 0 ? (
        <View style={styles.center}>
          <Body style={styles.centerText}>{t.discovery.emptyFeedTitle}</Body>
        </View>
      ) : (
        <FlatList
          data={likes}
          keyExtractor={(item) => item.userId}
          numColumns={2}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.column}
          renderItem={({ item }) => (
            <Pressable
              style={styles.tile}
              onPress={() => navigation.navigate('ProfileDetail', { userId: item.userId })}
            >
              {item.photos[0] ? (
                <Image source={{ uri: resolveMediaUrl(item.photos[0].url) }} style={styles.photo} />
              ) : (
                <View style={[styles.photo, styles.photoPlaceholder]} />
              )}
              <View style={styles.nameTag}>
                <Body style={styles.nameText}>
                  {item.firstName}
                  {item.age != null ? `, ${item.age}` : ''}
                </Body>
              </View>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  centerText: { textAlign: 'center' },
  grid: { padding: spacing.sm },
  column: { gap: spacing.sm },
  tile: { flex: 1, aspectRatio: 3 / 4, borderRadius: radii.md, overflow: 'hidden', marginBottom: spacing.sm },
  photo: { width: '100%', height: '100%' },
  photoPlaceholder: { backgroundColor: colors.surfaceHigh },
  nameTag: { position: 'absolute', bottom: spacing.sm, left: spacing.sm },
  nameText: { color: '#FFFFFF', fontWeight: '700' },
});
