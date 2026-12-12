import { Injectable } from '@nestjs/common';
import { Entitlement, Region } from '@app/shared-types';
import { BillingProviderFactory } from './billing-provider.factory';
import { CreateSubscriptionResult } from './billing.interface';

/**
 * The only entry point the rest of the app (paywall, subscription
 * endpoints) should use for billing. Never import a provider or the
 * factory directly from outside this module.
 */
@Injectable()
export class BillingService {
  constructor(private readonly providerFactory: BillingProviderFactory) {}

  async createSubscription(
    userId: string,
    region: Region,
    planId: string,
  ): Promise<CreateSubscriptionResult> {
    return this.providerFactory
      .resolve(region)
      .createSubscription(userId, planId);
  }

  async cancel(userId: string, region: Region): Promise<void> {
    return this.providerFactory.resolve(region).cancel(userId);
  }

  async getEntitlement(userId: string, region: Region): Promise<Entitlement> {
    return this.providerFactory.resolve(region).getEntitlement(userId);
  }
}
