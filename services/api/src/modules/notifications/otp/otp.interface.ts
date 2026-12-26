export interface OtpSendResult {
  success: boolean;
  /** Vendor-side identifier for this send attempt, for debugging/support. */
  providerRef?: string;
  /**
   * Set ONLY when no real vendor is configured and the code was printed to
   * the server console instead of actually sent. AuthService forwards this
   * straight into the API response so the client can show/auto-fill it —
   * a deliberate, temporary convenience while no SMS vendor is wired up.
   * A provider with a real `client` must never set this.
   */
  devCode?: string;
}

/**
 * Every SMS/OTP vendor (Kavenegar, Firebase Phone Auth, SMS.ir, ...) must
 * implement this. Business logic (OtpService) only ever talks to this
 * interface — never to a vendor SDK directly — so a new market/provider
 * is a config change, not a call-site change everywhere OTP is used.
 *
 * Only `send` is needed: code verification is always a local comparison
 * against OtpCodeStore (Redis), never a round-trip back to the vendor —
 * same split used in this user's garajivo project (OtpSender there is
 * send-only too).
 */
export interface OtpProvider {
  readonly name: string;
  send(e164Phone: string, code: string): Promise<OtpSendResult>;
}
