/**
 * Normalizes whatever a user typed into the phone field to E.164, assuming
 * Iran (+98) when no country code was entered — matches the country
 * selector currently being IR-only in the UI. Strips spaces/dashes so
 * formatted input ("0912 111 2233") still produces a valid E.164 string
 * for the backend's `^\+[1-9]\d{6,14}$` validation.
 */
export function toE164(rawInput: string): string {
  const digitsOnly = rawInput.replace(/\D/g, '');
  if (rawInput.trim().startsWith('+')) return `+${digitsOnly}`;
  if (digitsOnly.startsWith('0')) return `+98${digitsOnly.slice(1)}`;
  return `+98${digitsOnly}`;
}
