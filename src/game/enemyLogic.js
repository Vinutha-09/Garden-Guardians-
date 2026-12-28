import {
  CELL_WIDTH,
  ENEMY_DEFS,
  GRID_OFFSET_Y,
  CELL_HEIGHT,
  GRID_ROWS,
  LOSE_X,
  PLANT_DEFS,
  SPAWN_X,
} from './constants.js';
import { findEnemyBiteTarget } from './collisionDetection.js';
import { damagePlant } from './plantLogic.js';

let nextEnemyId = 1;

export function createEnemy(type, row, levelConfig = {}, options = null) {
  const def = ENEMY_DEFS[type];
  const r =
    typeof row === 'number' && row >= 0 && row < GRID_ROWS
      ? row
      : Math.floor(Math.random() * GRID_ROWS);
  const y = GRID_OFFSET_Y + r * CELL_HEIGHT + CELL_HEIGHT / 2;

  const hpMult = levelConfig.enemyHpMult || 1;
  const speedMult = levelConfig.enemySpeedMult || 1;

  const baseHp = options?.hp ?? def.hp;
  const baseShield = options?.shieldHp ?? def.shieldHp ?? 0;
  const maxHp = Math.round(baseHp * hpMult);
  const maxShield = Math.round(baseShield * hpMult);

  return {
    id: nextEnemyId++,
    type,
    name: options?.name || def.name,
    isBoss: Boolean(def.isBoss),
    isMiniBoss: Boolean(options?.isMiniBoss),
    flying: Boolean(def.flying),
    row: r,
    x: options?.spawnX ?? SPAWN_X + Math.random() * 24,
    y,
    hp: maxHp,
    maxHp,
    shieldHp: maxShield,
    maxShieldHp: maxShield,
    baseSpeed: def.speed * speedMult,
    biteDamage: options?.biteDamage ?? def.biteDamage,
    biteInterval: def.biteInterval,
    biteTimer: 0.25,
    scoreValue: options?.isMiniBoss ? 320 : def.score,
    coinValue: options?.isMiniBoss ? 45 : def.coins,
    dead: false,
    deathAnim: 0,
    age: 0,
    animPhase: Math.random() * Math.PI * 2,
    hitFlash: 0,
    slowTimer: 0,
    slowFactor: 1,
    burnTimer: 0,
    burnDps: 0,
    burnTick: 0,
    attacking: false,
    helmetBroken: false,
    // Boss AI state
    abilityTimer: def.isBoss ? 5.2 : 0,
    abilityIndex: 0,
    bossAction: null, // 'slam' | 'summon' | 'roar' | 'volley'
    bossActionTimer: 0,
    stepSoundTimer: 0.7 + Math.random() * 0.7,
  };
}

