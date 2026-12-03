// Emberfall Colony — simulation: state, terrain, daily ticks, events, trade, research.
import { TILE_W, TILE_H, BUILDINGS, COLONIST_NAMES, TECHS, EVENTS, SEASONS, DAYS_PER_SEASON, seasonOf, scoreOf, makeRng, OBJECTIVES, TRADE_GOODS, addColonist } from './data.js';

export function newState(seed = 20261203) {
  const rng = makeRng(seed);
  const grid = [];
  for (let y = 0; y < TILE_H; y++) {
    const row = [];
    for (let x = 0; x < TILE_W; x++) {
      let t = 'grass';
      const r = rng();
      if (x === 2 || x === 3) t = 'water';
      else if (r < 0.16) t = 'forest';
      else if (r < 0.22) t = 'rock';
      else if (r < 0.30) t = 'fertile';
      if (x >= 6 && x <= 9 && y >= 4 && y <= 7) t = 'grass'; // town square clearing
      row.push(t);
    }
    grid.push(row);
  }
  const s = {
    seed, rng, day: 1, hour: 6, speed: 1, paused: false,
    screen: 'title', over: null, win: false,
    resources: { wood: 45, stone: 25, food: 70, water: 45, gold: 35, iron: 0, herbs: 8, tools: 2, planks: 0, cloth: 0 },
    caps: { food: 200, water: 120, wood: 300, stone: 300 },
    research: 0, techs: new Set(),
    buildings: [], colonists: [], grid,
    modifiers: { blizzard: 0, drought: 0 },
    merchant: { active: false, daysLeft: 0 },
    event: null, eventCooldown: 3,
    log: ['Welcome to Emberfall. Build homes, farms and workshops — and survive the winter.'],
    stats: { built: 0, researched: 0, events: 0, trades: 0, deaths: 0, wintersSurvived: 0, harvested: 0 },
    nextBuildingId: 1, nextColonistId: 1,
    objectivesDone: new Set(), selected: null, selectedColonist: null,
    panel: null, buildOpen: false, hover: null, message: '',
  };
  // Starting settlement: a house, a farm, a lumber camp, a well.
  placeBuilding(s, 'house', 7, 5, true);
  placeBuilding(s, 'farm', 6, 4, true);
  placeBuilding(s, 'lumber', 11, 3, true);
  placeBuilding(s, 'well', 8, 6, true);
  COLONIST_NAMES.forEach(([name, job], i) => {
    s.colonists.push({
      id: s.nextColonistId++, name, job, skill: 1 + ((rng() * 4) | 0),
      x: 6 + (i % 4), y: 5 + ((i / 4) | 0), tx: 7, ty: 5,
      health: 80 + ((rng() * 20) | 0), happiness: 65 + ((rng() * 25) | 0),
      home: 1, work: null,
    });
  });
  assignWorkers(s);
  return s;
}

export function buildingAt(s, x, y) {
  return s.buildings.find(b => b.x === x && b.y === y);
}
export function terrainAt(s, x, y) {
  if (x < 0 || y < 0 || x >= TILE_W || y >= TILE_H) return 'water';
  return s.grid[y][x];
}
export function canPlace(s, typeId, x, y) {
  const def = BUILDINGS.find(b => b.id === typeId);
  if (!def) return { ok: false, why: 'Unknown building' };
  if (x < 0 || y < 0 || x >= TILE_W || y >= TILE_H) return { ok: false, why: 'Outside the map' };
  const t = terrainAt(s, x, y);
  if (t === 'water') return { ok: false, why: 'Cannot build on water' };
  if (buildingAt(s, x, y)) return { ok: false, why: 'Tile occupied' };
  if (def.needs === 'fertile' && t !== 'fertile' && t !== 'grass') return { ok: false, why: def.name + ' needs meadow or rich soil' };
  if (def.needs === 'forest' && t !== 'forest') return { ok: false, why: def.name + ' needs pinewood' };
  if (def.needs === 'rock' && t !== 'rock') return { ok: false, why: def.name + ' needs rocky ground' };
  for (const [res, cost] of Object.entries(def.cost)) {
    if ((s.resources[res] ?? 0) < cost) return { ok: false, why: `Need ${cost} ${res}` };
  }
  return { ok: true };
}
export function placeBuilding(s, typeId, x, y, free = false) {
  const def = BUILDINGS.find(b => b.id === typeId);
  if (!def) return false;
  if (!free) {
    const chk = canPlace(s, typeId, x, y);
    if (!chk.ok) { s.message = chk.why; return false; }
    for (const [res, cost] of Object.entries(def.cost)) s.resources[res] -= cost;
  }
  s.buildings.push({ id: s.nextBuildingId++, type: typeId, x, y, workers: [], level: 1 });
  s.stats.built++;
  assignWorkers(s);
  return true;
}

