import fa from "./fa.json";
import en from "./en.json";

export const resources = { fa, en } as const;

export type Locale = keyof typeof resources;

export const defaultLocale: Locale = "fa";

export const rtlLocales: Locale[] = ["fa"];

export function isRtl(locale: Locale): boolean {
  return rtlLocales.includes(locale);
}

/** Replaces `{{key}}` placeholders, e.g. interpolate(t.onboarding.birthday.confirmTitle, { age: 27 }) */
export function interpolate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => String(values[key] ?? ''));
}

const FARSI_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

/** Ginger's own screens render numerals as Farsi digits throughout (e.g.
 * "۲۷ ساله", "۱۷۵ سانتی‌متر" — see docs/research/ginger-onboarding-flow.md).
 * Use this before interpolating any number into Farsi copy so a counter
 * doesn't end up as "3/۵" (mixed Latin/Farsi digits in the same string). */
export function localizeNumber(n: number, locale: Locale): string {
  if (locale !== 'fa') return String(n);
  return String(n).replace(/\d/g, (d) => FARSI_DIGITS[Number(d)]);
}
