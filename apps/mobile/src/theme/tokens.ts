/**
 * Delbar design tokens — light theme.
 *
 * Switched from an earlier dark-mode direction after the first look:
 * readability on a phone in daylight matters more than a moody palette,
 * and the competitor's own light theme is in fact easy to read. Kept the
 * same color *story* that made the dark version distinctive rather than
 * reverting to a generic look — pomegranate (انار) and saffron (زعفران),
 * the Yalda-night pairing — just reapplied to a light surface instead of
 * a dark one, with a faint rose warmth in the background (not a flat
 * neutral cream) so it still reads as "this" palette, not a template.
 */
export const colors = {
  background: '#FBF6F2',
  surface: '#FFFFFF',
  surfaceHigh: '#F2E9DD',
  border: '#EADFCF',
  pomegranate: '#B3273A',
  pomegranateDeep: '#7A1526',
  saffron: '#D98B1E',
  saffronLight: '#F2D9AE',
  textPrimary: '#241A1D',
  textSecondary: '#6B5F58',
  textMuted: '#A89C8F',
  danger: '#C0392B',
  success: '#3C7A54',
} as const;

/** Soft, warm-tinted shadows (not flat grey) — kept subtle on purpose:
 * one elevation level for resting cards, one for things that float above
 * them (modals, the active tab pill), so hierarchy reads at a glance
 * instead of every surface getting the same generic card shadow. */
export const shadows = {
  card: {
    shadowColor: '#3A2A1F',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  floating: {
    shadowColor: '#3A2A1F',
    shadowOpacity: 0.16,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radii = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  pill: 999,
} as const;

/** Farsi uses Vazirmatn for everything; English pairs a warm serif display
 * face (Fraunces) with a clean geometric body face (Manrope) — distinct
 * enough to carry personality without defaulting to a single generic
 * sans everywhere. */
export const fontFamilies = {
  fa: {
    display: 'Vazirmatn_700Bold',
    body: 'Vazirmatn_400Regular',
    medium: 'Vazirmatn_500Medium',
  },
  en: {
    display: 'Fraunces_600SemiBold',
    body: 'Manrope_400Regular',
    medium: 'Manrope_500Medium',
  },
} as const;

export const type = {
  display: 32,
  title: 24,
  body: 16,
  caption: 13,
} as const;
