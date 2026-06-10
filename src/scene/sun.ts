import * as THREE from 'three';
import { SUN } from '../data/planets';
import { createSunTexture, createGlowTexture } from '../textures/procedural';

const SPHERE_WIDTH_SEGMENTS = 64;
const SPHERE_HEIGHT_SEGMENTS = 32;
/** The Sun's sidereal rotation at mid-latitudes is roughly 27 Earth days. */
const ROTATION_PERIOD_DAYS = 27;
/** Corona layers: sprite scale (in sun radii) and opacity, inner to outer. */
const GLOW_LAYERS = [
  { scale: 4.5, opacity: 0.85 },
  { scale: 7.5, opacity: 0.35 },
];
const LIGHT = { color: 0xfff2d9, intensity: 2200, decay: 1.8 };

export interface SunObject {
  group: THREE.Group;
  mesh: THREE.Mesh;
  update(deltaDays: number): void;
}

export function createSun(): SunObject {
  const group = new THREE.Group();
  group.name = SUN.name;

  const geometry = new THREE.SphereGeometry(SUN.sceneRadius, SPHERE_WIDTH_SEGMENTS, SPHERE_HEIGHT_SEGMENTS);
  const material = new THREE.MeshBasicMaterial({ map: createSunTexture() });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = SUN.name;
  group.add(mesh);

  const glowTexture = createGlowTexture();
  for (const layer of GLOW_LAYERS) {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture,
        transparent: true,
        opacity: layer.opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    sprite.scale.setScalar(SUN.sceneRadius * layer.scale);
    group.add(sprite);
  }

  const light = new THREE.PointLight(LIGHT.color, LIGHT.intensity, 0, LIGHT.decay);
  group.add(light);

  const rotationPerDay = (2 * Math.PI) / ROTATION_PERIOD_DAYS;

  return {
    group,
    mesh,
    update(deltaDays: number) {
      mesh.rotation.y += rotationPerDay * deltaDays;
    },
  };
}
