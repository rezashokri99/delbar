export interface OtpSendResult {
  success: boolean;
  /** Vendor-side identifier for this send attempt, for debugging/support. */
  providerRef?: string;
}

export interface OtpVerifyResult {
  valid: boolean;
}

/**
 * Every SMS/OTP vendor (Kavenegar, Firebase Phone Auth, SMS.ir, ...) must
 * implement this. Business logic (OtpService) only ever talks to this
 * interface — never to a vendor SDK directly — so a new market/provider
 * is a config change, not a call-site change everywhere OTP is used.
 */
export interface OtpProvider {
  readonly name: string;
  send(e164Phone: string, code: string): Promise<OtpSendResult>;
  verify(e164Phone: string, code: string): Promise<OtpVerifyResult>;
}
