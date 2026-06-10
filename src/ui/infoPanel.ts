import { SUN, MOON, GALACTIC, type BodyData } from '../data/planets';

// Slide-in panel showing data + fun facts for the selected body.

function formatNumber(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: n < 10 ? 2 : 0 });
}

function formatDuration(days: number): string {
  if (days < 1) return `${formatNumber(days * 24)} hours`;
  if (days < 1000) return `${formatNumber(days)} days`;
  return `${formatNumber(days / 365.25)} years`;
}

function row(label: string, value: string): string {
  return `<div class="stat"><span class="stat-label">${label}</span><span class="stat-value">${value}</span></div>`;
}

function factsHtml(facts: string[]): string {
  return `<h3>Did you know?</h3><ul class="facts">${facts.map((f) => `<li>${f}</li>`).join('')}</ul>`;
}

export class InfoPanel {
  private el: HTMLElement;
  private onClose: () => void;

  constructor(container: HTMLElement, onClose: () => void) {
    this.onClose = onClose;
    this.el = document.createElement('aside');
    this.el.id = 'info-panel';
    container.appendChild(this.el);
  }

  showPlanet(data: BodyData) {
    const dayHours = Math.abs(data.rotationPeriodHours);
    this.render(
      data.name,
      data.color,
      [
        row('Diameter', `${formatNumber(data.radiusKm * 2)} km`),
        row('Mass', `${formatNumber(data.massEarths)} × Earth`),
        row('Distance from Sun', `${formatNumber(data.semiMajorAxisAU)} AU (${formatNumber(data.semiMajorAxisAU * 149.6)} million km)`),
        row('Year length', formatDuration(data.orbitalPeriodDays)),
        row('Day length', dayHours >= 48 ? `${formatNumber(dayHours / 24)} Earth days${data.rotationPeriodHours < 0 ? ' (retrograde)' : ''}` : `${formatNumber(dayHours)} hours`),
        row('Axial tilt', `${formatNumber(data.axialTiltDeg)}°`),
        row('Mean temperature', `${formatNumber(data.meanTempC)} °C`),
        row('Known moons', `${data.moons}`),
      ].join(''),
      data.facts
    );
  }

  showSun() {
    this.render(
      SUN.name,
      SUN.color,
      [
        row('Diameter', `${formatNumber(SUN.radiusKm * 2)} km`),
        row('Mass', `${formatNumber(SUN.massEarths)} × Earth`),
        row('Surface temperature', `${formatNumber(SUN.meanTempC)} °C`),
        row('Type', 'G2V yellow dwarf'),
        row('Age', '~4.6 billion years'),
        row('Speed through galaxy', `${GALACTIC.sunSpeedKmS} km/s`),
        row('Galactic year', `~${GALACTIC.galacticYearMyr} million years`),
      ].join(''),
      SUN.facts
    );
  }

  showMoon() {
    this.render(
      MOON.name,
      MOON.color,
      [
        row('Diameter', `${formatNumber(MOON.radiusKm * 2)} km`),
        row('Mass', `${formatNumber(MOON.massEarths)} × Earth`),
        row('Distance from Earth', `${formatNumber(MOON.distanceFromEarthKm)} km`),
        row('Orbital period', `${formatNumber(MOON.orbitalPeriodDays)} days`),
        row('Day length', `${formatNumber(MOON.orbitalPeriodDays)} days (tidally locked)`),
        row('Mean temperature', `${formatNumber(MOON.meanTempC)} °C`),
      ].join(''),
      MOON.facts
    );
  }

  showGalactic() {
    const kmPerHour = GALACTIC.sunSpeedKmS * 3600;
    this.render(
      'Journey Through the Galaxy',
      GALACTIC.color,
      row('Sun’s speed', `${GALACTIC.sunSpeedKmS} km/s (~${formatNumber(kmPerHour)} km/h)`) +
        row('One galactic orbit', `~${GALACTIC.galacticYearMyr} million years`),
      GALACTIC.facts
    );
  }

  private render(title: string, color: string, statsHtml: string, facts: string[]) {
    this.el.innerHTML = `
      <button id="panel-close" aria-label="Close">×</button>
      <h2 style="color:${color}">${title}</h2>
      <div class="stats">${statsHtml}</div>
      ${factsHtml(facts)}
      <p class="scale-note">Sizes and distances are compressed for visibility — at true scale, Earth would be invisible from here.</p>
    `;
    this.el.classList.add('open');
    this.el.querySelector('#panel-close')!.addEventListener('click', () => this.hide());
  }

  hide() {
    this.el.classList.remove('open');
    this.onClose();
  }
}
