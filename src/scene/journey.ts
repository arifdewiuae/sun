import * as THREE from 'three';
import { SUN } from '../data/planets';
import type { PlanetObject } from './planet';
import { orbitalPosition } from './orbits';
import { Trail } from './trails';

/**
 * The "journey through space" mode: the whole solar system drifts toward the
 * solar apex while every body leaves a fading helical trail behind it.
 *
 * Trails are sampled analytically at fixed simulated-day intervals (not per
 * rendered frame), so the spirals stay smooth at any time-acceleration.
 */

/** Direction of the Sun's travel — steeply inclined (~60°) to the ecliptic, like the real solar apex. */
const DIRECTION = new THREE.Vector3(0.5, 0.87, 0).normalize();
/** Scene units per simulated day. Exaggerated: at true proportions the helix would look like a straight line. */
const DRIFT_PER_DAY = 0.08;
/** Points per trail — short enough to vanish quickly, long enough to read as a spiral. */
const TRAIL_POINTS = 220;
const SUN_SAMPLE_DAYS = 4;
/** Cap on catch-up samples per body per frame; beyond this the trail skips ahead. */
const MAX_CATCHUP_STEPS = 300;

export class Journey {
  readonly direction = DIRECTION;
  readonly driftPerDay = DRIFT_PER_DAY;
  enabled = false;

  private startDay = 0;
  private sunLastSample = 0;
  private readonly system: THREE.Group;
  private readonly planets: PlanetObject[];
  private readonly sunTrail: Trail;
  private readonly planetTrails: Trail[];
  /** Per-planet sample interval (days): fine for fast inner orbits, capped so outer trails stay short. */
  private readonly sampleDays: number[];
  private readonly lastSamples: number[];
  private readonly point = new THREE.Vector3();
  private readonly drift = new THREE.Vector3();

  constructor(scene: THREE.Scene, system: THREE.Group, planets: PlanetObject[]) {
    this.system = system;
    this.planets = planets;
    this.sunTrail = new Trail(SUN.color, TRAIL_POINTS);
    this.planetTrails = planets.map((p) => new Trail(p.data.color, TRAIL_POINTS));
    this.sampleDays = planets.map((p) => THREE.MathUtils.clamp(p.data.orbitalPeriodDays / 140, 0.5, 4));
    this.lastSamples = planets.map(() => 0);
    for (const trail of this.trails()) scene.add(trail.line);
  }

  /** Where the solar system barycenter sits at a given simulation day. */
  positionAt(day: number, out: THREE.Vector3): THREE.Vector3 {
    return out.copy(DIRECTION).multiplyScalar((day - this.startDay) * DRIFT_PER_DAY);
  }

  setEnabled(enabled: boolean, simDays: number) {
    this.enabled = enabled;
    for (const trail of this.trails()) {
      trail.clear();
      trail.line.visible = enabled;
    }
    if (enabled) {
      this.startDay = simDays;
      this.sunLastSample = simDays;
      this.lastSamples.fill(simDays);
    } else {
      this.system.position.set(0, 0, 0);
    }
  }

  update(simDays: number) {
    if (!this.enabled) return;
    this.positionAt(simDays, this.system.position);

    while (simDays - this.sunLastSample >= SUN_SAMPLE_DAYS) {
      this.sunLastSample += SUN_SAMPLE_DAYS;
      this.sunTrail.push(this.positionAt(this.sunLastSample, this.point));
    }

    this.planets.forEach((planet, i) => {
      const interval = this.sampleDays[i];
      let steps = 0;
      while (simDays - this.lastSamples[i] >= interval && steps++ < MAX_CATCHUP_STEPS) {
        this.lastSamples[i] += interval;
        orbitalPosition(planet.data, this.lastSamples[i], this.point);
        this.planetTrails[i].push(this.point.add(this.positionAt(this.lastSamples[i], this.drift)));
      }
      if (steps >= MAX_CATCHUP_STEPS) this.lastSamples[i] = simDays;
    });
  }

  private *trails(): Generator<Trail> {
    yield this.sunTrail;
    yield* this.planetTrails;
  }
}
