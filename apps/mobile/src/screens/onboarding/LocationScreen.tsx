import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as Location from 'expo-location';
import { Screen } from '../../components/Screen';
import { Heading, Body, Caption } from '../../components/Text';
import { TextField } from '../../components/TextField';
import { Button } from '../../components/Button';
import { useLocale } from '../../i18n/LocaleContext';
import { onboardingApi } from '../../api/onboarding';
import { progressFor } from '../../navigation/onboardingRoutes';
import { spacing } from '../../theme/tokens';

export function LocationScreen() {
  const { t } = useLocale();
  const navigation = useNavigation<any>();
  const [city, setCity] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(false);

  async function useCurrentLocation() {
    setLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const position = await Location.getCurrentPositionAsync({});
      setCoords({ lat: position.coords.latitude, lng: position.coords.longitude });
      const [place] = await Location.reverseGeocodeAsync({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
      if (place?.city) setCity(place.city);
    } catch {
      // Permission denied or unavailable (e.g. web/simulator) — manual entry still works.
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
          label={city ? t.onboarding.location.setLocation : t.onboarding.location.useCurrentLocation}
          onPress={city ? handleContinue : useCurrentLocation}
          loading={loading}
        />
      }
    >
      <Heading style={styles.title}>{t.onboarding.location.title}</Heading>
      <Body>{t.onboarding.location.subtitle}</Body>

      <TextField placeholder={t.onboarding.location.placeholder} value={city} onChangeText={setCity} />
      {coords && <Caption>📍 {city}</Caption>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
});
