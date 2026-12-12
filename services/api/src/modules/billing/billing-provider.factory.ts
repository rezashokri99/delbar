import { Injectable } from '@nestjs/common';
import { Region } from '@app/shared-types';
import { BillingProvider } from './billing.interface';
import { RevenueCatProvider } from './providers/revenuecat.provider';
import { ZarinpalProvider } from './providers/zarinpal.provider';

/**
 * Resolves the correct billing vendor for a user by region. Region comes
 * from the user record (set once at signup from phone country code — see
 * @app/shared-types resolveRegionFromPhone), never from IP or a live
 * lookup, so a traveling user never unexpectedly loses access to a paid
 * subscription and VPN use never misroutes billing.
 */
@Injectable()
export class BillingProviderFactory {
  constructor(
    private readonly revenueCat: RevenueCatProvider,
    private readonly zarinpal: ZarinpalProvider,
  ) {}

  resolve(region: Region): BillingProvider {
    return region === 'ir' ? this.zarinpal : this.revenueCat;
  }
}
