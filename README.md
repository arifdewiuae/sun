# ☀️ Solar System 3D — Journey Through Space

[![CI](https://github.com/arifdewiuae/sun/actions/workflows/ci.yml/badge.svg)](https://github.com/arifdewiuae/sun/actions/workflows/ci.yml)

**Live demo → [sun-seven-ashen.vercel.app](https://sun-seven-ashen.vercel.app/)**

An interactive 3D model of the solar system in the browser: real orbital mechanics, planet facts, and the Sun's helical journey through the Milky Way.

Built with [Three.js](https://threejs.org/) + [Vite](https://vite.dev/) in TypeScript. **Fully self-contained** — every texture is generated procedurally on a `<canvas>` at startup, so there are no asset downloads and it works offline.

![Demo](docs/demo.gif)

## Features

- **The Sun and all 8 planets**, plus Earth's Moon, Saturn's rings (with a Cassini-style gap), a 1,500-rock asteroid belt, and a 5,000-star background.
- **Real orbital dynamics** — elliptical orbits solved with Kepler's equation using each planet's true eccentricity, inclination, period, axial tilt, and rotation speed. Venus spins backwards; Uranus rolls on its side.
- **Journey through space** — toggle it and the whole system drifts toward the solar apex while every body leaves a fading helical (corkscrew) trail: planets never really move in closed ellipses, they spiral through the galaxy behind the moving Sun.
- **Click any body** (or its label) — the camera flies over and follows it while a panel slides in with its data and a few facts worth retelling.
- **Time control** — pause, scrub from 1 day/s to 5 years/s, live simulation date.
- **No build-time assets** — gas-giant bands, Earth's continents, craters, ring systems, and the Sun's granulation are all procedural canvas textures.

## Getting started

```bash
npm install
npm run dev        # local dev server
npm run build      # static production bundle in dist/
npm test           # unit tests (Vitest)
npm run typecheck  # TypeScript, no emit
```

Requires Node 20+. The build output is a static site — it deploys as-is to Vercel, Netlify, GitHub Pages, or any file server.

The business logic is covered by unit tests — the Kepler solver and orbital positions (period closure, perihelion/aphelion, inclination), the trail ring buffer, the seeded PRNG behind the procedural textures, and physical-sanity checks on the planet data (including Kepler's third law). CI runs typecheck → tests → build on every push and PR.

## Controls

| Input                  | Action                              |
| ---------------------- | ----------------------------------- |
| Drag                   | Orbit the camera                    |
| Scroll / pinch         | Zoom                                |
| Click a planet / label | Fly to it and open its info panel   |
| `Space`                | Pause / resume time                 |
| Slider                 | Simulation speed (1 day/s – 5 yr/s) |
| Toggles                | Orbits · labels · asteroids · journey mode |
| Reset view             | Return to the home overview         |

## How it works

```
src/
├── main.ts                 # composition root + animation loop
├── cameraRig.ts            # fly-to / follow behavior on top of OrbitControls
├── data/planets.ts         # astronomical data & facts — single source of truth
├── scene/
│   ├── sun.ts              # emissive sun + corona sprites + point light
│   ├── planet.ts           # planet factory: tilt, spin, rings, moon
│   ├── orbits.ts           # Kepler solver + orbit path lines
│   ├── journey.ts          # helical "journey through space" mode
│   ├── trails.ts           # fading ring-buffer polyline trails
│   ├── asteroidBelt.ts     # instanced belt between Mars and Jupiter
│   └── starfield.ts        # point-cloud background stars
├── textures/procedural.ts  # canvas-generated textures (seeded, deterministic)
└── ui/                     # info panel, toolbar, CSS2D labels
```

A few implementation notes:

- **Positions are analytic.** Every body's position is a pure function of simulation time (Kepler's equation, Newton-iterated), so the journey-mode trails can be sampled at fixed simulated-day intervals — smooth spirals at any time acceleration, immune to frame-rate.
- **The whole system rides one `Group`.** Journey mode just moves that group along the apex direction; orbital math never changes.
- **Textures are seeded.** A tiny deterministic PRNG (mulberry32) keyed on the body name makes every reload pixel-identical with zero stored assets.

## Accuracy: what's real and what's not

| Real ✅ | Compressed / stylised 🎨 |
| --- | --- |
| Orbital periods, eccentricities, inclinations | Planet sizes and orbital distances (true scale would be invisible) |
| Rotation periods & directions (incl. retrograde Venus/Uranus) | The Sun's drift speed in journey mode (exaggerated so the helix is visible) |
| Axial tilts, the Moon's period, all panel data | Textures (procedural art, not photography) |

## License

[MIT](LICENSE)
