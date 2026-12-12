import { Injectable, Logger } from '@nestjs/common';
import { Entitlement, FREE_ENTITLEMENT } from '@app/shared-types';
import {
  BillingProvider,
  CreateSubscriptionResult,
} from '../billing.interface';

/**
 * Billing provider for Iran-based users. Zarinpal (like most Iranian
 * gateways) is a one-shot payment rail with no native "subscription"
 * concept — unlike the RevenueCat path, this provider is responsible for
 * its own renewal/expiry state machine (track subscriptionEnd, run a daily
 * job to prompt renewal/re-bill). That bookkeeping is real backend work
 * that must not be underestimated when scoping Phase 4.
 *
 * Stub for Phase 0 scaffolding: logs instead of calling the Zarinpal REST
 * API and does not yet implement the renewal state machine.
 */
@Injectable()
export class ZarinpalProvider implements BillingProvider {
  readonly name = 'zarinpal';
  private readonly logger = new Logger(ZarinpalProvider.name);

  async createSubscription(
    userId: string,
    planId: string,
  ): Promise<CreateSubscriptionResult> {
    this.logger.log(
      `[stub] starting Zarinpal payment for user ${userId}, plan ${planId}`,
    );
    return { redirectUrl: 'https://sandbox.zarinpal.com/pg/StartPay/stub' };
  }

  async cancel(userId: string): Promise<void> {
    this.logger.log(
      `[stub] cancelling Zarinpal-backed subscription for user ${userId}`,
    );
  }

  async getEntitlement(userId: string): Promise<Entitlement> {
    this.logger.log(
      `[stub] fetching internally-tracked entitlement for user ${userId}`,
    );
    return FREE_ENTITLEMENT;
  }

  async handleWebhook(payload: unknown): Promise<void> {
    this.logger.log(
      `[stub] handling Zarinpal callback: ${JSON.stringify(payload)}`,
    );
  }
}
