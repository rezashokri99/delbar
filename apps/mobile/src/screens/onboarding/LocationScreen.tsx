import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as Location from 'expo-location';
import { Screen } from '../../components/Screen';
import { Heading, Body, Caption } from '../../components/Text';
import { TextField } from '../../components/TextField';
import { Button } from '../../components/Button';
import { useLocale } from '../../i18n/LocaleContext';
import { onboardingApi, LocationSearchResult } from '../../api/onboarding';
import { progressFor } from '../../navigation/onboardingRoutes';
import { colors, radii, spacing } from '../../theme/tokens';

const SEARCH_DEBOUNCE_MS = 350;

export function LocationScreen() {
  const { t } = useLocale();
  const navigation = useNavigation<any>();
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [results, setResults] = useState<LocationSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(false);
  const requestId = useRef(0);

  useEffect(() => {
    if (coords || query.trim().length < 2) {
      setResults([]);
      return;
    }
    const id = ++requestId.current;
    const handle = setTimeout(async () => {
      setSearching(true);
      try {
        const { data } = await onboardingApi.searchLocations(query.trim());
        if (requestId.current === id) setResults(data);
      } catch {
        if (requestId.current === id) setResults([]);
      } finally {
        if (requestId.current === id) setSearching(false);
      }
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(handle);
  }, [query, coords]);

  function selectResult(result: LocationSearchResult) {
    setCoords({ lat: result.latitude, lng: result.longitude });
    setCity(result.city);
    setQuery(result.city);
    setResults([]);
  }

  function clearSelection() {
    setCoords(null);
    setCity('');
  }

  async function useCurrentLocation() {
    setLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const position = await Location.getCurrentPositionAsync({});
      const [place] = await Location.reverseGeocodeAsync({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
      const resolvedCity = place?.city ?? '';
      setCoords({ lat: position.coords.latitude, lng: position.coords.longitude });
      setCity(resolvedCity);
      setQuery(resolvedCity);
    } catch {
      // Permission denied or unavailable (e.g. web/simulator) — manual search still works.
    } finally {
      setLoading(false);
    }
  }

  async function handleContinue() {
    setLoading(true);
    try {
      await onboardingApi.saveLocation(city.trim(), undefined, coords?.lat, coords?.lng);
      navigation.navigate('Gender');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen
      progress={progressFor('location')}
      onBack={() => navigation.goBack()}
      footer={
        <Button
          label={coords ? t.onboarding.location.setLocation : t.onboarding.location.useCurrentLocation}
          onPress={coords ? handleContinue : useCurrentLocation}
          loading={loading}
        />
      }
    >
      <Heading style={styles.title}>{t.onboarding.location.title}</Heading>
      <Body>{t.onboarding.location.subtitle}</Body>

      <TextField
        placeholder={t.onboarding.location.placeholder}
        value={query}
        onChangeText={(v) => {
          setQuery(v);
          if (coords) clearSelection();
        }}
      />

      {coords ? (
        <Caption>📍 {city}</Caption>
      ) : (
        <>
          {searching && <Caption>{t.common.loading}</Caption>}
          {!searching && query.trim().length >= 2 && results.length === 0 && (
            <Caption>{t.onboarding.location.noResults}</Caption>
          )}
          {results.length > 0 && (
            <View style={styles.resultsList}>
              {results.map((r, i) => (
                <Pressable
                  key={`${r.latitude}-${r.longitude}-${i}`}
                  style={styles.resultRow}
                  onPress={() => selectResult(r)}
                >
                  <Body numberOfLines={2}>{r.label}</Body>
                </Pressable>
              ))}
            </View>
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
  resultsList: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    overflow: 'hidden',
  },
  resultRow: {
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceHigh,
  },
});
