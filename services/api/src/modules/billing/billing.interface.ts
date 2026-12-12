import { Entitlement } from '@app/shared-types';

export interface CreateSubscriptionResult {
  /** Where to send the user to complete payment (checkout URL, deep link, etc). */
  redirectUrl?: string;
}

/**
 * Every billing vendor (RevenueCat for Apple/Google IAP, Zarinpal for
 * direct bank-gateway payments) must implement this. getEntitlement()
 * always returns the same normalized shape regardless of source — Zarinpal
 * has no native "subscription" concept, so ZarinpalProvider is responsible
 * for its own renewal/expiry state machine rather than getting that for
 * free the way the RevenueCat path does.
 */
export interface BillingProvider {
  readonly name: string;
  createSubscription(
    userId: string,
    planId: string,
  ): Promise<CreateSubscriptionResult>;
  cancel(userId: string): Promise<void>;
  getEntitlement(userId: string): Promise<Entitlement>;
  handleWebhook(payload: unknown): Promise<void>;
}