const JOB_BUILDING = {
  Farmer: 'farm', Lumberjack: 'lumber', Miner: 'mine', Builder: 'workshop',
  Cook: 'granary', Healer: 'infirmary', Guard: 'watchtower', Scholar: 'school',
  Trader: 'market', Herbalist: 'herb', Weaver: 'weaver',
};
export function assignWorkers(s) {
  for (const b of s.buildings) b.workers = [];
  const defs = Object.fromEntries(BUILDINGS.map(b => [b.id, b]));
  for (const c of s.colonists) {
    const bt = JOB_BUILDING[c.job];
    c.work = null;
    if (!bt) continue;
    // Prefer a building of the matching type with a free slot; else any same-type.
    const candidates = s.buildings.filter(b => b.type === bt && b.workers.length < defs[bt].workers);
    if (candidates.length) {
      const b = candidates[0];
      b.workers.push(c.id);
      c.work = b.id;
      c.tx = b.x; c.ty = b.y;
    }
  }
  // Quarry workers: miners also staff the quarry if no mine exists.
  if (!s.buildings.some(b => b.type === 'mine')) {
    for (const c of s.colonists) {
      if (c.job === 'Miner' && !c.work) {
        const q = s.buildings.find(b => b.type === 'quarry' && b.workers.length < 2);
        if (q) { q.workers.push(c.id); c.work = q.id; c.tx = q.x; c.ty = q.y; }
      }
    }
  }
}

export function popCapacity(s) {
  return 4 + s.buildings.filter(b => b.type === 'house').length * 4;
}
export function avgHappiness(s) {
  if (!s.colonists.length) return 0;
  return Math.round(s.colonists.reduce((a, c) => a + c.happiness, 0) / s.colonists.length);
}
export function avgHealth(s) {
  if (!s.colonists.length) return 0;
  return Math.round(s.colonists.reduce((a, c) => a + c.health, 0) / s.colonists.length);
}
export function dailyProduction(s) {
  // Returns per-day rates (approx) for the stats panel.
  const out = { wood: 0, stone: 0, food: 0, water: 0, gold: 0, iron: 0, herbs: 0, tools: 0, planks: 0, cloth: 0 };
  const season = seasonOf(s.day);
  const mult = s.techs.has('steeltools') ? 1.25 : 1;
  const count = t => s.buildings.filter(b => b.type === t).reduce((a, b) => a + b.workers.length, 0);
  const farms = count('farm'), lumber = count('lumber'), quarry = count('quarry'), mine = count('mine');
  out.food += farms * (season === 'Winter' ? 0 : (s.modifiers.blizzard > 0 ? 2 : 8)) * (s.techs.has('irrigation') ? 1.5 : 1) * (s.techs.has('rotation') ? 1.15 : 1);
  out.wood += lumber * 6 * mult;
  out.stone += quarry * 5 * mult * (s.techs.has('masonry') ? 1.5 : 1);
  out.iron += mine * 3 * mult;
  out.water += count('well') * 6 * (s.techs.has('irrigation') ? 1.33 : 1) * (s.modifiers.drought > 0 ? 0.5 : 1);
  out.herbs += count('herb') * 4 * mult;
  out.gold += count('market') * 4 + Math.floor(s.colonists.length / 5);
  out.planks += count('sawmill') * 3 * (s.techs.has('guilds') ? 2 : 1);
  out.tools += count('workshop') * 2 * (s.techs.has('guilds') ? 2 : 1);
  out.cloth += count('weaver') * 3 * (s.techs.has('guilds') ? 2 : 1);
  out.research = count('school') * 3 * (s.techs.has('education') ? 2 : 1);
  return out;
}

