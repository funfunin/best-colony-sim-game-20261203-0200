// Emberfall Colony — game data. All original names, no borrowed IP.
export const TILE_W = 16;
export const TILE_H = 12;

export const TERRAIN = {
  grass:   { name: 'Meadow',  color: '#7fae56', dark: '#6d9c48' },
  fertile: { name: 'Rich Soil', color: '#8fae3e', dark: '#7d9c33' },
  forest:  { name: 'Pinewood', color: '#4d7d3a', dark: '#416e31' },
  rock:    { name: 'Rocky',   color: '#8d8d94', dark: '#7a7a81' },
  water:   { name: 'River',   color: '#4d8fc4', dark: '#3f7fb2' },
  snow:    { name: 'Snowfield', color: '#dfe8ee', dark: '#cdd9e2' },
};

export const RESOURCES = [
  { id: 'wood',   name: 'Wood',   icon: '🪵' },
  { id: 'stone',  name: 'Stone',  icon: '🪨' },
  { id: 'food',   name: 'Food',   icon: '🌾' },
  { id: 'water',  name: 'Water',  icon: '💧' },
  { id: 'gold',   name: 'Gold',   icon: '🪙' },
  { id: 'iron',   name: 'Iron',   icon: '⛓️' },
  { id: 'herbs',  name: 'Herbs',  icon: '🌿' },
  { id: 'tools',  name: 'Tools',  icon: '🔧' },
  { id: 'planks', name: 'Planks', icon: '🪜' },
  { id: 'cloth',  name: 'Cloth',  icon: '🧵' },
];

export const BUILDINGS = [
  { id: 'house',      name: 'House',       icon: '🏠', cost: { wood: 12, stone: 4 },  desc: '+4 population room. Colonists need a roof.', needs: 'any', workers: 0 },
  { id: 'farm',       name: 'Farm',        icon: '🌾', cost: { wood: 8, gold: 5 },    desc: 'Grows food. Idle in winter.', needs: 'fertile', workers: 2 },
  { id: 'lumber',     name: 'Lumber Camp', icon: '🪓', cost: { wood: 6 },             desc: 'Fells pinewood into wood.', needs: 'forest', workers: 2 },
  { id: 'quarry',     name: 'Quarry',      icon: '⛏️', cost: { wood: 10, food: 5 },   desc: 'Cuts stone from rocky ground.', needs: 'rock', workers: 2 },
  { id: 'mine',       name: 'Iron Mine',   icon: '⚒️', cost: { wood: 14, stone: 8 }, desc: 'Digs iron ore from the hills.', needs: 'rock', workers: 2 },
  { id: 'sawmill',    name: 'Sawmill',     icon: '🪚', cost: { wood: 10, stone: 6 },  desc: 'Saws wood into planks.', needs: 'any', workers: 1 },
  { id: 'granary',    name: 'Granary',     icon: '🏚️', cost: { wood: 16, stone: 8 }, desc: '+120 food storage, stops spoilage.', needs: 'any', workers: 1 },
  { id: 'workshop',   name: 'Workshop',    icon: '🔧', cost: { wood: 12, iron: 4 },   desc: 'Forges tools from wood and iron.', needs: 'any', workers: 1 },
  { id: 'market',     name: 'Market',      icon: '🏪', cost: { wood: 18, stone: 10, gold: 10 }, desc: 'Earns gold daily. Opens trade.', needs: 'any', workers: 1 },
  { id: 'infirmary',  name: 'Infirmary',   icon: '🏥', cost: { wood: 14, stone: 10, herbs: 6 }, desc: 'Heals the sick, fights plague.', needs: 'any', workers: 1 },
  { id: 'well',       name: 'Well',        icon: '⛲', cost: { stone: 10 },           desc: 'Draws clean water every day.', needs: 'any', workers: 1 },
  { id: 'watchtower', name: 'Watchtower',  icon: '🗼', cost: { wood: 16, stone: 12 }, desc: 'Spots raiders early. +defense.', needs: 'any', workers: 1 },
  { id: 'school',     name: 'School',      icon: '🏫', cost: { wood: 20, stone: 12, gold: 8 }, desc: 'Trains scholars, earns research.', needs: 'any', workers: 1 },
  { id: 'tavern',     name: 'Tavern',      icon: '🍺', cost: { wood: 16, planks: 6, gold: 6 }, desc: 'Raises happiness for everyone.', needs: 'any', workers: 1 },
  { id: 'herb',       name: 'Herb Garden', icon: '🌿', cost: { wood: 6, water: 4 },  desc: 'Grows healing herbs.', needs: 'fertile', workers: 1 },
  { id: 'weaver',     name: 'Weaver Hut',  icon: '🧵', cost: { wood: 10, gold: 4 },   desc: 'Spins cloth from flax.', needs: 'any', workers: 1 },
];

