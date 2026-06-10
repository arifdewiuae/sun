/**
 * Small deterministic PRNG (mulberry32) + string hash, used to seed the
 * procedural textures so every reload is pixel-identical with no stored assets.
 */

export function mulberry32(seed: number): () => number {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return h;
}

/** Convenience: a PRNG seeded from a string (e.g. a body name). */
export function seededRandom(key: string): () => number {
  return mulberry32(hashString(key));
}
