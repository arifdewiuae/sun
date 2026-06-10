import * as THREE from 'three';

export interface AsteroidBelt {
  mesh: THREE.InstancedMesh;
  update(deltaDays: number): void;
}

// Instanced rocks between Mars (~29) and Jupiter (~42) scene units.
export function createAsteroidBelt(count = 1500, innerRadius = 33, outerRadius = 38.5): AsteroidBelt {
  const geometry = new THREE.IcosahedronGeometry(0.09, 0);
  const material = new THREE.MeshStandardMaterial({ color: 0x8a8073, roughness: 1 });
  const mesh = new THREE.InstancedMesh(geometry, material, count);

  const angles = new Float32Array(count);
  const radii = new Float32Array(count);
  const heights = new Float32Array(count);
  const scales = new Float32Array(count);
  const speeds = new Float32Array(count);

  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    angles[i] = Math.random() * Math.PI * 2;
    radii[i] = innerRadius + Math.random() * (outerRadius - innerRadius);
    heights[i] = (Math.random() - 0.5) * 1.6;
    scales[i] = 0.4 + Math.random() * 1.4;
    // Roughly Keplerian: outer asteroids move slower (~4.6y inner, ~6y outer)
    speeds[i] = (2 * Math.PI) / (1700 + ((radii[i] - innerRadius) / (outerRadius - innerRadius)) * 600);
    dummy.position.set(Math.cos(angles[i]) * radii[i], heights[i], Math.sin(angles[i]) * radii[i]);
    dummy.scale.setScalar(scales[i]);
    dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;

  return {
    mesh,
    update(deltaDays: number) {
      for (let i = 0; i < count; i++) {
        angles[i] += speeds[i] * deltaDays;
        dummy.position.set(Math.cos(angles[i]) * radii[i], heights[i], Math.sin(angles[i]) * radii[i]);
        dummy.scale.setScalar(scales[i]);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
