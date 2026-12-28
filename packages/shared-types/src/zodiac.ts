/**
 * Western (tropical) zodiac — matches the sign system shown in the
 * competitor's Astrology mode ("بهمنی و مهری"-style Farsi sign names).
 * Computed from birthDate at read time; never stored, so changing the
 * compatibility rules later needs no backfill.
 */
export const ZODIAC_SIGNS = [
  "aries",
  "taurus",
  "gemini",
  "cancer",
  "leo",
  "virgo",
  "libra",
  "scorpio",
  "sagittarius",
  "capricorn",
  "aquarius",
  "pisces",
] as const;

export type ZodiacSign = (typeof ZODIAC_SIGNS)[number];

/** [sign, last month-day the sign ends on (inclusive, in "MM-DD")] pairs,
 * walked in order; a date before the first cutoff is Capricorn (wraps
 * from the previous year). */
const SIGN_CUTOFFS: Array<[ZodiacSign, string]> = [
  ["capricorn", "01-19"],
  ["aquarius", "02-18"],
  ["pisces", "03-20"],
  ["aries", "04-19"],
  ["taurus", "05-20"],
  ["gemini", "06-20"],
  ["cancer", "07-22"],
  ["leo", "08-22"],
  ["virgo", "09-22"],
  ["libra", "10-22"],
  ["scorpio", "11-21"],
  ["sagittarius", "12-21"],
  ["capricorn", "12-31"],
];

export function zodiacSignFromBirthDate(birthDate: Date): ZodiacSign {
  const month = birthDate.getUTCMonth() + 1;
  const day = birthDate.getUTCDate();
  const key = `${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  for (const [sign, cutoff] of SIGN_CUTOFFS) {
    if (key <= cutoff) return sign;
  }
  return "capricorn";
}

export const ZODIAC_ELEMENT: Record<ZodiacSign, "fire" | "earth" | "air" | "water"> = {
  aries: "fire",
  leo: "fire",
  sagittarius: "fire",
  taurus: "earth",
  virgo: "earth",
  capricorn: "earth",
  gemini: "air",
  libra: "air",
  aquarius: "air",
  cancer: "water",
  scorpio: "water",
  pisces: "water",
};

export type CompatibilityTier = "great" | "good" | "challenging";

const SAME_ELEMENT_TIER: CompatibilityTier = "great";
/** Fire-air and earth-water are the classic complementary pairs; the rest
 * are the harder "challenging" combinations — a deliberately simple,
 * well-known model rather than a full synastry engine. */
const COMPLEMENTARY_ELEMENTS: Record<string, CompatibilityTier> = {
  "fire-air": "good",
  "air-fire": "good",
  "earth-water": "good",
  "water-earth": "good",
};

export function zodiacCompatibility(a: ZodiacSign, b: ZodiacSign): CompatibilityTier {
  if (a === b) return SAME_ELEMENT_TIER;
  const elA = ZODIAC_ELEMENT[a];
  const elB = ZODIAC_ELEMENT[b];
  if (elA === elB) return SAME_ELEMENT_TIER;
  return COMPLEMENTARY_ELEMENTS[`${elA}-${elB}`] ?? "challenging";
}

export const ZODIAC_FA_LABEL: Record<ZodiacSign, string> = {
  aries: "فروردین",
  taurus: "اردیبهشت",
  gemini: "خرداد",
  cancer: "تیر",
  leo: "مرداد",
  virgo: "شهریور",
  libra: "مهر",
  scorpio: "آبان",
  sagittarius: "آذر",
  capricorn: "دی",
  aquarius: "بهمن",
  pisces: "اسفند",
};

const TIER_BLURB_FA: Record<CompatibilityTier, string> = {
  great: "یه هماهنگی طبیعی و قوی بین شما دو نفره.",
  good: "ترکیب خوبی هستید — تفاوت‌هاتون می‌تونه مکمل هم باشه.",
  challenging: "سازگاری چالش‌برانگیزتره، ولی خیلی‌ها دقیقاً همین‌جوری عاشق شدن.",
};

export function compatibilityBlurbFa(a: ZodiacSign, b: ZodiacSign): string {
  const tier = zodiacCompatibility(a, b);
  return `${ZODIAC_FA_LABEL[a]} و ${ZODIAC_FA_LABEL[b]} • ${TIER_BLURB_FA[tier]}`;
}
