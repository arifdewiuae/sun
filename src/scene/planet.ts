import * as THREE from 'three';
import { MOON, type BodyData } from '../data/planets';
import { createPlanetTexture, createRingTexture, createMoonTexture } from '../textures/procedural';
import { orbitalPosition } from './orbits';

const SPHERE_WIDTH_SEGMENTS = 48;
const SPHERE_HEIGHT_SEGMENTS = 24;
const RING_SEGMENTS = 96;
const HOURS_PER_DAY = 24;

export interface PlanetObject {
  data: BodyData;
  /** Anchor positioned on the orbit; children: tilted spin group, moon pivot */
  anchor: THREE.Group;
  mesh: THREE.Mesh;
  moon?: THREE.Mesh;
  update(simDays: number, deltaDays: number): void;
}

/** Builds a planet from its data sheet: tilt, spin, optional rings and moon. */
export function createPlanet(data: BodyData): PlanetObject {
  const anchor = new THREE.Group();
  anchor.name = data.name;

  const geometry = new THREE.SphereGeometry(data.sceneRadius, SPHERE_WIDTH_SEGMENTS, SPHERE_HEIGHT_SEGMENTS);
  const material = new THREE.MeshStandardMaterial({
    map: createPlanetTexture(data.name, data.textureStyle, data.color, data.accentColor),
    roughness: 0.9,
    metalness: 0,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = data.name;

  // Tilt group holds the spinning mesh so axial tilt stays fixed while the planet rotates
  const tiltGroup = new THREE.Group();
  tiltGroup.rotation.z = THREE.MathUtils.degToRad(data.axialTiltDeg);
  tiltGroup.add(mesh);
  anchor.add(tiltGroup);

  if (data.rings) tiltGroup.add(createRings(data.sceneRadius * data.rings.innerRatio, data.sceneRadius * data.rings.outerRatio));

  let moonPivot: THREE.Group | null = null;
  let moon: THREE.Mesh | undefined;
  if (data.moon) {
    moonPivot = new THREE.Group();
    moon = new THREE.Mesh(
      new THREE.SphereGeometry(data.sceneRadius * data.moon.radiusRatio, SPHERE_WIDTH_SEGMENTS / 2, SPHERE_HEIGHT_SEGMENTS / 2),
      new THREE.MeshStandardMaterial({ map: createMoonTexture(), roughness: 1 })
    );
    moon.name = MOON.name;
    moon.position.x = data.sceneRadius * data.moon.distanceRatio;
    moonPivot.add(moon);
    anchor.add(moonPivot);
  }

  const rotationPerDay = (2 * Math.PI * HOURS_PER_DAY) / data.rotationPeriodHours;
  const moonRotationPerDay = data.moon ? (2 * Math.PI) / data.moon.siderealPeriodDays : 0;
  const position = new THREE.Vector3();

  return {
    data,
    anchor,
    mesh,
    moon,
    update(simDays: number, deltaDays: number) {
      orbitalPosition(data, simDays, position);
      anchor.position.copy(position);
      mesh.rotation.y += rotationPerDay * deltaDays;
      if (moonPivot) moonPivot.rotation.y += moonRotationPerDay * deltaDays;
    },
  };
}

function createRings(innerRadius: number, outerRadius: number): THREE.Mesh {
  const geometry = new THREE.RingGeometry(innerRadius, outerRadius, RING_SEGMENTS);
  // Remap UVs radially so the 1D ring texture strip forms concentric bands
  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    uv.setXY(i, (v.length() - innerRadius) / (outerRadius - innerRadius), 0.5);
  }
  const material = new THREE.MeshBasicMaterial({
    map: createRingTexture(),
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
  });
  const rings = new THREE.Mesh(geometry, material);
  rings.rotation.x = -Math.PI / 2;
  return rings;
}
