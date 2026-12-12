/**
 * Delbar design tokens.
 *
 * Direction deliberately chosen to avoid the two most common "AI dating
 * app" defaults — cream+terracotta, and near-black+single neon accent.
 * Instead: a deep indigo night (not pure black) paired with two warm,
 * culturally-grounded accents — pomegranate (انار, a recurring symbol in
 * Persian poetry and the Yalda-night tradition of togetherness) and
 * saffron (زعفران). Two coordinated warm accents read as considered
 * rather than a single arbitrary "brand color."
 */
export const colors = {
  night: '#18121F',
  nightRaised: '#241A2E',
  nightRaisedHigh: '#2E2239',
  pomegranate: '#B3273A',
  pomegranateDeep: '#7A1526',
  saffron: '#E8A33D',
  ivory: '#F3ECE0',
  ivoryDim: '#B8AFC2',
  ivoryFaint: '#8A8096',
  danger: '#D9534F',
  success: '#4C9A6A',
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
