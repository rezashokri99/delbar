import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { Interstitial } from '../../components/Interstitial';
import { useLocale } from '../../i18n/LocaleContext';

function makeInterstitial(titleKey: 'glimpse1Title' | 'glimpse2Title' | 'connectTitle' | 'nextDetailsTitle' | 'photosIntroTitle', nextRoute: string) {
  return function InterstitialScreen() {
    const { t } = useLocale();
    const navigation = useNavigation<any>();
    return (
      <Interstitial
        title={t.interstitial[titleKey]}
        onContinue={() => navigation.navigate(nextRoute)}
      />
    );
  };
}

export const Glimpse1Screen = makeInterstitial('glimpse1Title', 'Glimpse2');
export const Glimpse2Screen = makeInterstitial('glimpse2Title', 'Name');
export const ConnectScreen = makeInterstitial('connectTitle', 'Notifications');
export const NextDetailsScreen = makeInterstitial('nextDetailsTitle', 'Education');
export const PhotosIntroScreen = makeInterstitial('photosIntroTitle', 'Photos');
