# Solar System 3D — Journey Through Space

An interactive 3D model of the solar system built with [Three.js](https://threejs.org/) + Vite (TypeScript). Fully self-contained — all planet textures are generated procedurally in-browser, no external assets.

## Run

```bash
npm install
npm run dev      # development server
npm run build    # static production bundle in dist/
```

## Features

- **Sun + 8 planets** with real orbital periods, eccentricities, inclinations, axial tilts, and rotation speeds (elliptical orbits via Kepler's equation). Earth's Moon, Saturn's rings, an asteroid belt, and a 5,000-star background included.
- **Click any planet (or its label)** — the camera flies to it and follows, and an info panel shows its data plus fun facts.
- **Journey through space mode** — toggle it to watch the Sun travel through the galaxy while planets trace their real helical (corkscrew) paths behind it.
- **Time controls** — pause (Space), speed from 1 day/s to 5 years/s, live simulation date.
- **Toggles** for orbit lines, labels, and the asteroid belt; drag to orbit the camera, scroll to zoom.

> Sizes and distances are compressed for visibility — at true scale the planets would be invisible specks. Orbital *dynamics* (relative speeds, ellipse shapes, tilts) are real.

## Structure

```
src/
├── data/planets.ts        # astronomical data + facts (single source of truth)
├── scene/                 # sun, planets, orbits (Kepler), starfield, belt, trails
├── textures/procedural.ts # canvas-generated textures
├── ui/                    # info panel, toolbar, labels
└── main.ts                # scene bootstrap + animation loop
```
# sun
