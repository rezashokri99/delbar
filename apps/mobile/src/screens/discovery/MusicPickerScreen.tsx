import React, { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useLocale } from '../../i18n/LocaleContext';
import { discoveryApi } from '../../api/discovery';
import { Screen } from '../../components/Screen';
import { TextField } from '../../components/TextField';
import { Body, Caption, Title } from '../../components/Text';
import { colors, radii, spacing } from '../../theme/tokens';
import type { DiscoveryStackParamList } from '../../navigation/discoveryTypes';

type Nav = NativeStackNavigationProp<DiscoveryStackParamList, 'MusicPicker'>;

interface SongSearchResult {
  id: string;
  title: string;
  artist: string;
  artworkUrl: string | null;
}

export function MusicPickerScreen() {
  const { t, row } = useLocale();
  const navigation = useNavigation<Nav>();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SongSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);

  const runSearch = async (text: string) => {
    setQuery(text);
    if (!text.trim()) {
      setResults([]);
      return;
    }
    setSearching(true);
    try {
      const { data } = await discoveryApi.searchMusic(text.trim());
      setResults(data);
    } finally {
      setSearching(false);
    }
  };

  const pick = async (track: SongSearchResult) => {
    setSaving(track.id);
    try {
      await discoveryApi.saveAnthem(track.id);
      navigation.goBack();
    } finally {
      setSaving(null);
    }
  };

  return (
    <Screen onBack={() => navigation.goBack()}>
      <Title>{t.discovery.music.pickSong}</Title>
      <TextField
        value={query}
        onChangeText={runSearch}
        placeholder={t.discovery.music.searchPlaceholder}
        autoFocus
      />
      {searching && <ActivityIndicator color={colors.pomegranate} style={styles.spinner} />}
      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          query.trim() && !searching
            ? () => <Caption style={styles.empty}>{t.discovery.music.noResults}</Caption>
            : undefined
        }
        renderItem={({ item }) => (
          <Pressable
            style={[styles.row, { flexDirection: row }]}
            onPress={() => pick(item)}
            disabled={saving === item.id}
          >
            <View style={styles.artwork}>
              <Ionicons name="musical-note" size={20} color={colors.textMuted} />
            </View>
            <View style={styles.info}>
              <Body numberOfLines={1}>{item.title}</Body>
              <Caption numberOfLines={1}>{item.artist}</Caption>
            </View>
            {saving === item.id && <ActivityIndicator color={colors.pomegranate} />}
          </Pressable>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  spinner: { marginVertical: spacing.sm },
  list: { gap: spacing.sm, paddingVertical: spacing.sm },
  empty: { textAlign: 'center', paddingVertical: spacing.lg },
  row: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  artwork: {
    width: 44,
    height: 44,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1 },
});
