import { findEnemyProjectileHit, findProjectileHit } from './collisionDetection.js';
import { damagePlant } from './plantLogic.js';
import { LOGICAL_WIDTH } from './constants.js';

let nextProjId = 1;

export function createProjectile(cfg) {
  return {
    id: nextProjId++,
    type: cfg.type, // 'pea' | 'ice' | 'fire' | 'spore'
    row: cfg.row,
    x: cfg.x,
    y: cfg.y,
    speed: cfg.speed,
    damage: cfg.damage,
    radius: cfg.type === 'fire' ? 14 : cfg.type === 'spore' ? 13 : 11,
    slowFactor: cfg.slowFactor || 0,
    slowDuration: cfg.slowDuration || 0,
    burnDps: cfg.burnDps || 0,
    burnDuration: cfg.burnDuration || 0,
    shieldMultiplier: cfg.shieldMultiplier || 1,
    fromEnemy: Boolean(cfg.fromEnemy),
    age: 0,
    dead: false,
  };
}

export function updateProjectiles(dt, state, callbacks) {
  const { projectiles, enemies, plants } = state;

  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    if (p.dead) {
      projectiles.splice(i, 1);
      continue;
    }

    p.age += dt;
    p.x += p.speed * dt;

    // Elemental trail particles
    if (p.type === 'fire' && Math.random() < 0.65) {
      callbacks.spawnEmbers(p.x - 8, p.y + (Math.random() - 0.5) * 6, 1);
    } else if (p.type === 'ice' && Math.random() < 0.5) {
      callbacks.spawnFrostSparkle(p.x - 6, p.y + (Math.random() - 0.5) * 6, 1);
    } else if (p.type === 'spore' && Math.random() < 0.55) {
      callbacks.spawnSporeTrail(p.x + 6, p.y + (Math.random() - 0.5) * 6);
    }

    if (p.x > LOGICAL_WIDTH + 40 || p.x < 80) {
      projectiles.splice(i, 1);
      continue;
    }

    if (p.fromEnemy) {
      const plantHit = findEnemyProjectileHit(p, plants);
      if (plantHit) {
        damagePlant(plantHit, p.damage, callbacks);
        callbacks.spawnHitBurst(p.x, p.y, 'spore');
        projectiles.splice(i, 1);
      }
      continue;
    }

    const hit = findProjectileHit(p, enemies);
    if (hit) {
      callbacks.damageEnemy(hit, p.damage, {
        kind: p.type,
        slowFactor: p.slowFactor,
        slowDuration: p.slowDuration,
        burnDps: p.burnDps,
        burnDuration: p.burnDuration,
        shieldMultiplier: p.shieldMultiplier,
      });
      callbacks.spawnHitBurst(p.x, p.y, p.type);
      projectiles.splice(i, 1);
    }
  }
}

export function spawnParticles(particles, count, factory) {
  // Keep particle budget healthy for smooth 60 FPS even on mobile
  if (particles.length > 260) return;
  for (let i = 0; i < count; i++) {
    particles.push(factory(i));
  }
}

export function updateParticles(dt, particles) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.life -= dt;
    if (pt.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    if (pt.gravity) pt.vy += pt.gravity * dt;
    if (pt.drag) {
      pt.vx *= Math.pow(pt.drag, dt * 60);
      pt.vy *= Math.pow(pt.drag, dt * 60);
    }
    if (pt.spin) pt.rot = (pt.rot || 0) + pt.spin * dt;
  }
}
