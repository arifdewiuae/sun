import * as THREE from 'three';
import { seededRandom } from '../utils/random';

// Procedural canvas textures so the app needs no external assets.
// Each texture is seeded by the body name, making reloads pixel-identical.

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d')! };
}

function shade(hex: string, amount: number): string {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, amount);
  return `#${c.getHexString()}`;
}

export function createPlanetTexture(
  name: string,
  style: 'rocky' | 'earth' | 'banded' | 'ice',
  color: string,
  accent: string
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 256);
  const rand = seededRandom(name);

  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 512, 256);

  if (style === 'banded') {
    // Horizontal cloud bands for gas giants / Venus
    let y = 0;
    while (y < 256) {
      const bandH = 8 + rand() * 26;
      const mix = rand();
      ctx.fillStyle = mix > 0.5 ? shade(accent, (rand() - 0.5) * 0.12) : shade(color, (rand() - 0.5) * 0.12);
      ctx.globalAlpha = 0.5 + rand() * 0.5;
      ctx.fillRect(0, y, 512, bandH);
      y += bandH;
    }
    ctx.globalAlpha = 0.25;
    // Soften band edges with wispy streaks
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = rand() > 0.5 ? shade(color, 0.08) : shade(accent, -0.06);
      const sy = rand() * 256;
      ctx.fillRect(rand() * 512, sy, 30 + rand() * 120, 1 + rand() * 3);
    }
    if (name === 'Jupiter') {
      // Great Red Spot
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#b04a32';
      ctx.beginPath();
      ctx.ellipse(360, 170, 34, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c75e3f';
      ctx.beginPath();
      ctx.ellipse(360, 170, 22, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style === 'earth') {
    // Ocean base + green-brown continents + polar caps + clouds
    for (let i = 0; i < 26; i++) {
      const cx = rand() * 512;
      const cy = 40 + rand() * 176;
      const baseR = 14 + rand() * 38;
      ctx.fillStyle = rand() > 0.35 ? accent : '#8a7a4a';
      // Blobby continent from overlapping circles
      for (let j = 0; j < 7; j++) {
        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        ctx.arc(cx + (rand() - 0.5) * baseR * 2, cy + (rand() - 0.5) * baseR, baseR * (0.3 + rand() * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Polar ice caps
    const polar = ctx.createLinearGradient(0, 0, 0, 256);
    polar.addColorStop(0, 'rgba(255,255,255,0.95)');
    polar.addColorStop(0.1, 'rgba(255,255,255,0)');
    polar.addColorStop(0.9, 'rgba(255,255,255,0)');
    polar.addColorStop(1, 'rgba(255,255,255,0.95)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = polar;
    ctx.fillRect(0, 0, 512, 256);
    // Clouds
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 60; i++) {
      ctx.globalAlpha = 0.2 + rand() * 0.3;
      ctx.beginPath();
      ctx.ellipse(rand() * 512, rand() * 256, 10 + rand() * 35, 3 + rand() * 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style === 'rocky') {
    // Mottled terrain + craters
    for (let i = 0; i < 400; i++) {
      ctx.globalAlpha = 0.15 + rand() * 0.25;
      ctx.fillStyle = rand() > 0.5 ? shade(color, 0.1) : accent;
      ctx.beginPath();
      ctx.ellipse(rand() * 512, rand() * 256, 4 + rand() * 26, 3 + rand() * 18, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 90; i++) {
      const r = 1.5 + rand() * 6;
      const x = rand() * 512;
      const y = rand() * 256;
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = shade(accent, -0.12);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = shade(color, 0.12);
      ctx.beginPath();
      ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
    if (name === 'Mars') {
      // Polar caps
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = '#e8e4da';
      ctx.beginPath();
      ctx.ellipse(256, 6, 200, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(256, 250, 160, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // ice giants: smooth gradient with faint streaks
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, shade(color, 0.08));
    grad.addColorStop(0.5, color);
    grad.addColorStop(1, shade(accent, -0.04));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 40; i++) {
      ctx.globalAlpha = 0.08 + rand() * 0.1;
      ctx.fillStyle = rand() > 0.5 ? '#ffffff' : accent;
      ctx.fillRect(0, rand() * 256, 512, 1 + rand() * 5);
    }
  }

  ctx.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createSunTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 256);
  const rand = seededRandom('Sun');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#ffb84d');
  grad.addColorStop(0.5, '#ffd24d');
  grad.addColorStop(1, '#ffb84d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);
  // Granulation
  for (let i = 0; i < 900; i++) {
    ctx.globalAlpha = 0.06 + rand() * 0.12;
    ctx.fillStyle = rand() > 0.5 ? '#fff2b0' : '#ff8c1a';
    ctx.beginPath();
    ctx.arc(rand() * 512, rand() * 256, 2 + rand() * 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createGlowTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255, 220, 140, 1)');
  grad.addColorStop(0.25, 'rgba(255, 180, 80, 0.55)');
  grad.addColorStop(0.55, 'rgba(255, 140, 40, 0.18)');
  grad.addColorStop(1, 'rgba(255, 120, 20, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

export function createRingTexture(): THREE.CanvasTexture {
  // 1D radial strip mapped onto the ring: alternating translucent bands
  const { canvas, ctx } = makeCanvas(256, 8);
  const rand = seededRandom('rings');
  for (let x = 0; x < 256; x++) {
    const t = x / 256;
    let alpha = 0.45 + 0.4 * Math.sin(t * 40) * rand();
    // Cassini-like division
    if (t > 0.62 && t < 0.7) alpha *= 0.15;
    if (t < 0.08 || t > 0.96) alpha *= 0.3;
    const bright = 200 + Math.floor(rand() * 50);
    ctx.fillStyle = `rgba(${bright}, ${bright - 25}, ${bright - 60}, ${Math.max(0, Math.min(1, alpha))})`;
    ctx.fillRect(x, 0, 1, 8);
  }
  return new THREE.CanvasTexture(canvas);
}

export function createMoonTexture(): THREE.CanvasTexture {
  return createPlanetTexture('Moon', 'rocky', '#b6b3ad', '#827f78');
}
