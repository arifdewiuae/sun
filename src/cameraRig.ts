import * as THREE from 'three';
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/**
 * Camera behavior around OrbitControls:
 *  - fly-to: eased animation toward a body, ending at a requested distance
 *  - follow: after arrival, ride along with the body's motion while leaving
 *    zoom/rotate/pan fully in the user's hands
 *  - any manual input cancels an in-flight animation immediately
 */

const FLY_TARGET_EASE = 0.08;
const FLY_DISTANCE_EASE = 0.04;
/** Arrival thresholds: target close enough and distance within 5% of requested. */
const ARRIVE_TARGET_EPSILON = 0.2;
const ARRIVE_DISTANCE_RATIO = 0.05;

export class CameraRig {
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;
  private readonly home: THREE.Vector3;

  private followTarget: THREE.Mesh | null = null;
  private followDistance = 10;
  private flying = false;

  private readonly targetWorld = new THREE.Vector3();
  private readonly lastFollowPos = new THREE.Vector3();
  private readonly offset = new THREE.Vector3();
  private readonly delta = new THREE.Vector3();

  constructor(camera: THREE.PerspectiveCamera, controls: OrbitControls, home: THREE.Vector3) {
    this.camera = camera;
    this.controls = controls;
    this.home = home.clone();
    controls.addEventListener('start', () => {
      this.flying = false;
    });
  }

  get isFollowing(): boolean {
    return this.followTarget !== null;
  }

  flyTo(mesh: THREE.Mesh, distance: number) {
    this.followTarget = mesh;
    this.followDistance = distance;
    this.flying = true;
    mesh.getWorldPosition(this.lastFollowPos);
  }

  stopFollowing() {
    this.followTarget = null;
    this.flying = false;
  }

  /** Snap back to the default overview of the system. */
  goHome() {
    this.stopFollowing();
    this.camera.position.copy(this.home);
    this.controls.target.set(0, 0, 0);
  }

  /** Place the camera at an explicit pose (used by the journey mode's side view). */
  lookFrom(position: THREE.Vector3, target: THREE.Vector3) {
    this.stopFollowing();
    this.controls.target.copy(target);
    this.camera.position.copy(position);
  }

  /** Translate camera and target together (riding along with the drifting system). */
  translate(direction: THREE.Vector3, distance: number) {
    this.camera.position.addScaledVector(direction, distance);
    this.controls.target.addScaledVector(direction, distance);
  }

  update() {
    if (!this.followTarget) return;
    this.followTarget.getWorldPosition(this.targetWorld);

    if (this.flying) {
      this.offset.copy(this.camera.position).sub(this.controls.target);
      const distance = THREE.MathUtils.lerp(this.offset.length(), this.followDistance, FLY_DISTANCE_EASE);
      this.controls.target.lerp(this.targetWorld, FLY_TARGET_EASE);
      this.camera.position.copy(this.controls.target).add(this.offset.setLength(distance));
      const arrived =
        this.controls.target.distanceTo(this.targetWorld) < ARRIVE_TARGET_EPSILON &&
        Math.abs(distance - this.followDistance) < this.followDistance * ARRIVE_DISTANCE_RATIO;
      if (arrived) this.flying = false;
    } else {
      this.delta.copy(this.targetWorld).sub(this.lastFollowPos);
      this.camera.position.add(this.delta);
      this.controls.target.add(this.delta);
    }

    this.lastFollowPos.copy(this.targetWorld);
  }
}
