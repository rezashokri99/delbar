import { Module } from '@nestjs/common';
import { BillingService } from './billing.service';
import { BillingProviderFactory } from './billing-provider.factory';
import { RevenueCatProvider } from './providers/revenuecat.provider';
import { ZarinpalProvider } from './providers/zarinpal.provider';

@Module({
  providers: [
    BillingService,
    BillingProviderFactory,
    RevenueCatProvider,
    ZarinpalProvider,
  ],
  exports: [BillingService],
})
export class BillingModule {}
