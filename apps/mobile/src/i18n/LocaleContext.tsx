import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { defaultLocale, isRtl, resources, type Locale } from '@app/i18n';
import { fontFamilies } from '../theme/tokens';

const STORAGE_KEY = 'delbar.locale';

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (typeof resources)[Locale];
  isRtl: boolean;
  fonts: (typeof fontFamilies)[Locale];
  /** RTL-aware row direction: 'row' normally, flipped for RTL locales. */
  row: 'row' | 'row-reverse';
  textAlign: 'left' | 'right';
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(defaultLocale);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (saved === 'fa' || saved === 'en') setLocaleState(saved);
    });
  }, []);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => undefined);
  };

  const value = useMemo<LocaleContextValue>(() => {
    const rtl = isRtl(locale);
    return {
      locale,
      setLocale,
      t: resources[locale],
      isRtl: rtl,
      fonts: fontFamilies[locale],
      row: rtl ? 'row-reverse' : 'row',
      textAlign: rtl ? 'right' : 'left',
    };
  }, [locale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used within a LocaleProvider');
  return ctx;
}