export const JOBS = ['Farmer', 'Lumberjack', 'Miner', 'Builder', 'Cook', 'Healer', 'Guard', 'Scholar', 'Trader', 'Herbalist', 'Weaver', 'Idle'];

export const COLONIST_NAMES = [
  ['Mara', 'Farmer'], ['Tomas', 'Lumberjack'], ['Elin', 'Farmer'], ['Bram', 'Miner'],
  ['Sefa', 'Cook'], ['Joren', 'Builder'], ['Nia', 'Healer'], ['Kito', 'Guard'],
  ['Petra', 'Scholar'], ['Alden', 'Trader'], ['Wren', 'Herbalist'], ['Dara', 'Weaver'],
  ['Milo', 'Builder'], ['Ines', 'Lumberjack'],
];

export const TECHS = [
  { id: 'irrigation', name: 'Irrigation', tier: 1, cost: 12, desc: 'Farms +50% food. Wells +2 water.', icon: '💧' },
  { id: 'rotation',   name: 'Crop Rotation', tier: 1, cost: 12, desc: 'Farms never exhaust the soil; +1 food each.', icon: '🌱' },
  { id: 'masonry',    name: 'Stone Masonry', tier: 1, cost: 14, desc: 'Quarries +50% stone. Buildings cost 10% less stone.', icon: '🧱' },
  { id: 'herbalism',  name: 'Herbal Medicine', tier: 2, cost: 22, desc: 'Infirmary heals twice as fast. Plague is weaker.', icon: '🌿' },
  { id: 'steeltools', name: 'Steel Tools', tier: 2, cost: 24, desc: 'All workers +25% output.', icon: '⚒️' },
  { id: 'cartography',name: 'Cartography', tier: 2, cost: 20, desc: 'Trade prices improve 20%. Merchants visit more often.', icon: '🗺️' },
  { id: 'fortify',    name: 'Fortifications', tier: 3, cost: 34, desc: 'Watchtowers stop raiders cold. +defense.', icon: '🛡️' },
  { id: 'education',  name: 'Public Schooling', tier: 3, cost: 32, desc: 'Schools earn double research. Children arrive faster.', icon: '📚' },
  { id: 'winterstores', name: 'Winter Stores', tier: 3, cost: 36, desc: 'Food never spoils. Winter consumption -25%.', icon: '❄️' },
  { id: 'guilds',     name: 'Craft Guilds', tier: 3, cost: 38, desc: 'Workshop + sawmill + weaver output doubled.', icon: '⚙️' },
];

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 10;

