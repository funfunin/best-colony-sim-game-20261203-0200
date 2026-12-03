// Emberfall Colony — deterministic screenshot staging behind ?shot=...
// Each shot plays the real simulation forward from a fresh seeded world, so the
// frame is what a real game looks like and the same seed always gives the same frame.
import { newState, placeBuilding, tickHour, researchTech, assignWorkers } from './sim.js';
import { BUILDINGS } from './data.js';

const DAY_STEPS = 24; // tickHour calls per day

function fastForward(s, days) {
  for (let i = 0; i < days * DAY_STEPS; i++) tickHour(s);
}

function freePlace(s, type, x, y) {
  // Give the staging colony the resources it needs, then build for real.
  const def = BUILDINGS.find(b => b.id === type);
  for (const [r, v] of Object.entries(def.cost)) s.resources[r] = Math.max(s.resources[r] ?? 0, v + 20);
  placeBuilding(s, type, x, y, true); // staging build: free, terrain rules waived
}

export function applyShot(s, shot) {
  if (shot === 'title') {
    s.screen = 'title';
    return;
  }
  s.screen = 'play';
  s.paused = true;
  if (shot === 'build') {
    // A thriving mid-spring colony with the build menu open over the map.
    freePlace(s, 'farm', 6, 7);
    freePlace(s, 'farm', 9, 4);
    freePlace(s, 'house', 7, 7);
    freePlace(s, 'house', 9, 6);
    freePlace(s, 'sawmill', 8, 4);
    freePlace(s, 'granary', 6, 6);
    freePlace(s, 'market', 9, 5);
    freePlace(s, 'school', 7, 3);
    fastForward(s, 6);
    s.buildOpen = true;
    s.selected = 'farm';
    s.hover = { x: 10, y: 7 };
    s.message = 'Click a tile to place the Farm.';
  } else if (shot === 'winter') {
    // Deep winter, blizzard raging, snow on every tile.
    freePlace(s, 'house', 7, 7);
    freePlace(s, 'house', 9, 6);
    freePlace(s, 'farm', 6, 7);
    freePlace(s, 'infirmary', 8, 4);
    freePlace(s, 'watchtower', 10, 5);
    freePlace(s, 'granary', 6, 6);
    freePlace(s, 'tavern', 9, 4);
    freePlace(s, 'school', 7, 3);
    fastForward(s, 30); // reach winter (day 31)
    s.modifiers.blizzard = 3;
    s.event = { id: 'blizzard', name: '❄️ Blizzard', desc: 'A white storm buries Emberfall. Farms idle, everyone eats more.', day: s.day };
    s.resources.food = 96;
    s.log.unshift('❄️ Blizzard — A white storm buries Emberfall. Farms idle, everyone eats more.');
  } else if (shot === 'stats') {
    // A large late colony with research + trade open: stats modal visible.
    freePlace(s, 'house', 7, 7);
    freePlace(s, 'house', 9, 6);
    freePlace(s, 'house', 6, 5);
    freePlace(s, 'farm', 6, 7);
    freePlace(s, 'farm', 9, 4);
    freePlace(s, 'farm', 10, 7);
    freePlace(s, 'lumber', 12, 3);
    freePlace(s, 'quarry', 12, 8);
    freePlace(s, 'mine', 13, 9);
    freePlace(s, 'sawmill', 8, 4);
    freePlace(s, 'workshop', 8, 7);
    freePlace(s, 'market', 9, 5);
    freePlace(s, 'infirmary', 7, 3);
    freePlace(s, 'school', 10, 4);
    freePlace(s, 'tavern', 6, 6);
    freePlace(s, 'well', 8, 5);
    freePlace(s, 'watchtower', 11, 6);
    freePlace(s, 'herb', 10, 8);
    freePlace(s, 'weaver', 7, 6);
    fastForward(s, 18);
    s.research = 60;
    researchTech(s, 'irrigation');
    researchTech(s, 'rotation');
    researchTech(s, 'masonry');
    s.merchant.active = true;
    s.merchant.daysLeft = 2;
    s.panel = 'stats';
    s.log.unshift('🐫 A traveling merchant arrived! Open Trade to buy and sell.');
  }
  assignWorkers(s);
}
