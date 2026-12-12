import { Injectable, Logger } from '@nestjs/common';
import { Entitlement, FREE_ENTITLEMENT } from '@app/shared-types';
import {
  BillingProvider,
  CreateSubscriptionResult,
} from '../billing.interface';

/**
 * Billing provider for diaspora users — wraps RevenueCat, which itself
 * wraps Apple/Google in-app purchases. Not usable by Iran-based
 * Apple/Google accounts (sanctions), which is why ZarinpalProvider exists
 * as a separate rail — see billing-provider.factory.ts.
 *
 * Stub for Phase 0 scaffolding: logs instead of calling the RevenueCat
 * REST API. Wire up the real SDK/webhook handling in Phase 4.
 */
@Injectable()
export class RevenueCatProvider implements BillingProvider {
  readonly name = 'revenuecat';
  private readonly logger = new Logger(RevenueCatProvider.name);

  async createSubscription(
    userId: string,
    planId: string,
  ): Promise<CreateSubscriptionResult> {
    this.logger.log(
      `[stub] creating RevenueCat subscription for user ${userId}, plan ${planId}`,
    );
    return {};
  }

  async cancel(userId: string): Promise<void> {
    this.logger.log(
      `[stub] cancelling RevenueCat subscription for user ${userId}`,
    );
  }

  async getEntitlement(userId: string): Promise<Entitlement> {
    this.logger.log(
      `[stub] fetching RevenueCat entitlement for user ${userId}`,
    );
    return FREE_ENTITLEMENT;
  }

  async handleWebhook(payload: unknown): Promise<void> {
    this.logger.log(
      `[stub] handling RevenueCat webhook: ${JSON.stringify(payload)}`,
    );
  }
}
