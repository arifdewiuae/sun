import * as THREE from 'three';

// Fading polyline trail for the helical "motion through space" mode.

export class Trail {
  readonly line: THREE.Line;
  private positions: Float32Array;
  private head = 0;
  private filled = 0;
  private readonly max: number;
  private readonly color: THREE.Color;

  constructor(color: string, maxPoints = 600) {
    this.max = maxPoints;
    this.color = new THREE.Color(color);
    // Ring storage is separate from the draw buffers the geometry owns
    this.positions = new Float32Array(maxPoints * 3);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(maxPoints * 3), 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(maxPoints * 3), 3));
    geometry.setDrawRange(0, 0);
    const material = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.line = new THREE.Line(geometry, material);
    this.line.frustumCulled = false;
  }

  push(point: THREE.Vector3) {
    // Ring buffer, then unrolled into draw order each frame (simple & fast enough)
    this.positions[this.head * 3] = point.x;
    this.positions[this.head * 3 + 1] = point.y;
    this.positions[this.head * 3 + 2] = point.z;
    this.head = (this.head + 1) % this.max;
    this.filled = Math.min(this.filled + 1, this.max);
    this.rebuild();
  }

  private rebuild() {
    const geometry = this.line.geometry;
    const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
    const colAttr = geometry.getAttribute('color') as THREE.BufferAttribute;
    const start = (this.head - this.filled + this.max) % this.max;
    for (let i = 0; i < this.filled; i++) {
      const src = (start + i) % this.max;
      posAttr.setXYZ(i, this.positions[src * 3], this.positions[src * 3 + 1], this.positions[src * 3 + 2]);
      const fade = this.filled > 1 ? i / (this.filled - 1) : 1; // oldest dim, newest bright
      colAttr.setXYZ(i, this.color.r * fade, this.color.g * fade, this.color.b * fade);
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    geometry.setDrawRange(0, this.filled);
  }

  clear() {
    this.head = 0;
    this.filled = 0;
    this.line.geometry.setDrawRange(0, 0);
  }
}
