import { ageFromBirthDate, birthdayToGregorianDate, gregorianToJalaliDate } from './jalali';

describe('birthdayToGregorianDate', () => {
  it('converts a Jalali date to the correct Gregorian date', () => {
    // 20 Bahman 1377 -> 9 February 1999 (matches the onboarding screenshot's
    // own worked example: "۲۰ بهمن ۱۳۷۷")
    const date = birthdayToGregorianDate({ year: 1377, month: 11, day: 20, calendar: 'jalali' });
    expect(date.getUTCFullYear()).toBe(1999);
    expect(date.getUTCMonth()).toBe(1); // 0-indexed -> February
    expect(date.getUTCDate()).toBe(9);
  });

  it('passes a Gregorian date through unchanged', () => {
    const date = birthdayToGregorianDate({ year: 2000, month: 3, day: 15, calendar: 'gregorian' });
    expect(date.getUTCFullYear()).toBe(2000);
    expect(date.getUTCMonth()).toBe(2);
    expect(date.getUTCDate()).toBe(15);
  });

  it('round-trips Gregorian -> Jalali -> Gregorian', () => {
    const original = new Date(Date.UTC(1999, 1, 9));
    const { jy, jm, jd } = gregorianToJalaliDate(original);
    const roundTripped = birthdayToGregorianDate({ year: jy, month: jm, day: jd, calendar: 'jalali' });
    expect(roundTripped.getTime()).toBe(original.getTime());
  });
});

describe('ageFromBirthDate', () => {
  it('computes age correctly when the birthday has already occurred this year', () => {
    const birth = new Date(Date.UTC(1999, 1, 9));
    const now = new Date(Date.UTC(2026, 11, 12)); // Dec 12, 2026
    expect(ageFromBirthDate(birth, now)).toBe(27);
  });

  it('does not count the birthday until it has actually occurred this year', () => {
    const birth = new Date(Date.UTC(1999, 11, 20)); // Dec 20
    const now = new Date(Date.UTC(2026, 11, 12)); // Dec 12 — 8 days before the birthday
    expect(ageFromBirthDate(birth, now)).toBe(26);
  });

  it('counts the birthday on the exact day it occurs', () => {
    const birth = new Date(Date.UTC(1999, 11, 12));
    const now = new Date(Date.UTC(2026, 11, 12));
    expect(ageFromBirthDate(birth, now)).toBe(27);
  });
});
