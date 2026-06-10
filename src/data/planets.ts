// Astronomical data for the solar system bodies.
// Real values where given; scene scales are compressed for visibility.

export interface BodyData {
  name: string;
  /** Semi-major axis in AU */
  semiMajorAxisAU: number;
  /** Orbital eccentricity */
  eccentricity: number;
  /** Orbital period in Earth days */
  orbitalPeriodDays: number;
  /** Orbital inclination to the ecliptic, degrees */
  inclinationDeg: number;
  /** Sidereal rotation period in Earth hours (negative = retrograde) */
  rotationPeriodHours: number;
  /** Axial tilt, degrees */
  axialTiltDeg: number;
  /** Equatorial radius in km */
  radiusKm: number;
  /** Mass relative to Earth */
  massEarths: number;
  /** Mean surface/cloud-top temperature, °C */
  meanTempC: number;
  /** Number of known moons */
  moons: number;
  /** Base color used by the procedural texture generator */
  color: string;
  /** Secondary color for bands/details */
  accentColor: string;
  /** Visual style of procedural texture */
  textureStyle: 'rocky' | 'earth' | 'banded' | 'ice';
  /** Display radius in scene units (compressed scale) */
  sceneRadius: number;
  /** Orbit radius in scene units (compressed scale) */
  sceneOrbit: number;
  /** Ring system, as ratios of the planet's scene radius */
  rings?: { innerRatio: number; outerRatio: number };
  /** Major moon rendered in the scene, as ratios of the planet's scene radius */
  moon?: { radiusRatio: number; distanceRatio: number; siderealPeriodDays: number };
  facts: string[];
}

export const SUN = {
  name: 'Sun',
  color: '#ffc34d',
  radiusKm: 696_340,
  massEarths: 333_000,
  meanTempC: 5505,
  sceneRadius: 5,
  facts: [
    'The Sun holds 99.86% of all the mass in the solar system.',
    'About 1.3 million Earths could fit inside the Sun.',
    'The Sun orbits the center of the Milky Way at ~828,000 km/h, completing one lap every ~230 million years — a "galactic year".',
    'Light from the Sun takes 8 minutes 20 seconds to reach Earth.',
  ],
};

