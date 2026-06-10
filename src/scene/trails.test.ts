import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { Trail } from './trails';

function drawCount(trail: Trail): number {
  return trail.line.geometry.drawRange.count;
}

function pointAt(trail: Trail, index: number): THREE.Vector3 {
  const attr = trail.line.geometry.getAttribute('position') as THREE.BufferAttribute;
  return new THREE.Vector3().fromBufferAttribute(attr, index);
}

describe('Trail', () => {
  it('starts empty and grows by one per push', () => {
    const trail = new Trail('#ffffff', 4);
    expect(drawCount(trail)).toBe(0);
    trail.push(new THREE.Vector3(1, 0, 0));
    expect(drawCount(trail)).toBe(1);
    trail.push(new THREE.Vector3(2, 0, 0));
    expect(drawCount(trail)).toBe(2);
  });

  it('caps at capacity and drops the oldest point first', () => {
    const trail = new Trail('#ffffff', 3);
    for (let i = 1; i <= 5; i++) trail.push(new THREE.Vector3(i, 0, 0));
    expect(drawCount(trail)).toBe(3);
    // Oldest surviving point is x=3, newest is x=5
    expect(pointAt(trail, 0).x).toBe(3);
    expect(pointAt(trail, 2).x).toBe(5);
  });

  it('keeps points in oldest-to-newest draw order', () => {
    const trail = new Trail('#ffffff', 4);
    for (let i = 1; i <= 4; i++) trail.push(new THREE.Vector3(i, 0, 0));
    expect([0, 1, 2, 3].map((i) => pointAt(trail, i).x)).toEqual([1, 2, 3, 4]);
  });

  it('fades colors from dim (oldest) to bright (newest)', () => {
    const trail = new Trail('#ffffff', 3);
    for (let i = 0; i < 3; i++) trail.push(new THREE.Vector3(i, 0, 0));
    const colors = trail.line.geometry.getAttribute('color') as THREE.BufferAttribute;
    expect(colors.getX(0)).toBe(0); // oldest fully faded
    expect(colors.getX(2)).toBe(1); // newest at full color
    expect(colors.getX(1)).toBeGreaterThan(colors.getX(0));
    expect(colors.getX(1)).toBeLessThan(colors.getX(2));
  });

  it('clear() empties the trail and allows reuse', () => {
    const trail = new Trail('#ffffff', 3);
    trail.push(new THREE.Vector3(1, 0, 0));
    trail.push(new THREE.Vector3(2, 0, 0));
    trail.clear();
    expect(drawCount(trail)).toBe(0);
    trail.push(new THREE.Vector3(7, 0, 0));
    expect(drawCount(trail)).toBe(1);
    expect(pointAt(trail, 0).x).toBe(7);
  });
});
