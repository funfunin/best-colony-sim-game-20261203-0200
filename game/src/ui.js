// Emberfall Colony — DOM panels: HUD, build menu, research, trade, colonists, stats.
import { RESOURCES, BUILDINGS, TECHS, JOBS, OBJECTIVES, TRADE_GOODS, seasonOf, seasonDay, scoreOf } from './data.js';
import { popCapacity, avgHappiness, avgHealth, dailyProduction, researchTech, trade, buildingAt } from './sim.js';

const $ = id => document.getElementById(id);
const fmt = n => Math.floor(n).toLocaleString('en-US');
const costStr = cost => Object.entries(cost).map(([r, v]) => `${v} ${r}`).join(' · ');

export function initUI(s, hooks) {
  // Build menu.
  const bm = $('buildmenu');
  bm.innerHTML = '';
  for (const b of BUILDINGS) {
    const btn = document.createElement('button');
    btn.className = 'bld';
    btn.dataset.building = b.id;
    btn.title = `${b.name}: ${b.desc} — Cost: ${costStr(b.cost)}`;
    btn.innerHTML = `<span class="ic">${b.icon}</span><span class="nm">${b.name}</span><span class="cs">${costStr(b.cost)}</span>`;
    btn.addEventListener('click', () => hooks.selectBuilding(b.id));
    bm.appendChild(btn);
  }
  // Controls.
  $('btn-pause').addEventListener('click', hooks.togglePause);
  $('btn-speed').addEventListener('click', hooks.cycleSpeed);
  $('btn-save').addEventListener('click', hooks.save);
  $('btn-load').addEventListener('click', hooks.load);
  $('btn-research').addEventListener('click', () => hooks.openPanel('research'));
  $('btn-trade').addEventListener('click', () => hooks.openPanel('trade'));
  $('btn-colonists').addEventListener('click', () => hooks.openPanel('colonists'));
  $('btn-stats').addEventListener('click', () => hooks.openPanel('stats'));
  $('btn-help').addEventListener('click', () => hooks.openPanel('help'));
  $('btn-start').addEventListener('click', hooks.startGame);
  $('btn-restart').addEventListener('click', hooks.restart);
  $('btn-title').addEventListener('click', hooks.toTitle);
  document.querySelectorAll('[data-close]').forEach(el =>
    el.addEventListener('click', hooks.closePanel));
  $('event-dismiss').addEventListener('click', () => { s.event = null; $('eventbanner').classList.add('hidden'); });
  document.addEventListener('keydown', e => {
    if (e.key === ' ') { e.preventDefault(); hooks.togglePause(); }
    else if (e.key === '1') hooks.cycleSpeed();
    else if (e.key === 'b' || e.key === 'B') hooks.toggleBuildMenu();
    else if (e.key === 'r' || e.key === 'R') hooks.openPanel('research');
    else if (e.key === 't' || e.key === 'T') hooks.openPanel('trade');
    else if (e.key === 'Escape') { hooks.closePanel(); hooks.selectBuilding(null); }
  });
}

