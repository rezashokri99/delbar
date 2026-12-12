import jalaali from 'jalaali-js';

/** Accepts either calendar on the birthday step, since the competitor's
 * flow does and it's a meaningfully better UX for Farsi-speaking users who
 * think in Shamsi (Jalali) dates day to day. */
export type BirthdayCalendar = 'jalali' | 'gregorian';

export interface BirthdayInput {
  year: number;
  month: number; // 1-12
  day: number;
  calendar: BirthdayCalendar;
}

/** Always returns a Gregorian Date — the only thing stored in the DB. */
export function birthdayToGregorianDate(input: BirthdayInput): Date {
  if (input.calendar === 'gregorian') {
    return new Date(Date.UTC(input.year, input.month - 1, input.day));
  }
  const { gy, gm, gd } = jalaali.toGregorian(input.year, input.month, input.day);
  return new Date(Date.UTC(gy, gm - 1, gd));
}

export function ageFromBirthDate(birthDate: Date, now: Date = new Date()): number {
  let age = now.getUTCFullYear() - birthDate.getUTCFullYear();
  const hasHadBirthdayThisYear =
    now.getUTCMonth() > birthDate.getUTCMonth() ||
    (now.getUTCMonth() === birthDate.getUTCMonth() && now.getUTCDate() >= birthDate.getUTCDate());
  if (!hasHadBirthdayThisYear) age -= 1;
  return age;
}

export function gregorianToJalaliDate(date: Date): { jy: number; jm: number; jd: number } {
  return jalaali.toJalaali(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

export const MIN_SIGNUP_AGE = 18;
