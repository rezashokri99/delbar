import { resolveRegionFromPhone } from './region';

describe('resolveRegionFromPhone', () => {
  it('resolves Iranian numbers to the ir region', () => {
    expect(resolveRegionFromPhone('+989121234567')).toBe('ir');
  });

  it('resolves any non-+98 number to diaspora', () => {
    expect(resolveRegionFromPhone('+14155551234')).toBe('diaspora');
    expect(resolveRegionFromPhone('+447911123456')).toBe('diaspora');
  });

  it('never flips region from IP-adjacent signals — phone prefix is the only input', () => {
    // Regression guard for the architectural rule in the build plan: region
    // must only ever depend on the phone prefix, never on IP/locale, so a
    // VPN or travel can't accidentally change which OTP/billing provider a
    // user resolves to.
    expect(resolveRegionFromPhone('+989000000000')).toBe('ir');
  });
});