// One game hour. Called 24x per day by the loop.
export function tickHour(s) {
  s.hour++;
  if (s.hour >= 24) { s.hour = 0; s.day++; onNewDay(s); }
  const prod = dailyProduction(s);
  // Hourly trickle of production.
  for (const [k, v] of Object.entries(prod)) {
    if (k === 'research') { s.research += v / 24; continue; }
    s.resources[k] = Math.max(0, (s.resources[k] ?? 0) + v / 24);
  }
  // Sawmill / workshop consume inputs.
  const saw = s.buildings.filter(b => b.type === 'sawmill').reduce((a, b) => a + b.workers.length, 0);
  const ws = s.buildings.filter(b => b.type === 'workshop').reduce((a, b) => a + b.workers.length, 0);
  if (saw > 0) s.resources.wood = Math.max(0, s.resources.wood - (saw * 2 * 3) / 24);
  if (ws > 0) {
    s.resources.wood = Math.max(0, s.resources.wood - ws * 1 / 24);
    s.resources.iron = Math.max(0, s.resources.iron - ws * 1 / 24);
  }
  // Consumption: food + water per colonist per day.
  const eat = s.colonists.length * (seasonOf(s.day) === 'Winter' && !s.techs.has('winterstores') ? 1.25 : 1);
  s.resources.food = Math.max(0, s.resources.food - eat / 24);
  s.resources.water = Math.max(0, s.resources.water - (s.colonists.length * 0.7) / 24);
  // Caps.
  const foodCap = (s.buildings.some(b => b.type === 'granary') ? 320 : 200);
  s.resources.food = Math.min(s.resources.food, foodCap);
  s.resources.water = Math.min(s.resources.water, 120);
  // Colonist movement: drift toward target tile.
  for (const c of s.colonists) {
    const dx = c.tx - c.x, dy = c.ty - c.y;
    const d = Math.hypot(dx, dy);
    if (d > 0.05) { c.x += (dx / d) * 0.06; c.y += (dy / d) * 0.06; }
    else if (s.rng() < 0.02) { c.tx = Math.max(0, Math.min(TILE_W - 1, c.tx + ((s.rng() * 3) | 0) - 1)); c.ty = Math.max(0, Math.min(TILE_H - 1, c.ty + ((s.rng() * 3) | 0) - 1)); }
    // Mood drift.
    if (s.resources.food <= 0) { c.happiness = Math.max(5, c.happiness - 0.15); c.health = Math.max(5, c.health - 0.2); }
    else c.happiness = Math.min(100, c.happiness + 0.02);
  }
  // Starvation deaths.
  if (s.resources.food <= 0 && s.rng() < 0.002 && s.colonists.length > 0) {
    const weakest = [...s.colonists].sort((a, b) => a.health - b.health)[0];
    s.colonists = s.colonists.filter(c => c !== weakest);
    s.stats.deaths++;
    s.log.unshift(`💀 ${weakest.name} starved. The colony mourns.`);
    assignWorkers(s);
  }
  if (s.resources.water <= 0) for (const c of s.colonists) c.health = Math.max(5, c.health - 0.05);
  // Infirmary healing.
  const inf = s.buildings.filter(b => b.type === 'infirmary').reduce((a, b) => a + b.workers.length, 0);
  if (inf > 0) for (const c of s.colonists) c.health = Math.min(100, c.health + (s.techs.has('herbalism') ? 0.3 : 0.15) * inf);
  // Happiness from tavern.
  if (s.buildings.some(b => b.type === 'tavern')) for (const c of s.colonists) c.happiness = Math.min(100, c.happiness + 0.03);
  // Score / objectives.
  for (const o of OBJECTIVES) if (!s.objectivesDone.has(o.id) && o.check(s)) {
    s.objectivesDone.add(o.id);
    s.log.unshift(`✅ Objective complete: ${o.text}`);
  }
  if (scoreOf(s) >= 5000 && !s.win) { s.win = true; s.screen = 'over'; s.over = 'win'; s.log.unshift('🏆 Emberfall thrives! Victory!'); }
  if (s.colonists.length === 0) { s.screen = 'over'; s.over = 'lose'; }
}