export const EVENTS = [
  { id: 'blizzard', name: '❄️ Blizzard', desc: 'A white storm buries Emberfall. Farms idle, everyone eats more.', effect: s => { s.modifiers.blizzard = 3; s.resources.food = Math.max(0, s.resources.food - 8); } },
  { id: 'fire', name: '🔥 Barn Fire', desc: 'A lantern tips over — a building catches fire!', effect: s => { s.resources.wood = Math.max(0, s.resources.wood - 15); s.resources.food = Math.max(0, s.resources.food - 10); if (s.buildings.length > 3) s.buildings.splice(1, 1); } },
  { id: 'plague', name: '🤒 Plague', desc: 'Fever spreads through the colony. The infirmary is working overtime.', effect: s => { for (const c of s.colonists) c.health = Math.max(20, c.health - (s.techs.has('herbalism') ? 10 : 25)); } },
  { id: 'raiders', name: '⚔️ Raiders', desc: 'Bandits demand tribute at the gate!', effect: s => { const def = s.buildings.filter(b => b.type === 'watchtower').length * (s.techs.has('fortify') ? 3 : 1) + s.colonists.filter(c => c.job === 'Guard').length; if (def >= 3) { s.resources.gold += 5; s.log.unshift('Guards drove the raiders off!'); } else { s.resources.gold = Math.max(0, s.resources.gold - 20); s.resources.food = Math.max(0, s.resources.food - 10); } } },
  { id: 'drought', name: '☀️ Drought', desc: 'The river runs low. Wells and farms suffer.', effect: s => { s.modifiers.drought = 4; s.resources.water = Math.max(0, s.resources.water - 12); } },
  { id: 'harvest', name: '🌻 Bountiful Harvest', desc: 'The fields overflow! Extra food for every farm.', effect: s => { s.resources.food += 10 * Math.max(1, s.buildings.filter(b => b.type === 'farm').length); } },
  { id: 'merchant', name: '🐫 Traveling Merchant', desc: 'A caravan from Dunmere arrives with goods to trade.', effect: s => { s.merchant.active = true; s.merchant.daysLeft = 3; } },
  { id: 'wolves', name: '🐺 Wolf Pack', desc: 'Wolves prowl the treeline at night.', effect: s => { const g = s.colonists.filter(c => c.job === 'Guard').length; if (g === 0) { const c = s.colonists[0]; if (c) c.health = Math.max(10, c.health - 30); } else s.log.unshift('Guards chased the wolves away.'); } },
  { id: 'birth', name: '👶 A New Arrival', desc: 'A baby is born in Emberfall! The colony grows.', effect: s => { addColonist(s, 'Newborn'); } },
  { id: 'wanderer', name: '🧳 Wandering Settler', desc: 'A traveler asks to join the colony.', effect: s => { addColonist(s, 'Wanderer'); } },
];

export const BABY_NAMES = ['Pip', 'Lia', 'Noor', 'Ash', 'Fen', 'Ivo', 'Runa', 'Tess', 'Odo', 'Liv'];
export function addColonist(s, kind) {
  const name = BABY_NAMES[(s.rng() * BABY_NAMES.length) | 0] + ' ' + kind;
  const jobs = ['Farmer', 'Lumberjack', 'Miner', 'Builder'];
  s.colonists.push({
    id: s.nextColonistId++, name, job: jobs[(s.rng() * jobs.length) | 0],
    skill: 1 + ((s.rng() * 3) | 0), x: 8, y: 6, tx: 8, ty: 6,
    health: 90, happiness: 70, home: null, work: null,
  });
  s.log.unshift(`${name} joined Emberfall.`);
}

export const TRADE_GOODS = [
  { id: 'wood', buy: 2, sell: 1 }, { id: 'stone', buy: 2, sell: 1 },
  { id: 'food', buy: 2, sell: 1 }, { id: 'water', buy: 1, sell: 1 },
  { id: 'iron', buy: 5, sell: 3 }, { id: 'herbs', buy: 4, sell: 2 },
  { id: 'tools', buy: 8, sell: 5 }, { id: 'planks', buy: 4, sell: 2 },
  { id: 'cloth', buy: 4, sell: 2 },
];

export const OBJECTIVES = [
  { id: 'pop20', text: 'Reach 20 colonists', check: s => s.colonists.length >= 20 },
  { id: 'build8', text: 'Build 8 buildings', check: s => s.buildings.length >= 8 },
  { id: 'tech4', text: 'Research 4 technologies', check: s => s.techs.size >= 4 },
  { id: 'winter', text: 'Survive a full winter', check: s => s.stats.wintersSurvived >= 1 },
  { id: 'gold100', text: 'Hold 100 gold', check: s => s.resources.gold >= 100 },
  { id: 'score', text: 'Reach score 5000 (victory)', check: s => scoreOf(s) >= 5000 },
];

export function scoreOf(s) {
  return s.colonists.length * 120 + s.buildings.length * 80 + s.techs.size * 150
    + Math.floor(s.resources.gold) + s.day * 12 + s.stats.events * 10;
}

export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % 4];
}
export function seasonDay(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

// Deterministic RNG (mulberry32), serializable via state.seed.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
