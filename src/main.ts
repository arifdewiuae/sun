import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import './styles.css';
import { PLANETS, SUN, MOON } from './data/planets';
import { createSun } from './scene/sun';
import { createPlanet, type PlanetObject } from './scene/planet';
import { createOrbitLine } from './scene/orbits';
import { createStarfield } from './scene/starfield';
import { createAsteroidBelt } from './scene/asteroidBelt';
import { Journey } from './scene/journey';
import { CameraRig } from './cameraRig';
import { InfoPanel } from './ui/infoPanel';
import { createControls } from './ui/controls';
import { createLabel } from './ui/labels';

const HOME_POSITION = new THREE.Vector3(0, 48, 95);
const JOURNEY_VIEW_OFFSET = new THREE.Vector3(-30, 12, 110);
const MS_PER_DAY = 86_400_000;
/** Clamp frame delta so a backgrounded tab doesn't fast-forward the simulation. */
const MAX_FRAME_SECONDS = 0.1;
/** Treat pointer interactions shorter than this as clicks, longer as camera drags. */
const CLICK_MAX_MS = 250;

const CAMERA_FOV_DEG = 55;
const CAMERA_NEAR = 0.1;
const CAMERA_FAR = 4000;
const MAX_PIXEL_RATIO = 2;
const SCENE_BACKGROUND = 0x02030a;
const AMBIENT_LIGHT = { color: 0x223344, intensity: 0.6 };
const ORBIT_CONTROLS = { damping: 0.06, minDistance: 3, maxDistance: 600 };

/** Fly-to framing: how far the camera stops from a selected body. */
const SUN_VIEW_DISTANCE = 14;
const MOON_VIEW_DISTANCE = 1.6;
const PLANET_VIEW_RADII = 5;
const PLANET_VIEW_PADDING = 1.5;
const SUN_LABEL_OFFSET = 6.5;
const PLANET_LABEL_OFFSET = 1;

const app = document.getElementById('app')!;

// ---------- Renderer / scene / camera ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
app.appendChild(renderer.domElement);

const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.id = 'label-layer';
app.appendChild(labelRenderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(SCENE_BACKGROUND);
scene.add(new THREE.AmbientLight(AMBIENT_LIGHT.color, AMBIENT_LIGHT.intensity));

const camera = new THREE.PerspectiveCamera(CAMERA_FOV_DEG, window.innerWidth / window.innerHeight, CAMERA_NEAR, CAMERA_FAR);
camera.position.copy(HOME_POSITION);

const controls = new OrbitControls(camera, labelRenderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = ORBIT_CONTROLS.damping;
controls.minDistance = ORBIT_CONTROLS.minDistance;
controls.maxDistance = ORBIT_CONTROLS.maxDistance;

const rig = new CameraRig(camera, controls, HOME_POSITION);

// ---------- Solar system: everything rides on one group so it can travel through space ----------
const solarSystem = new THREE.Group();
scene.add(solarSystem);

const sun = createSun();
solarSystem.add(sun.group);

const planets: PlanetObject[] = PLANETS.map((data) => {
  const planet = createPlanet(data);
  solarSystem.add(planet.anchor);
  return planet;
});
const earthMoon = planets.find((p) => p.moon)?.moon;

const orbitLines = PLANETS.map((data) => {
  const line = createOrbitLine(data);
  solarSystem.add(line);
  return line;
});

const belt = createAsteroidBelt();
solarSystem.add(belt.mesh);
scene.add(createStarfield());

const journey = new Journey(scene, solarSystem, planets);

// ---------- Selection: info panel + camera fly-to ----------
const infoPanel = new InfoPanel(app, () => rig.stopFollowing());

function selectBody(name: string) {
  if (name === SUN.name) {
    infoPanel.showSun();
    rig.flyTo(sun.mesh, SUN_VIEW_DISTANCE);
  } else if (name === MOON.name && earthMoon) {
    infoPanel.showMoon();
    rig.flyTo(earthMoon, MOON_VIEW_DISTANCE);
  } else {
    const planet = planets.find((p) => p.data.name === name);
    if (!planet) return;
    infoPanel.showPlanet(planet.data);
    rig.flyTo(planet.mesh, planet.data.sceneRadius * PLANET_VIEW_RADII + PLANET_VIEW_PADDING);
  }
}

const sunLabel = createLabel(SUN.name, SUN_LABEL_OFFSET, () => selectBody(SUN.name));
sun.group.add(sunLabel);
const labels = [sunLabel];
for (const planet of planets) {
  const label = createLabel(planet.data.name, planet.data.sceneRadius + PLANET_LABEL_OFFSET, () => selectBody(planet.data.name));
  planet.anchor.add(label);
  labels.push(label);
}

// ---------- Picking ----------
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const pickables: THREE.Mesh[] = [sun.mesh, ...planets.map((p) => p.mesh)];
if (earthMoon) pickables.push(earthMoon);

function pickBody(event: PointerEvent): THREE.Object3D | null {
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  return raycaster.intersectObjects(pickables, false)[0]?.object ?? null;
}

labelRenderer.domElement.addEventListener('pointermove', (event: PointerEvent) => {
  labelRenderer.domElement.style.cursor = pickBody(event) ? 'pointer' : '';
});

let pointerDownAt = 0;
labelRenderer.domElement.addEventListener('pointerdown', () => (pointerDownAt = performance.now()));
labelRenderer.domElement.addEventListener('pointerup', (event: PointerEvent) => {
  if (performance.now() - pointerDownAt > CLICK_MAX_MS) return; // a drag, not a click
  const hit = pickBody(event);
  if (hit) selectBody(hit.name);
});

// ---------- Journey mode ----------
const journeyTarget = new THREE.Vector3();

function setJourney(enabled: boolean) {
  journey.setEnabled(enabled, simDays);
  if (enabled) {
    infoPanel.showGalactic();
    // Side view perpendicular to the travel direction so the spirals read clearly
    sun.group.getWorldPosition(journeyTarget);
    rig.lookFrom(journeyTarget.clone().add(JOURNEY_VIEW_OFFSET), journeyTarget);
  } else {
    // Bring the camera home with the system, otherwise it's left staring at empty space
    rig.goHome();
  }
}

// ---------- UI ----------
const ui = createControls(app, {
  onChange(state) {
    for (const line of orbitLines) line.visible = state.showOrbits && !journey.enabled;
    belt.mesh.visible = state.showBelt;
    for (const label of labels) label.visible = state.showLabels;
  },
  onHelicalToggle: setJourney,
  onResetView() {
    infoPanel.hide();
    rig.goHome();
  },
});

// ---------- Simulation loop ----------
const SIM_EPOCH = Date.now();
let simDays = 0;
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const deltaSeconds = Math.min(clock.getDelta(), MAX_FRAME_SECONDS);
  const deltaDays = ui.state.paused ? 0 : deltaSeconds * ui.state.daysPerSecond;
  simDays += deltaDays;

  sun.update(deltaDays);
  for (const planet of planets) planet.update(simDays, deltaDays);
  if (belt.mesh.visible && deltaDays !== 0) belt.update(deltaDays);
  journey.update(simDays);

  if (rig.isFollowing) {
    rig.update();
  } else if (journey.enabled) {
    // Ride along with the drifting system
    rig.translate(journey.direction, deltaDays * journey.driftPerDay);
  }

  controls.update();
  ui.setSimDate(new Date(SIM_EPOCH + simDays * MS_PER_DAY));
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