function onNewDay(s) {
  const season = seasonOf(s.day);
  if (s.modifiers.blizzard > 0) s.modifiers.blizzard--;
  if (s.modifiers.drought > 0) s.modifiers.drought--;
  if (s.merchant.active) { s.merchant.daysLeft--; if (s.merchant.daysLeft <= 0) { s.merchant.active = false; s.log.unshift('The merchant packed up and left.'); } }
  // Winter survived check: first day of spring after a winter.
  if (season === 'Spring' && ((s.day - 1) % (DAYS_PER_SEASON * 4)) === 0 && s.day > 1) {
    s.stats.wintersSurvived++;
    s.log.unshift('🌸 Spring arrives — Emberfall survived another winter!');
  }
  // Births: happy, housed colonies grow.
  const cap = popCapacity(s);
  if (s.colonists.length < cap && avgHappiness(s) > 60 && s.resources.food > 30 && s.rng() < 0.25) {
    addColonist(s, 'Newborn');
  }
  // Random event every 3-6 days.
  s.eventCooldown--;
  if (s.eventCooldown <= 0 && s.rng() < 0.6) {
    const ev = EVENTS[(s.rng() * EVENTS.length) | 0];
    s.event = { id: ev.id, name: ev.name, desc: ev.desc, day: s.day };
    ev.effect(s);
    s.stats.events++;
    s.log.unshift(`${ev.name} — ${ev.desc}`);
    s.eventCooldown = 3 + ((s.rng() * 3) | 0);
  }
  // Merchant visits.
  if (!s.merchant.active && s.rng() < 0.15) {
    s.merchant.active = true; s.merchant.daysLeft = 3;
    s.log.unshift('🐫 A traveling merchant arrived! Open Trade to buy and sell.');
  }
}
export function researchTech(s, techId) {
  const t = TECHS.find(x => x.id === techId);
  if (!t || s.techs.has(techId)) return false;
  const tierOk = t.tier === 1 || (t.tier === 2 && s.techs.size >= 2) || (t.tier === 3 && s.techs.size >= 5);
  if (!tierOk) { s.message = 'Research more Tier ' + (t.tier - 1) + ' techs first.'; return false; }
  if (s.research < t.cost) { s.message = `Need ${t.cost} research (have ${Math.floor(s.research)}).`; return false; }
  s.research -= t.cost;
  s.techs.add(techId);
  s.stats.researched++;
  s.log.unshift(`🔬 Researched ${t.name}!`);
  return true;
}

export function trade(s, goodId, qty, buy) {
  const g = TRADE_GOODS.find(x => x.id === goodId);
  if (!g) return false;
  const price = (buy ? g.buy : g.sell) * (s.techs.has('cartography') && buy ? 0.8 : 1);
  const total = Math.round(price * qty);
  if (buy) {
    if (s.resources.gold < total) { s.message = 'Not enough gold.'; return false; }
    s.resources.gold -= total; s.resources[goodId] = (s.resources[goodId] ?? 0) + qty;
  } else {
    if ((s.resources[goodId] ?? 0) < qty) { s.message = 'Not enough ' + goodId + '.'; return false; }
    s.resources[goodId] -= qty; s.resources.gold += total;
  }
  s.stats.trades++;
  s.log.unshift(`${buy ? 'Bought' : 'Sold'} ${qty} ${goodId} for ${total} gold.`);
  return true;
}

export function saveGame(s) {
  try {
    const copy = { ...s, rng: undefined, techs: [...s.techs], objectivesDone: [...s.objectivesDone] };
    localStorage.setItem('emberfall-save-v1', JSON.stringify(copy));
    s.message = 'Game saved.';
    return true;
  } catch { s.message = 'Save failed.'; return false; }
}
export function loadGame() {
  try {
    const raw = localStorage.getItem('emberfall-save-v1');
    if (!raw) return null;
    const data = JSON.parse(raw);
    data.techs = new Set(data.techs);
    data.objectivesDone = new Set(data.objectivesDone);
    data.rng = makeRng(data.seed + data.day);
    data.screen = 'play';
    return data;
  } catch { return null; }
}
