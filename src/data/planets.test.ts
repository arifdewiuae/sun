import { describe, expect, it } from 'vitest';
import { PLANETS, SUN, MOON, GALACTIC } from './planets';

describe('planet data integrity', () => {
  it('contains all 8 planets in order of distance from the Sun', () => {
    expect(PLANETS.map((p) => p.name)).toEqual([
      'Mercury',
      'Venus',
      'Earth',
      'Mars',
      'Jupiter',
      'Saturn',
      'Uranus',
      'Neptune',
    ]);
    for (let i = 1; i < PLANETS.length; i++) {
      expect(PLANETS[i].semiMajorAxisAU).toBeGreaterThan(PLANETS[i - 1].semiMajorAxisAU);
      expect(PLANETS[i].sceneOrbit).toBeGreaterThan(PLANETS[i - 1].sceneOrbit);
      expect(PLANETS[i].orbitalPeriodDays).toBeGreaterThan(PLANETS[i - 1].orbitalPeriodDays);
    }
  });

  it('has physically valid orbital elements', () => {
    for (const p of PLANETS) {
      expect(p.eccentricity).toBeGreaterThanOrEqual(0);
      expect(p.eccentricity).toBeLessThan(1);
      expect(p.orbitalPeriodDays).toBeGreaterThan(0);
      expect(p.rotationPeriodHours).not.toBe(0);
      expect(p.radiusKm).toBeGreaterThan(0);
      expect(p.sceneRadius).toBeGreaterThan(0);
    }
  });

  it('roughly follows Kepler’s third law in the real data (T² ∝ a³)', () => {
    for (const p of PLANETS) {
      const years = p.orbitalPeriodDays / 365.25;
      const ratio = years ** 2 / p.semiMajorAxisAU ** 3;
      expect(ratio).toBeGreaterThan(0.98);
      expect(ratio).toBeLessThan(1.02);
    }
  });

  it('encodes the famous retrograde rotations', () => {
    const venus = PLANETS.find((p) => p.name === 'Venus')!;
    const uranus = PLANETS.find((p) => p.name === 'Uranus')!;
    expect(venus.rotationPeriodHours).toBeLessThan(0);
    expect(uranus.rotationPeriodHours).toBeLessThan(0);
    expect(uranus.axialTiltDeg).toBeGreaterThan(90);
  });

  it('gives every body display facts and colors', () => {
    for (const body of [...PLANETS, SUN, MOON, GALACTIC]) {
      expect(body.facts.length).toBeGreaterThanOrEqual(3);
    }
    for (const p of PLANETS) {
      expect(p.color).toMatch(/^#[0-9a-f]{6}$/i);
      expect(p.accentColor).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it('attaches rings to Saturn and a moon to Earth', () => {
    expect(PLANETS.find((p) => p.name === 'Saturn')?.rings).toBeDefined();
    expect(PLANETS.find((p) => p.name === 'Earth')?.moon).toBeDefined();
  });
});
