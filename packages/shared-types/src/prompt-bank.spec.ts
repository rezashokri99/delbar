import { findPromptStem, PROMPT_BANK, VOICE_PROMPT_STEMS } from './prompt-bank';

describe('findPromptStem', () => {
  it('finds a stem from a text category', () => {
    const stem = findPromptStem('am2');
    expect(stem?.en).toContain('never get tired of');
  });

  it('finds a stem from the voice category', () => {
    const stem = findPromptStem('vp1');
    expect(stem?.en).toContain('pronounce my name');
  });

  it('returns undefined for an unknown id', () => {
    expect(findPromptStem('nope')).toBeUndefined();
  });
});

describe('PROMPT_BANK integrity', () => {
  it('has unique stem ids across all categories', () => {
    const allIds = PROMPT_BANK.flatMap((c) => c.stems.map((s) => s.id));
    expect(new Set(allIds).size).toBe(allIds.length);
  });

  it('gives every category at least 3 stems', () => {
    for (const category of PROMPT_BANK) {
      expect(category.stems.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('keeps voice stem ids disjoint from text stem ids', () => {
    const textIds = new Set(PROMPT_BANK.flatMap((c) => c.stems.map((s) => s.id)));
    for (const voiceStem of VOICE_PROMPT_STEMS) {
      expect(textIds.has(voiceStem.id)).toBe(false);
    }
  });
});