export function applyDamageToEnemy(enemy, amount, meta = {}, callbacks) {
  if (!enemy || enemy.dead) return;
  let dmg = amount;
  enemy.hitFlash = 1;

  // Fire melts wooden shields faster!
  const shieldMult = meta.shieldMultiplier || 1;

  if (enemy.shieldHp > 0) {
    const shieldDmg = dmg * shieldMult;
    const absorbed = Math.min(enemy.shieldHp, shieldDmg);
    enemy.shieldHp -= absorbed;
    const remainingRatio = shieldDmg > 0 ? Math.max(0, (shieldDmg - absorbed) / shieldDmg) : 0;
    dmg = dmg * remainingRatio;
    if (enemy.shieldHp <= 0) {
      enemy.shieldHp = 0;
      callbacks.spawnWoodShards(enemy.x - 16, enemy.y - 10, 12);
    } else if (meta.playHit !== false) {
      callbacks.playHit('shield');
    }
  } else if (meta.playHit !== false && meta.kind !== 'burn' && meta.kind !== 'thorn') {
    callbacks.playHit(meta.kind || 'normal');
  }

  if (dmg > 0) {
    enemy.hp -= dmg;
  }

  // Troll's pot helmet visibly pops off below 50% HP
  if (enemy.type === 'troll' && !enemy.helmetBroken && enemy.hp < enemy.maxHp * 0.5) {
    enemy.helmetBroken = true;
    callbacks.spawnWoodShards(enemy.x, enemy.y - 34, 8, '#94a3b8');
  }

  if (meta.kind === 'ice') {
    enemy.slowFactor = Math.min(enemy.slowFactor, meta.slowFactor || 0.48);
    enemy.slowTimer = Math.max(enemy.slowTimer, meta.slowDuration || 3.2);
  }
  if (meta.kind === 'fire') {
    enemy.burnDps = Math.max(enemy.burnDps, meta.burnDps || 10);
    enemy.burnTimer = Math.max(enemy.burnTimer, meta.burnDuration || 2.6);
    // Direct fire melts some frost slow for cool elemental interplay
    if (enemy.slowTimer > 0) enemy.slowTimer = Math.max(0, enemy.slowTimer - 1.0);
  }

  if (meta.kind !== 'burn' && meta.kind !== 'thorn' && amount >= 6) {
    callbacks.spawnFloatingText(
      enemy.x + (Math.random() - 0.5) * 18,
      enemy.y - (enemy.isBoss ? 78 : 42),
      `-${Math.round(amount)}`,
      meta.kind === 'explosion'
        ? '#ffbe0b'
        : meta.kind === 'fire'
        ? '#fb923c'
        : meta.kind === 'ice'
        ? '#7dd3fc'
        : '#ffffff',
      meta.kind === 'explosion' ? 1.25 : 0.9
    );
  }

  if (enemy.hp <= 0) {
    enemy.hp = 0;
    enemy.dead = true;
    enemy.deathAnim = 1;
    callbacks.onEnemyKilled(enemy);
  }
}