export const PLANETS: BodyData[] = [
  {
    name: 'Mercury',
    semiMajorAxisAU: 0.387,
    eccentricity: 0.2056,
    orbitalPeriodDays: 87.97,
    inclinationDeg: 7.0,
    rotationPeriodHours: 1407.6,
    axialTiltDeg: 0.034,
    radiusKm: 2439.7,
    massEarths: 0.055,
    meanTempC: 167,
    moons: 0,
    color: '#9c8e82',
    accentColor: '#6f6259',
    textureStyle: 'rocky',
    sceneRadius: 0.45,
    sceneOrbit: 11,
    facts: [
      'A year on Mercury (88 days) is shorter than its day–night cycle (176 Earth days).',
      'Surface temperature swings from −173 °C at night to 427 °C in the day — the largest range of any planet.',
      'Mercury has the most eccentric (oval) orbit of all eight planets.',
    ],
  },
  {
    name: 'Venus',
    semiMajorAxisAU: 0.723,
    eccentricity: 0.0068,
    orbitalPeriodDays: 224.7,
    inclinationDeg: 3.39,
    rotationPeriodHours: -5832.5,
    axialTiltDeg: 177.4,
    radiusKm: 6051.8,
    massEarths: 0.815,
    meanTempC: 464,
    moons: 0,
    color: '#d9b069',
    accentColor: '#b88e4e',
    textureStyle: 'banded',
    sceneRadius: 0.85,
    sceneOrbit: 16,
    facts: [
      'Venus spins backwards (retrograde) — the Sun rises in the west.',
      'A single rotation takes 243 Earth days, longer than its 225-day year.',
      'Its runaway greenhouse atmosphere makes it hotter than Mercury, despite being twice as far from the Sun.',
    ],
  },
  {
    name: 'Earth',
    semiMajorAxisAU: 1.0,
    eccentricity: 0.0167,
    orbitalPeriodDays: 365.25,
    inclinationDeg: 0.0,
    rotationPeriodHours: 23.93,
    axialTiltDeg: 23.44,
    radiusKm: 6371,
    massEarths: 1,
    meanTempC: 15,
    moons: 1,
    color: '#2a6fdb',
    accentColor: '#3e9e4f',
    textureStyle: 'earth',
    sceneRadius: 0.9,
    sceneOrbit: 22,
    moon: { radiusRatio: 0.27, distanceRatio: 2.4, siderealPeriodDays: 27.3 },
    facts: [
      'The only known place in the universe with life — and the only planet not named after a god.',
      'Earth races around the Sun at ~107,000 km/h while spinning at 1,670 km/h at the equator.',
      'Its 23.4° axial tilt is what gives us seasons.',
    ],
  },
  {
    name: 'Mars',
    semiMajorAxisAU: 1.524,
    eccentricity: 0.0934,
    orbitalPeriodDays: 687,
    inclinationDeg: 1.85,
    rotationPeriodHours: 24.62,
    axialTiltDeg: 25.19,
    radiusKm: 3389.5,
    massEarths: 0.107,
    meanTempC: -65,
    moons: 2,
    color: '#c1582f',
    accentColor: '#8e3b1f',
    textureStyle: 'rocky',
    sceneRadius: 0.6,
    sceneOrbit: 29,
    facts: [
      'Home to Olympus Mons, the tallest volcano in the solar system — nearly 3× the height of Everest.',
      'A Martian day ("sol") is just 37 minutes longer than an Earth day.',
      'Its two tiny moons, Phobos and Deimos, may be captured asteroids — and Phobos is slowly spiraling in to crash or break apart.',
    ],
  },
  {
    name: 'Jupiter',
    semiMajorAxisAU: 5.204,
    eccentricity: 0.0489,
    orbitalPeriodDays: 4332.6,
    inclinationDeg: 1.3,
    rotationPeriodHours: 9.93,
    axialTiltDeg: 3.13,
    radiusKm: 69_911,
    massEarths: 317.8,
    meanTempC: -110,
    moons: 95,
    color: '#c9a47c',
    accentColor: '#9a6f4e',
    textureStyle: 'banded',
    sceneRadius: 2.6,
    sceneOrbit: 42,
    facts: [
      'Jupiter is more massive than all the other planets combined — 2.5 times over.',
      'The Great Red Spot is a storm bigger than Earth that has raged for at least 190 years.',
      'It has the shortest day of any planet: one rotation in under 10 hours.',
    ],
  },
  {
    name: 'Saturn',
    semiMajorAxisAU: 9.583,
    eccentricity: 0.0565,
    orbitalPeriodDays: 10_759,
    inclinationDeg: 2.49,
    rotationPeriodHours: 10.7,
    axialTiltDeg: 26.73,
    radiusKm: 58_232,
    massEarths: 95.2,
    meanTempC: -140,
    moons: 274,
    color: '#d8c08a',
    accentColor: '#b09a6a',
    textureStyle: 'banded',
    sceneRadius: 2.2,
    sceneOrbit: 55,
    rings: { innerRatio: 1.4, outerRatio: 2.4 },
    facts: [
      'Saturn is less dense than water — it would float in a (very large) bathtub.',
      'Its rings are over 270,000 km wide but on average only about 10 meters thick.',
      'With 274 known moons, Saturn has more than every other planet combined.',
    ],
  },
  {
    name: 'Uranus',
    semiMajorAxisAU: 19.19,
    eccentricity: 0.0457,
    orbitalPeriodDays: 30_687,
    inclinationDeg: 0.77,
    rotationPeriodHours: -17.24,
    axialTiltDeg: 97.77,
    radiusKm: 25_362,
    massEarths: 14.5,
    meanTempC: -195,
    moons: 28,
    color: '#9fd6dd',
    accentColor: '#7bb8c4',
    textureStyle: 'ice',
    sceneRadius: 1.5,
    sceneOrbit: 68,
    facts: [
      'Uranus rolls around the Sun on its side — its axis is tilted 98°, likely from an ancient giant impact.',
      'Each pole gets 42 years of continuous sunlight followed by 42 years of darkness.',
      'It is the coldest planet, dipping to −224 °C, despite Neptune being farther out.',
    ],
  },
  {
    name: 'Neptune',
    semiMajorAxisAU: 30.07,
    eccentricity: 0.0113,
    orbitalPeriodDays: 60_190,
    inclinationDeg: 1.77,
    rotationPeriodHours: 16.11,
    axialTiltDeg: 28.32,
    radiusKm: 24_622,
    massEarths: 17.1,
    meanTempC: -200,
    moons: 16,
    color: '#3f66d4',
    accentColor: '#2d4aa8',
    textureStyle: 'ice',
    sceneRadius: 1.45,
    sceneOrbit: 80,
    facts: [
      'Neptune has the fastest winds in the solar system — up to 2,100 km/h, faster than the speed of sound on Earth.',
      'It was the first planet found by math: its position was predicted from wobbles in Uranus’s orbit before anyone saw it.',
      'Since its discovery in 1846, it has completed only one full orbit (finished in 2011).',
    ],
  },
];

export const MOON = {
  name: 'Moon',
  color: '#c9c5bd',
  radiusKm: 1737.4,
  massEarths: 0.0123,
  distanceFromEarthKm: 384_400,
  orbitalPeriodDays: 27.3,
  meanTempC: -23,
  facts: [
    'The Moon is tidally locked — the same face always points at Earth.',
    'It is drifting away from Earth by about 3.8 cm every year.',
    'Moonquakes can last up to an hour because the Moon is so rigid and dry.',
  ],
};

// Sun's journey through the galaxy (for the "motion through space" mode)
export const GALACTIC = {
  color: '#9f7bff',
  sunSpeedKmS: 230,
  galacticYearMyr: 230,
  facts: [
    'The whole solar system is moving — the Sun drags its planets through the Milky Way at ~230 km/s.',
    'Planets never really travel in closed ellipses through space: they trace helical (corkscrew) paths behind the moving Sun.',
    'Since the dinosaurs went extinct, the Sun has completed only about a quarter of one galactic orbit.',
  ],
};
