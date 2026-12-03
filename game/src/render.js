// Emberfall Colony — canvas map renderer (top-down tile settlement).
import { TILE_W, TILE_H, TERRAIN, BUILDINGS, seasonOf } from './data.js';
import { buildingAt, terrainAt } from './sim.js';

const TILE = 52; // 16*52=832 wide, 12*52=624 tall
const BUILDING_DEF = Object.fromEntries(BUILDINGS.map(b => [b.id, b]));

export function drawMap(ctx, s, time) {
  const season = seasonOf(s.day);
  const W = TILE_W * TILE, H = TILE_H * TILE;
  ctx.clearRect(0, 0, W, H);
  // Tiles.
  for (let y = 0; y < TILE_H; y++) {
    for (let x = 0; x < TILE_W; x++) {
      let t = terrainAt(s, x, y);
      if (season === 'Winter' && t !== 'water') t = 'snow';
      const def = TERRAIN[t];
      ctx.fillStyle = (x + y) % 2 === 0 ? def.color : def.dark;
      ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
      ctx.strokeStyle = 'rgba(0,0,0,0.08)';
      ctx.strokeRect(x * TILE + 0.5, y * TILE + 0.5, TILE, TILE);
      ctx.font = '20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (t === 'forest') ctx.fillText('🌲', x * TILE + TILE / 2, y * TILE + TILE / 2);
      else if (t === 'rock') ctx.fillText('🪨', x * TILE + TILE / 2, y * TILE + TILE / 2 + 4);
      else if (t === 'fertile') ctx.fillText('🌱', x * TILE + TILE / 2, y * TILE + TILE / 2);
      else if (t === 'water') {
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillText('≈', x * TILE + TILE / 2, y * TILE + TILE / 2);
      }
    }
  }
  // Placement ghost.
  if (s.selected && s.hover) {
    const { x, y } = s.hover;
    const def = BUILDING_DEF[s.selected];
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
    ctx.font = '28px sans-serif';
    ctx.fillText(def.icon, x * TILE + TILE / 2, y * TILE + TILE / 2);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(x * TILE + 1, y * TILE + 1, TILE - 2, TILE - 2);
    ctx.lineWidth = 1;
  }
  // Buildings.
  for (const b of s.buildings) {
    const def = BUILDING_DEF[b.type];
    const cx = b.x * TILE + TILE / 2, cy = b.y * TILE + TILE / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(cx, cy + 16, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.font = '30px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(def.icon, cx, cy - 2);
    ctx.font = '11px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText('👷'.repeat(Math.min(3, b.workers.length)), cx, cy + 20);
    if (s.modifiers.blizzard > 0) {
      ctx.fillStyle = 'rgba(220,235,245,0.25)';
      ctx.fillRect(b.x * TILE, b.y * TILE, TILE, TILE);
    }
  }
  // Selected building highlight.
  if (s.selectedBuilding) {
    ctx.strokeStyle = '#ffd54a'; ctx.lineWidth = 3;
    ctx.strokeRect(s.selectedBuilding.x * TILE + 2, s.selectedBuilding.y * TILE + 2, TILE - 4, TILE - 4);
    ctx.lineWidth = 1;
  }
  // Colonists: colored walkers with initials.
  const colors = ['#e74c3c', '#3498db', '#f39c12', '#9b59b6', '#1abc9c', '#e67e22', '#2ecc71', '#fd79a8'];
  for (const c of s.colonists) {
    const bob = Math.sin(time / 180 + c.id * 1.7) * 2;
    const px = c.x * TILE + TILE / 2, py = c.y * TILE + TILE / 2 + bob;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.ellipse(px, py + 12, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = colors[c.id % colors.length];
    ctx.beginPath(); ctx.arc(px, py, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(c.name[0], px, py + 0.5);
    ctx.lineWidth = 1;
    if (c.health < 40) { ctx.font = '13px sans-serif'; ctx.fillText('🤒', px + 12, py - 10); }
  }
  // Snowfall in winter.
  if (season === 'Winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 60; i++) {
      const sx = ((i * 137.5 + time * 0.05) % (W + 20)) - 10;
      const sy = ((i * 89.3 + time * 0.12) % (H + 20)) - 10;
      ctx.fillRect(sx, sy, 3, 3);
    }
  }
  // Night tint.
  if (s.hour < 6 || s.hour >= 20) {
    ctx.fillStyle = 'rgba(10,15,40,0.28)';
    ctx.fillRect(0, 0, W, H);
  }
}

export function tileFromEvent(canvas, evt) {
  const r = canvas.getBoundingClientRect();
  const x = Math.floor(((evt.clientX - r.left) / r.width) * TILE_W);
  const y = Math.floor(((evt.clientY - r.top) / r.height) * TILE_H);
  return { x, y };
}
export const MAP_W = TILE_W * TILE;
export const MAP_H = TILE_H * TILE;