export function updateHUD(s) {
  $('clock').textContent = `Day ${s.day} · ${seasonOf(s.day)} ${seasonDay(s.day)}/10 · ${String(s.hour).padStart(2, '0')}:00 ${s.hour < 6 || s.hour >= 20 ? '🌙' : '☀️'}`;
  $('score').textContent = `Score ${fmt(scoreOf(s))}`;
  const res = $('resources');
  res.innerHTML = RESOURCES.map(r =>
    `<span class="res" title="${r.name}"><b>${r.icon}</b> ${fmt(s.resources[r.id] ?? 0)}</span>`).join('');
  $('ind-pop').textContent = `${s.colonists.length}/${popCapacity(s)}`;
  $('ind-happy').textContent = `${avgHappiness(s)}%`;
  $('ind-health').textContent = `${avgHealth(s)}%`;
  const prod = dailyProduction(s);
  $('ind-food').textContent = `${prod.food >= 0 ? '+' : ''}${fmt(prod.food)}/day`;
  $('ind-research').textContent = `${fmt(s.research)} (+${fmt(prod.research || 0)}/day)`;
  $('ind-gold').textContent = `${fmt(s.resources.gold)} (+${fmt(prod.gold)}/day)`;
  $('btn-pause').textContent = s.paused ? '▶ Resume' : '⏸ Pause';
  $('btn-speed').textContent = `Speed ${s.speed}×`;
  $('btn-trade').disabled = !s.merchant.active && !s.buildings.some(b => b.type === 'market');
  $('btn-trade').textContent = s.merchant.active ? '🐫 Trade (merchant here!)' : '🐫 Trade';
  // Objectives.
  $('objectives').innerHTML = OBJECTIVES.map(o =>
    `<li class="${s.objectivesDone.has(o.id) ? 'done' : ''}">${s.objectivesDone.has(o.id) ? '✅' : '⬜'} ${o.text}</li>`).join('');
  // Log.
  $('log').innerHTML = s.log.slice(0, 8).map(l => `<div>${escapeHtml(l)}</div>`).join('');
  // Message toast.
  if (s.message) { $('message').textContent = s.message; $('message').classList.remove('hidden'); }
  else $('message').classList.add('hidden');
  // Build menu selection + affordability.
  document.querySelectorAll('#buildmenu .bld').forEach(btn => {
    const b = BUILDINGS.find(x => x.id === btn.dataset.building);
    btn.classList.toggle('sel', s.selected === b.id);
    const afford = Object.entries(b.cost).every(([r, v]) => (s.resources[r] ?? 0) >= v);
    btn.classList.toggle('poor', !afford);
  });
  $('buildpanel').classList.toggle('open', s.buildOpen);
  // Event banner.
  const eb = $('eventbanner');
  if (s.event) {
    $('event-title').textContent = s.event.name;
    $('event-desc').textContent = s.event.desc;
    eb.classList.remove('hidden');
  } else eb.classList.add('hidden');
  // Screens.
  $('titlescreen').classList.toggle('hidden', s.screen !== 'title');
  $('overscreen').classList.toggle('hidden', s.screen !== 'over');
  if (s.screen === 'over') {
    $('over-title').textContent = s.over === 'win' ? '🏆 Emberfall Thrives!' : '💀 The Colony Has Fallen';
    $('over-text').textContent = s.over === 'win'
      ? `Victory! Score ${fmt(scoreOf(s))} on day ${s.day} with ${s.colonists.length} colonists.`
      : `After ${s.day} days, no colonists remain. Score ${fmt(scoreOf(s))}. Try again — winter is coming.`;
  }
  // Panels.
  renderPanel(s);
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function renderPanel(s) {
  const p = s.panel;
  for (const name of ['research', 'trade', 'colonists', 'stats', 'help']) {
    $('modal-' + name).classList.toggle('hidden', p !== name);
  }
  if (p === 'research') renderResearch(s);
  if (p === 'trade') renderTrade(s);
  if (p === 'colonists') renderColonists(s);
  if (p === 'stats') renderStats(s);
}

function renderResearch(s) {
  const el = $('research-list');
  el.innerHTML = TECHS.map(t => {
    const done = s.techs.has(t.id);
    const tierOk = t.tier === 1 || (t.tier === 2 && s.techs.size >= 2) || (t.tier === 3 && s.techs.size >= 5);
    return `<div class="tech ${done ? 'done' : ''} ${!tierOk && !done ? 'locked' : ''}">
      <div class="t-head"><span>${t.icon} ${t.name}</span><span class="tier">Tier ${t.tier} · ${t.cost} 🔬</span></div>
      <div class="t-desc">${t.desc}</div>
      <button data-tech="${t.id}" ${done || !tierOk || s.research < t.cost ? 'disabled' : ''}>${done ? 'Researched ✓' : 'Research'}</button>
    </div>`;
  }).join('');
  el.querySelectorAll('button[data-tech]').forEach(btn =>
    btn.addEventListener('click', () => { researchTech(s, btn.dataset.tech); updateHUD(s); }));
  $('research-points').textContent = `Research points: ${fmt(s.research)}`;
}

function renderTrade(s) {
  const el = $('trade-list');
  const price = g => Math.round((s.techs.has('cartography') ? g.buy * 0.8 : g.buy));
  el.innerHTML = TRADE_GOODS.map(g => {
    const res = RESOURCES.find(r => r.id === g.id);
    return `<div class="trade-row">
      <span>${res.icon} ${res.name} — have ${fmt(s.resources[g.id] ?? 0)}</span>
      <span>Buy ${price(g)}g · Sell ${g.sell}g</span>
      <span><button data-buy="${g.id}">Buy 5</button> <button data-sell="${g.id}">Sell 5</button></span>
    </div>`;
  }).join('');
  el.querySelectorAll('button[data-buy]').forEach(btn =>
    btn.addEventListener('click', () => { trade(s, btn.dataset.buy, 5, true); updateHUD(s); }));
  el.querySelectorAll('button[data-sell]').forEach(btn =>
    btn.addEventListener('click', () => { trade(s, btn.dataset.sell, 5, false); updateHUD(s); }));
  $('trade-gold').textContent = `Your gold: ${fmt(s.resources.gold)}${s.merchant.active ? ' — the caravan is in town (3 days)' : ' — no merchant right now; build a Market to trade anytime'}`;
}

function renderColonists(s) {
  const el = $('colonist-list');
  el.innerHTML = s.colonists.map(c => `<div class="col-row">
    <span class="col-name">${escapeHtml(c.name)}</span>
    <span>❤️ ${Math.round(c.health)} 😊 ${Math.round(c.happiness)} · Skill ${c.skill}</span>
    <select data-col="${c.id}">${JOBS.map(j => `<option ${j === c.job ? 'selected' : ''}>${j}</option>`).join('')}</select>
  </div>`).join('');
  el.querySelectorAll('select[data-col]').forEach(sel =>
    sel.addEventListener('change', () => {
      const c = s.colonists.find(x => x.id === Number(sel.dataset.col));
      if (c) { c.job = sel.value; s.log.unshift(`${c.name} is now a ${c.job}.`); }
    }));
  $('colonist-count').textContent = `${s.colonists.length} colonists · room for ${popCapacity(s)}`;
}

function renderStats(s) {
  const prod = dailyProduction(s);
  $('stats-body').innerHTML = `
    <h3>📊 Colony Statistics</h3>
    <p>Day ${s.day} · ${seasonOf(s.day)} · Score <b>${fmt(scoreOf(s))}</b> · Population ${s.colonists.length}/${popCapacity(s)} · Happiness ${avgHappiness(s)}% · Health ${avgHealth(s)}%</p>
    <p>Buildings: ${s.buildings.length} (${s.buildings.map(b => BUILDINGS.find(x => x.id === b.type).name).join(', ') || 'none yet'})</p>
    <p>Technologies researched: ${s.techs.size}/10 — ${[...s.techs].map(id => TECHS.find(t => t.id === id).name).join(', ') || 'none yet'}</p>
    <h4>Daily production</h4>
    <p>${Object.entries(prod).filter(([, v]) => v).map(([k, v]) => `${k} ${v >= 0 ? '+' : ''}${fmt(v)}`).join(' · ') || 'Nothing yet — assign workers!'}</p>
    <h4>Record</h4>
    <p>Buildings built: ${s.stats.built} · Events survived: ${s.stats.events} · Trades: ${s.stats.trades} · Winters survived: ${s.stats.wintersSurvived} · Deaths: ${s.stats.deaths}</p>
    <p>Merchant: ${s.merchant.active ? 'in town for ' + s.merchant.daysLeft + ' more days' : 'away'} · Blizzard: ${s.modifiers.blizzard > 0 ? s.modifiers.blizzard + ' days left' : 'none'} · Drought: ${s.modifiers.drought > 0 ? s.modifiers.drought + ' days left' : 'none'}</p>`;
}
