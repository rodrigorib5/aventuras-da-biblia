import { describe, expect, it } from 'vitest';
import { musicSamples } from '../../src/features/episode/music.ts';

describe('musicSamples', () => {
  const rate = 22050;
  const samples = musicSamples(rate);

  it('não é silêncio, não estoura e tem pelo menos 20 s', () => {
    expect(samples.length).toBeGreaterThanOrEqual(20 * rate);
    let peak = 0;
    for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
    expect(peak).toBeGreaterThan(0.1);
    expect(peak).toBeLessThan(1);
  });

  it('a repetição não tem emenda', () => {
    let largest = 0;
    for (let i = 1; i < samples.length; i++) {
      largest = Math.max(largest, Math.abs(samples[i] - samples[i - 1]));
    }
    expect(Math.abs(samples[0] - samples.at(-1)!)).toBeLessThanOrEqual(largest);
  });

  // Uma cauda cortada no fim deixaria o começo em silêncio total.
  it('o que sobra do fim entra no começo', () => {
    const start = samples.subarray(0, rate / 100);
    expect(start.some((sample) => Math.abs(sample) > 0.001)).toBe(true);
  });
});
