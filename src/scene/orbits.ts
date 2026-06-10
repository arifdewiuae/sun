import * as THREE from 'three';
import type { BodyData } from '../data/planets';

// Positions bodies on their (scaled) elliptical orbits via Kepler's equation.
// Orbits use real eccentricity, period and inclination; sizes/distances are compressed.

/** Newton iterations — plenty for solar-system eccentricities (max ~0.21, Mercury). */
const KEPLER_ITERATIONS = 6;
const ORBIT_LINE_SEGMENTS = 256;
const ORBIT_LINE_STYLE = { color: 0x4a5a7a, opacity: 0.4 };

/** Solve Kepler's equation M = E − e·sin(E) for the eccentric anomaly E. */
export function solveKepler(meanAnomaly: number, eccentricity: number): number {
  let E = meanAnomaly;
  for (let i = 0; i < KEPLER_ITERATIONS; i++) {
    E = E - (E - eccentricity * Math.sin(E) - meanAnomaly) / (1 - eccentricity * Math.cos(E));
  }
  return E;
}

/** Point on the (inclined) ellipse for a given eccentric anomaly. */
function ellipsePoint(body: BodyData, eccentricAnomaly: number, out: THREE.Vector3): THREE.Vector3 {
  const a = body.sceneOrbit;
  const e = body.eccentricity;
  const x = a * (Math.cos(eccentricAnomaly) - e);
  const z = a * Math.sqrt(1 - e * e) * Math.sin(eccentricAnomaly);
  const inclination = THREE.MathUtils.degToRad(body.inclinationDeg);
  // Inclination applied as a rotation of the orbital plane about the x axis
  return out.set(x, -Math.sin(inclination) * z, Math.cos(inclination) * z);
}

/** Position on the orbit at simulation time (days), in the planet system's local frame. */
export function orbitalPosition(body: BodyData, simDays: number, out: THREE.Vector3): THREE.Vector3 {
  const meanAnomaly = ((2 * Math.PI * simDays) / body.orbitalPeriodDays) % (2 * Math.PI);
  return ellipsePoint(body, solveKepler(meanAnomaly, body.eccentricity), out);
}

/** Faint elliptical line showing the orbit path. */
export function createOrbitLine(body: BodyData): THREE.Line {
  const points: THREE.Vector3[] = [];
  for (let i = 0; i <= ORBIT_LINE_SEGMENTS; i++) {
    points.push(ellipsePoint(body, (i / ORBIT_LINE_SEGMENTS) * Math.PI * 2, new THREE.Vector3()));
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({
    color: ORBIT_LINE_STYLE.color,
    transparent: true,
    opacity: ORBIT_LINE_STYLE.opacity,
  });
  const line = new THREE.Line(geometry, material);
  line.name = `${body.name}-orbit`;
  return line;
}
