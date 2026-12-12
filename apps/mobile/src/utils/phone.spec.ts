import { toE164 } from './phone';

describe('toE164', () => {
  it('converts a local 0-prefixed number to +98', () => {
    expect(toE164('09121112233')).toBe('+989121112233');
  });

  it('strips spaces and dashes before converting', () => {
    expect(toE164('0912 111 2233')).toBe('+989121112233');
    expect(toE164('0912-111-2233')).toBe('+989121112233');
  });

  it('passes through an already-international number unchanged in digits', () => {
    expect(toE164('+989121112233')).toBe('+989121112233');
  });

  it('assumes +98 for a number with no leading 0 and no +', () => {
    expect(toE164('9121112233')).toBe('+989121112233');
  });
});
