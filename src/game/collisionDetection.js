import {
  CELL_HEIGHT,
  CELL_WIDTH,
  GRID_COLS,
  GRID_OFFSET_X,
  GRID_OFFSET_Y,
  GRID_ROWS,
} from './constants.js';

export function getCellCenter(row, col) {
  return {
    x: GRID_OFFSET_X + col * CELL_WIDTH + CELL_WIDTH / 2,
    y: GRID_OFFSET_Y + row * CELL_HEIGHT + CELL_HEIGHT / 2,
  };
}

export function getCellFromPoint(x, y) {
  const col = Math.floor((x - GRID_OFFSET_X) / CELL_WIDTH);
  const row = Math.floor((y - GRID_OFFSET_Y) / CELL_HEIGHT);
  if (row < 0 || row >= GRID_ROWS || col < 0 || col >= GRID_COLS) return null;
  return { row, col };
}

export function circleIntersectsRect(cx, cy, r, rx, ry, rw, rh) {
  const nearestX = Math.max(rx, Math.min(cx, rx + rw));
  const nearestY = Math.max(ry, Math.min(cy, ry + rh));
  const dx = cx - nearestX;
  const dy = cy - nearestY;
  return dx * dx + dy * dy <= r * r;
}

export function findProjectileHit(proj, enemies) {
  if (proj.fromEnemy) return null;
  const px = proj.x;
  const py = proj.y;
  const pr = proj.radius;

  let closest = null;
  let minX = Infinity;

  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e.dead || e.row !== proj.row) continue;
    const hitRadius = e.isBoss ? 46 : e.type === 'troll' ? 32 : e.flying ? 27 : 26;
    const ey = e.flying ? e.y - 26 : e.y;
    const dx = px - e.x;
    const dy = py - ey;
    // Allow generous lane hit detection on y since projectiles travel straight down the row
    if (Math.abs(dx) <= hitRadius + pr && Math.abs(dy) <= 46) {
      if (e.x < minX) {
        minX = e.x;
        closest = e;
      }
    }
  }
  return closest;
}

export function findEnemyProjectileHit(proj, plants) {
  if (!proj.fromEnemy) return null;
  for (let i = 0; i < plants.length; i++) {
    const p = plants[i];
    if (p.dead || p.row !== proj.row) continue;
    if (Math.abs(proj.x - p.x) <= 34 && Math.abs(proj.y - p.y) <= 34) {
      return p;
    }
  }
  return null;
}

export function findEnemyBiteTarget(enemy, plants) {
  // Flying bats glide straight over Thorn Walls and Bomb Berries!
  let closest = null;
  let bestDist = Infinity;

  for (let i = 0; i < plants.length; i++) {
    const p = plants[i];
    if (p.dead || p.row !== enemy.row) continue;
    if (enemy.flying && (p.type === 'thornwall' || p.type === 'bombberry')) {
      continue;
    }
    const dx = enemy.x - p.x;
    // Enemy stops to bite when approaching slightly right of plant center
    if (dx >= -22 && dx <= (enemy.isBoss ? 58 : 42)) {
      if (dx < bestDist) {
        bestDist = dx;
        closest = p;
      }
    }
  }
  return closest;
}

export function findEnemiesInRadius(cx, cy, radiusPx, enemies) {
  const hits = [];
  const r2 = radiusPx * radiusPx;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e.dead) continue;
    const ey = e.flying ? e.y - 18 : e.y;
    const dx = e.x - cx;
    const dy = ey - cy;
    if (dx * dx + dy * dy <= r2) {
      hits.push(e);
    }
  }
  return hits;
}

export function findSunAtPoint(x, y, sunOrbs, hitRadius = 38) {
  for (let i = sunOrbs.length - 1; i >= 0; i--) {
    const s = sunOrbs[i];
    if (s.collected) continue;
    const dx = x - s.x;
    const dy = y - s.y;
    if (dx * dx + dy * dy <= hitRadius * hitRadius) {
      return s;
    }
  }
  return null;
}