export function updateEnemies(dt, state, callbacks) {
  const { enemies, plants, sweepers } = state;

  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];

    // Fade-out death animation before cleanup
    if (e.dead) {
      e.deathAnim -= dt * 2.8;
      if (e.deathAnim <= 0) {
        enemies.splice(i, 1);
      }
      continue;
    }

    e.age += dt;
    if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt * 6);
    if (e.bossActionTimer > 0) {
      e.bossActionTimer = Math.max(0, e.bossActionTimer - dt);
      if (e.bossActionTimer === 0) e.bossAction = null;
    }

    // Slow status decay
    if (e.slowTimer > 0) {
      e.slowTimer -= dt;
      if (e.slowTimer <= 0) {
        e.slowTimer = 0;
        e.slowFactor = 1;
      }
    }

    // Burn DoT
    if (e.burnTimer > 0) {
      e.burnTimer -= dt;
      e.burnTick += dt;
      if (e.burnTick >= 0.45) {
        e.burnTick -= 0.45;
        applyDamageToEnemy(e, e.burnDps * 0.45, { kind: 'burn', playHit: false }, callbacks);
        callbacks.spawnEmbers(e.x, e.y - 16, 2);
        if (e.dead) continue;
      }
    }

    const speedMult = e.slowTimer > 0 ? e.slowFactor : 1;
    e.animPhase += dt * (e.type === 'runner' ? 11 : e.flying ? 12 : e.isBoss ? 4.2 : 6.2) * speedMult;

    // Boss special abilities (Root Slam, Bramble Summon, Spore Volley, Shield Roar)
    if (e.isBoss && e.x < 1105) {
      e.abilityTimer -= dt * speedMult;
      if (e.abilityTimer <= 0) {
        e.abilityTimer = e.isMiniBoss ? 7.2 : 5.8;
        const pattern = e.abilityIndex % (e.isMiniBoss ? 3 : 4);
        e.abilityIndex++;

        if (pattern === 0) {
          // Root Slam: shockwave damages plants near boss
          e.bossAction = 'slam';
          e.bossActionTimer = 1.1;
          callbacks.shake(9, 0.32);
          callbacks.playBossRoar();
          callbacks.spawnShockwave(e.x - 10, e.y, CELL_WIDTH * 1.9, '#a16207');
          for (const p of plants) {
            if (p.dead) continue;
            const d = Math.hypot(p.x - e.x, p.y - e.y);
            if (d <= CELL_WIDTH * 1.85) {
              damagePlant(p, e.isMiniBoss ? 48 : 65, callbacks);
            }
          }
          callbacks.spawnFloatingText(e.x, e.y - 95, 'ROOT SLAM!', '#fbbf24', 1.2);
        } else if (pattern === 1) {
          // Bramble Summon: spawn minions in nearby lanes
          e.bossAction = 'summon';
          e.bossActionTimer = 1.1;
          callbacks.playWaveHorn();
          const minionRows = [Math.max(0, e.row - 1), Math.min(GRID_ROWS - 1, e.row + 1)];
          for (const mr of minionRows) {
            const mType = Math.random() > 0.55 ? 'bat' : Math.random() > 0.45 ? 'runner' : 'goblin';
            callbacks.summonMinion(mType, mr, Math.min(SPAWN_X - 40, e.x + 48));
          }
          callbacks.spawnFloatingText(e.x, e.y - 95, 'SUMMON!', '#c084fc', 1.2);
        } else if (pattern === 2) {
          // Spore Volley: launches dark spore bolts in own lane & adjacent lane
          e.bossAction = 'volley';
          e.bossActionTimer = 1.0;
          callbacks.playShoot('fire');
          callbacks.spawnProjectile({
            type: 'spore',
            row: e.row,
            x: e.x - 36,
            y: e.y - 16,
            speed: -310,
            damage: e.isMiniBoss ? 42 : 55,
            fromEnemy: true,
          });
          if (!e.isMiniBoss && e.row > 0) {
            callbacks.spawnProjectile({
              type: 'spore',
              row: e.row - 1,
              x: e.x - 20,
              y: GRID_OFFSET_Y + (e.row - 1) * CELL_HEIGHT + CELL_HEIGHT / 2 - 12,
              speed: -290,
              damage: 45,
              fromEnemy: true,
            });
          }
          callbacks.spawnFloatingText(e.x, e.y - 95, 'SPORE BOLT!', '#a855f7', 1.15);
        } else {
          // Bark Shield Roar: restores shield armor
          e.bossAction = 'roar';
          e.bossActionTimer = 1.2;
          callbacks.playBossRoar();
          const restore = Math.round(e.maxShieldHp * 0.6);
          e.shieldHp = Math.min(e.maxShieldHp, Math.max(e.shieldHp, restore));
          callbacks.spawnShockwave(e.x, e.y - 16, 86, '#38bdf8');
          callbacks.spawnFloatingText(e.x, e.y - 95, 'BARK SHIELD!', '#7dd3fc', 1.2);
        }
      }
    }

    // Check biting plant
    const target = findEnemyBiteTarget(e, plants);
    if (target) {
      e.attacking = true;
      e.biteTimer -= dt * speedMult;
      if (e.biteTimer <= 0) {
        e.biteTimer = e.biteInterval;
        damagePlant(target, e.biteDamage, callbacks);
        // Thorn Wall reflects damage back to ground attackers!
        if (target.type === 'thornwall' && !e.flying) {
          applyDamageToEnemy(
            e,
            PLANT_DEFS.thornwall.thornDamage * e.biteInterval,
            { kind: 'thorn', playHit: false },
            callbacks
          );
        }
      }
    } else {
      e.attacking = false;
      e.x -= e.baseSpeed * speedMult * dt;
      // Subtle ambient step audio
      if (!e.flying) {
        e.stepSoundTimer -= dt;
        if (e.stepSoundTimer <= 0) {
          e.stepSoundTimer = 1.2 + Math.random() * 1.1;
          if (e.x < 1180) callbacks.playEnemyStep();
        }
      }
    }

    // Garden entrance check! Trigger row's moss sweeper if still standing, else lose.
    const sweeper = sweepers[e.row];
    if (e.x <= 165 && sweeper && !sweeper.triggered && !sweeper.gone) {
      sweeper.triggered = true;
      callbacks.playSweeper();
      callbacks.shake(6, 0.25);
    }

    if (e.x <= LOSE_X) {
      if (!sweeper || sweeper.gone) {
        callbacks.onBreach(e);
        return;
      }
    }
  }
}
