import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { solveKepler, orbitalPosition } from './orbits';
import { PLANETS } from '../data/planets';

const earth = PLANETS.find((p) => p.name === 'Earth')!;
const mercury = PLANETS.find((p) => p.name === 'Mercury')!;

describe('solveKepler', () => {
  it('satisfies Kepler’s equation M = E − e·sin(E) across the orbit', () => {
    for (const e of [0, 0.0167, 0.2056]) {
      for (let i = 0; i <= 12; i++) {
        const M = (i / 12) * 2 * Math.PI;
        const E = solveKepler(M, e);
        expect(E - e * Math.sin(E)).toBeCloseTo(M, 8);
      }
    }
  });

  it('reduces to E = M for a circular orbit', () => {
    expect(solveKepler(1.234, 0)).toBeCloseTo(1.234, 12);
  });
});

describe('orbitalPosition', () => {
  it('returns to the same point after exactly one period', () => {
    const start = orbitalPosition(earth, 0, new THREE.Vector3());
    const afterOneYear = orbitalPosition(earth, earth.orbitalPeriodDays, new THREE.Vector3());
    expect(afterOneYear.distanceTo(start)).toBeLessThan(1e-6);
  });

  it('is on the opposite side of the Sun after half a period', () => {
    const start = orbitalPosition(earth, 0, new THREE.Vector3());
    const half = orbitalPosition(earth, earth.orbitalPeriodDays / 2, new THREE.Vector3());
    // For Earth's near-circular orbit the two points are nearly antipodal
    const dot = start.clone().normalize().dot(half.clone().normalize());
    expect(dot).toBeLessThan(-0.99);
  });

  it('respects perihelion and aphelion distances a(1∓e)', () => {
    const a = mercury.sceneOrbit;
    const e = mercury.eccentricity;
    let min = Infinity;
    let max = 0;
    const point = new THREE.Vector3();
    for (let day = 0; day < mercury.orbitalPeriodDays; day += 0.25) {
      const r = orbitalPosition(mercury, day, point).length();
      min = Math.min(min, r);
      max = Math.max(max, r);
    }
    expect(min).toBeCloseTo(a * (1 - e), 2);
    expect(max).toBeCloseTo(a * (1 + e), 2);
  });

  it('keeps an uninclined orbit (Earth) in the ecliptic plane', () => {
    const point = new THREE.Vector3();
    for (let day = 0; day < earth.orbitalPeriodDays; day += 30) {
      expect(Math.abs(orbitalPosition(earth, day, point).y)).toBeLessThan(1e-9);
    }
  });

  it('tilts an inclined orbit (Mercury, 7°) out of the ecliptic', () => {
    const point = new THREE.Vector3();
    let maxY = 0;
    for (let day = 0; day < mercury.orbitalPeriodDays; day += 1) {
      maxY = Math.max(maxY, Math.abs(orbitalPosition(mercury, day, point).y));
    }
    const expected = mercury.sceneOrbit * Math.sin(THREE.MathUtils.degToRad(mercury.inclinationDeg));
    expect(maxY).toBeGreaterThan(expected * 0.9);
  });

  it('completes ~4 Mercury orbits per Earth year (relative speeds are real)', () => {
    expect(earth.orbitalPeriodDays / mercury.orbitalPeriodDays).toBeCloseTo(4.15, 1);
  });
});
