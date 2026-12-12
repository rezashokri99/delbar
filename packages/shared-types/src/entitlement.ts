export type SubscriptionTier = "free" | "premium";

/**
 * Normalized shape every BillingProvider must map into, regardless of
 * whether the underlying source is RevenueCat (Apple/Google IAP) or
 * Zarinpal (which has no native "subscription" concept and must be backed
 * by our own renewal/expiry state machine). Paywall-gating logic in the
 * app only ever reads this type — it never branches on provider.
 */
export interface Entitlement {
  tier: SubscriptionTier;
  expiresAt: string | null; // ISO 8601, null when tier is "free"
  isActive: boolean;
}

export const FREE_ENTITLEMENT: Entitlement = {
  tier: "free",
  expiresAt: null,
  isActive: false,
};
