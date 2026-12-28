import { CELL_WIDTH, PLANT_DEFS } from './constants.js';
import { findEnemiesInRadius, getCellCenter } from './collisionDetection.js';

let nextPlantId = 1;

export function createPlant(type, row, col) {
  const def = PLANT_DEFS[type];
  const { x, y } = getCellCenter(row, col);
  return {
    id: nextPlantId++,
    type,
    row,
    col,
    x,
    y,
    hp: def.hp,
    maxHp: def.hp,
    dead: false,
    age: 0,
    bobOffset: Math.random() * Math.PI * 2,
    fireTimer: def.fireRate ? 0.35 : 0,
    sunTimer: def.firstSunDelay || 0,
    glowAmount: 0,
    attackAnim: 0, // 0..1 squash/recoil timer
    hitFlash: 0,
    fuseTimer: type === 'bombberry' ? def.fuseTime : 0,
    placePop: 1, // bounce-in animation when planted
  };
}

export function hasTargetInLane(plant, enemies) {
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e.dead || e.row !== plant.row) continue;
    if (e.x >= plant.x - 16 && e.x <= 1255) {
      return true;
    }
  }
  return false;
}

export function updatePlants(dt, state, callbacks) {
  const { plants, enemies } = state;

  for (let i = plants.length - 1; i >= 0; i--) {
    const p = plants[i];
    if (p.dead) {
      plants.splice(i, 1);
      continue;
    }

    const def = PLANT_DEFS[p.type];
    p.age += dt;
    if (p.placePop > 0) p.placePop = Math.max(0, p.placePop - dt * 4.2);
    if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt * 5);
    if (p.attackAnim > 0) p.attackAnim = Math.max(0, p.attackAnim - dt * 3.8);

    // Sunflower Guardian: produces glowing collectible Sun Orbs
    if (p.type === 'sunflower') {
      p.sunTimer -= dt;
      if (p.sunTimer < 1.6 && p.sunTimer > 0) {
        p.glowAmount = Math.min(1, (1.6 - p.sunTimer) / 1.6);
      } else if (p.sunTimer <= 0) {
        p.sunTimer = def.sunInterval;
        p.glowAmount = 0;
        p.attackAnim = 1;
        callbacks.spawnSunOrb(p.x + (Math.random() - 0.5) * 18, p.y - 12, def.sunAmount, 'plant');
      }
      continue;
    }

    // Bomb Berry: swells & detonates in a juicy 3x3 AoE explosion
    if (p.type === 'bombberry') {
      p.fuseTimer -= dt;
      p.glowAmount = 1 - Math.max(0, p.fuseTimer / def.fuseTime);
      if (p.fuseTimer <= 0) {
        const radiusPx = def.blastRadius * CELL_WIDTH;
        const victims = findEnemiesInRadius(p.x, p.y, radiusPx, enemies);
        for (const e of victims) {
          // Slight falloff? Keep strong so it always feels awesome!
          callbacks.damageEnemy(e, def.blastDamage, { kind: 'explosion' });
        }
        callbacks.spawnExplosion(p.x, p.y, radiusPx);
        callbacks.shake(12, 0.38);
        callbacks.playExplosion();
        p.dead = true;
        plants.splice(i, 1);
      }
      continue;
    }

    // Ranged shooters (Peashooter, Ice Flower, Fire Flower)
    if (def.fireRate > 0) {
      p.fireTimer -= dt;
      if (p.fireTimer <= 0 && hasTargetInLane(p, enemies)) {
        p.fireTimer = def.fireRate;
        p.attackAnim = 1;
        callbacks.spawnProjectile({
          type: def.projectileType,
          row: p.row,
          x: p.x + 30,
          y: p.y - 12,
          speed: def.projectileSpeed,
          damage: def.damage,
          slowFactor: def.slowFactor || 0,
          slowDuration: def.slowDuration || 0,
          burnDps: def.burnDps || 0,
          burnDuration: def.burnDuration || 0,
          shieldMultiplier: def.shieldMultiplier || 1,
          fromEnemy: false,
        });
        callbacks.playShoot(def.projectileType);
      }
    }
  }
}

export function damagePlant(plant, amount, callbacks) {
  if (!plant || plant.dead) return;
  plant.hp -= amount;
  plant.hitFlash = 1;
  callbacks.spawnLeafParticles(plant.x, plant.y, plant.type, 4);
  if (plant.hp <= 0) {
    plant.hp = 0;
    plant.dead = true;
    callbacks.spawnLeafParticles(plant.x, plant.y, plant.type, 14);
  }
}
