// Emberfall Colony — bootstrap: game loop, mouse/keyboard input, save/load, shots.
import { newState, tickHour, placeBuilding, canPlace, saveGame, loadGame, buildingAt, assignWorkers } from './sim.js';
import { drawMap, tileFromEvent } from './render.js';
import { initUI, updateHUD } from './ui.js';
import { applyShot } from './shots.js';
import { BUILDINGS } from './data.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 20261203) || 20261203;

let state = newState(seed);
const canvas = document.getElementById('map');
const ctx = canvas.getContext('2d');

const hooks = {
  selectBuilding(id) {
    state.selected = id;
    state.selectedBuilding = null;
    if (id) state.buildOpen = true;
    state.message = id ? `Click a tile to place the ${BUILDINGS.find(b => b.id === id).name}.` : '';
    updateHUD(state);
  },
  toggleBuildMenu() { state.buildOpen = !state.buildOpen; updateHUD(state); },
  openPanel(name) { state.panel = state.panel === name ? null : name; updateHUD(state); },
  closePanel() { state.panel = null; updateHUD(state); },
  togglePause() { state.paused = !state.paused; state.message = state.paused ? 'Paused.' : ''; updateHUD(state); },
  cycleSpeed() { state.speed = state.speed >= 4 ? 1 : state.speed * 2; updateHUD(state); },
  save() { saveGame(state); updateHUD(state); setTimeout(() => { state.message = ''; updateHUD(state); }, 2500); },
  load() {
    const loaded = loadGame();
    if (loaded) { state = loaded; state.message = 'Save loaded.'; }
    else state.message = 'No save found.';
    updateHUD(state);
  },
  startGame() { state.screen = 'play'; state.paused = false; updateHUD(state); },
  restart() { state = newState(seed); state.screen = 'play'; updateHUD(state); },
  toTitle() { state = newState(seed); state.screen = 'title'; updateHUD(state); },
};

initUI(state, hooks);

canvas.addEventListener('mousemove', evt => {
  state.hover = tileFromEvent(canvas, evt);
});
canvas.addEventListener('mouseleave', () => { state.hover = null; });
canvas.addEventListener('click', evt => {
  if (state.screen !== 'play') return;
  const { x, y } = tileFromEvent(canvas, evt);
  if (state.selected) {
    const chk = canPlace(state, state.selected, x, y);
    if (chk.ok) {
      placeBuilding(state, state.selected, x, y);
      state.log.unshift(`🏗️ Built a ${BUILDINGS.find(b => b.id === state.selected).name}.`);
      state.selected = null;
      state.message = '';
    } else {
      state.message = chk.why;
      setTimeout(() => { state.message = ''; updateHUD(state); }, 2500);
    }
    updateHUD(state);
    return;
  }
  const b = buildingAt(state, x, y);
  state.selectedBuilding = b || null;
  if (b) {
    const def = BUILDINGS.find(d => d.id === b.type);
    state.message = `${def.icon} ${def.name} — ${def.desc} Workers: ${b.workers.length}.`;
    setTimeout(() => { state.message = ''; updateHUD(state); }, 3000);
  } else {
    // Click a colonist near the tile to inspect them.
    const c = state.colonists.find(col => Math.round(col.x) === x && Math.round(col.y) === y);
    if (c) state.message = `${c.name} — ${c.job}, skill ${c.skill}, ❤️ ${Math.round(c.health)}, 😊 ${Math.round(c.happiness)}.`;
    else state.message = '';
  }
  updateHUD(state);
});

// Deterministic screenshot staging.
if (shot) {
  applyShot(state, shot);
  updateHUD(state);
  drawMap(ctx, state, 1200);
  document.getElementById('status').textContent =
    `Emberfall Colony, day ${state.day}, ${state.colonists.length} colonists, score ${state.screen}`;
  // Keep rendering so snowfall/colonists animate, but never advance the sim in shot mode.
  let last = performance.now();
  const animate = now => {
    drawMap(ctx, state, now);
    requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
} else {
  updateHUD(state);
  // Main loop: 1 game hour per 500ms at 1x.
  let acc = 0, last = performance.now();
  const loop = now => {
    const dt = Math.min(250, now - last);
    last = now;
    if (state.screen === 'play' && !state.paused) {
      acc += dt * state.speed;
      while (acc >= 500) { acc -= 500; tickHour(state); }
      if (acc >= 500) acc = 0;
    }
    drawMap(ctx, state, now);
    updateHUD(state);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
