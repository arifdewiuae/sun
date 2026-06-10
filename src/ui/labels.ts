import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

export function createLabel(name: string, offsetY: number, onClick: () => void): CSS2DObject {
  const el = document.createElement('div');
  el.className = 'body-label';
  el.textContent = name;
  el.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    onClick();
  });
  const label = new CSS2DObject(el);
  label.position.set(0, offsetY, 0);
  return label;
}
