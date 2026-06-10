import { describe, expect, it } from 'vitest';
import { mulberry32, hashString, seededRandom } from './random';

describe('mulberry32', () => {
  it('is deterministic for a given seed', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    for (let i = 0; i < 100; i++) expect(a()).toBe(b());
  });

  it('produces different sequences for different seeds', () => {
    const a = mulberry32(1);
    const b = mulberry32(2);
    const sequenceA = Array.from({ length: 10 }, a);
    const sequenceB = Array.from({ length: 10 }, b);
    expect(sequenceA).not.toEqual(sequenceB);
  });

  it('stays in [0, 1)', () => {
    const rand = mulberry32(123);
    for (let i = 0; i < 1000; i++) {
      const value = rand();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe('hashString', () => {
  it('is stable and distinguishes the body names we seed with', () => {
    expect(hashString('Mars')).toBe(hashString('Mars'));
    const names = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Sun', 'Moon'];
    expect(new Set(names.map(hashString)).size).toBe(names.length);
  });
});

describe('seededRandom', () => {
  it('keeps procedural textures reproducible: same key, same sequence', () => {
    const a = seededRandom('Jupiter');
    const b = seededRandom('Jupiter');
    for (let i = 0; i < 20; i++) expect(a()).toBe(b());
  });
});
