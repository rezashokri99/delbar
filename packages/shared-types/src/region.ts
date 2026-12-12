/**
 * A user's region is resolved once, at signup, from their verified phone
 * country code — never re-derived from IP (VPN use is near-universal among
 * Iran-based users) and never re-evaluated later (a traveling user should
 * not lose access to features tied to their home region).
 */
export type Region = "ir" | "diaspora";

export const OTP_PROVIDER_BY_REGION = {
  ir: "kavenegar",
  diaspora: "firebase-phone-auth",
} as const;

export const BILLING_PROVIDER_BY_REGION = {
  ir: "zarinpal",
  diaspora: "revenuecat",
} as const;

/** E.164 phone number, e.g. "+989121234567" */
export function resolveRegionFromPhone(e164Phone: string): Region {
  return e164Phone.startsWith("+98") ? "ir" : "diaspora";
}
