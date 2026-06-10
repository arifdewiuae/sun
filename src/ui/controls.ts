// Bottom toolbar: time controls, speed slider, sim date, feature toggles.

export interface UIState {
  paused: boolean;
  /** Simulation speed in days per real second */
  daysPerSecond: number;
  showOrbits: boolean;
  showLabels: boolean;
  showBelt: boolean;
  helicalMode: boolean;
}

export interface ControlsCallbacks {
  onChange(state: UIState): void;
  onHelicalToggle(enabled: boolean): void;
  onResetView(): void;
}

const SPEED_STEPS = [1, 5, 15, 30, 90, 365, 1825]; // days per real second

export function createControls(container: HTMLElement, callbacks: ControlsCallbacks) {
  const state: UIState = {
    paused: false,
    daysPerSecond: 15,
    showOrbits: true,
    showLabels: true,
    showBelt: true,
    helicalMode: false,
  };

  const bar = document.createElement('div');
  bar.id = 'toolbar';
  bar.innerHTML = `
    <div class="toolbar-group">
      <button id="btn-pause" title="Pause / resume (Space)">⏸</button>
      <input id="speed" type="range" min="0" max="${SPEED_STEPS.length - 1}" step="1" value="2" title="Simulation speed" />
      <span id="speed-label"></span>
    </div>
    <div class="toolbar-group" id="sim-date"></div>
    <div class="toolbar-group toggles">
      <label><input type="checkbox" id="toggle-orbits" checked /> Orbits</label>
      <label><input type="checkbox" id="toggle-labels" checked /> Labels</label>
      <label><input type="checkbox" id="toggle-belt" checked /> Asteroids</label>
      <label class="helical"><input type="checkbox" id="toggle-helical" /> Journey through space</label>
      <button id="btn-reset" title="Reset camera">⌂ Reset view</button>
    </div>
  `;
  container.appendChild(bar);

  const pauseBtn = bar.querySelector<HTMLButtonElement>('#btn-pause')!;
  const speedInput = bar.querySelector<HTMLInputElement>('#speed')!;
  const speedLabel = bar.querySelector<HTMLSpanElement>('#speed-label')!;
  const dateEl = bar.querySelector<HTMLElement>('#sim-date')!;

  function emit() {
    callbacks.onChange(state);
  }

  function updateSpeedLabel() {
    const d = state.daysPerSecond;
    speedLabel.textContent = d >= 365 ? `${(d / 365).toFixed(0)} yr/s` : `${d} day${d > 1 ? 's' : ''}/s`;
  }

  function setPaused(paused: boolean) {
    state.paused = paused;
    pauseBtn.textContent = paused ? '▶' : '⏸';
    emit();
  }

  pauseBtn.addEventListener('click', () => setPaused(!state.paused));
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !(e.target instanceof HTMLInputElement)) {
      e.preventDefault();
      setPaused(!state.paused);
    }
  });

  speedInput.addEventListener('input', () => {
    state.daysPerSecond = SPEED_STEPS[Number(speedInput.value)];
    updateSpeedLabel();
    emit();
  });

  bar.querySelector<HTMLInputElement>('#toggle-orbits')!.addEventListener('change', (e) => {
    state.showOrbits = (e.target as HTMLInputElement).checked;
    emit();
  });
  bar.querySelector<HTMLInputElement>('#toggle-labels')!.addEventListener('change', (e) => {
    state.showLabels = (e.target as HTMLInputElement).checked;
    emit();
  });
  bar.querySelector<HTMLInputElement>('#toggle-belt')!.addEventListener('change', (e) => {
    state.showBelt = (e.target as HTMLInputElement).checked;
    emit();
  });
  bar.querySelector<HTMLInputElement>('#toggle-helical')!.addEventListener('change', (e) => {
    state.helicalMode = (e.target as HTMLInputElement).checked;
    callbacks.onHelicalToggle(state.helicalMode);
    emit();
  });
  bar.querySelector<HTMLButtonElement>('#btn-reset')!.addEventListener('click', () => callbacks.onResetView());

  updateSpeedLabel();
  emit();

  return {
    state,
    setSimDate(date: Date) {
      dateEl.textContent = date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    },
  };
}
