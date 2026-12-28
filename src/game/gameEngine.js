import {
  CELL_HEIGHT,
  CELL_WIDTH,
  GRID_COLS,
  GRID_OFFSET_X,
  GRID_OFFSET_Y,
  GRID_ROWS,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  PLANT_DEFS,
  PLANT_ORDER,
  SHOVEL_REFUND_RATIO,
} from './constants.js';
import { GameLoop } from './gameLoop.js';
import {
  findSunAtPoint,
  getCellCenter,
  getCellFromPoint,
} from './collisionDetection.js';
import { createPlant, updatePlants } from './plantLogic.js';
import { applyDamageToEnemy, createEnemy, updateEnemies } from './enemyLogic.js';
import {
  createProjectile,
  spawnParticles,
  updateParticles,
  updateProjectiles,
} from './projectileLogic.js';
import { soundManager } from './soundManager.js';
import { drawBackground, drawMossSweeper } from '../assets/backgrounds/BackgroundArt.js';
import { drawPlant, drawPlantGhost } from '../assets/plants/PlantArt.js';
import { drawEnemy } from '../assets/enemies/EnemyArt.js';

export class GardenGameEngine {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onHudUpdate = callbacks.onHudUpdate || (() => {});
    this.onVictory = callbacks.onVictory || (() => {});
    this.onGameOver = callbacks.onGameOver || (() => {});
    this.onFirstPlant = callbacks.onFirstPlant || (() => {});
    this.onFirstSunCollect = callbacks.onFirstSunCollect || (() => {});

    this.loop = new GameLoop((dt) => this.tick(dt));
    this.settings = {
      reducedMotion: false,
      autoCollectSun: false,
    };

    this.level = null;
    this.mode = 'idle'; // 'playing' | 'paused' | 'victory' | 'gameover'
    this.speed = 1;
    this.selectedPlant = null;
    this.shovelActive = false;
    this.hoverCell = null;
    this.pointerX = -100;
    this.pointerY = -100;

    this.hudEmitTimer = 0;
    this.lastHudKey = '';
    this.time = 0;
    this.shakeTimer = 0;
    this.shakeMag = 0;

    this.resize();
    this._resetState();
  }

  _resetState() {
    this.plants = [];
    this.enemies = [];
    this.projectiles = [];
    this.sunOrbs = [];
    this.particles = [];
    this.shockwaves = [];
    this.floatingTexts = [];
    this.sweepers = Array.from({ length: GRID_ROWS }, (_, row) => ({
      row,
      x: 132,
      y: GRID_OFFSET_Y + row * CELL_HEIGHT + CELL_HEIGHT / 2 + 4,
      triggered: false,
      gone: false,
    }));

    this.energy = this.level ? this.level.startEnergy : 150;
    this.score = 0;
    this.coinsEarned = 0;
    this.enemiesDefeated = 0;
    this.plantsPlaced = 0;

    this.cooldowns = {};
    for (const id of PLANT_ORDER) this.cooldowns[id] = 0;

    this.waveIndex = 0;
    this.spawnIndex = 0;
    this.spawnTimer = 2.0;
    this.totalSpawns = 0;
    this.spawnedCount = 0;
    if (this.level) {
      for (const w of this.level.waves) this.totalSpawns += w.spawns.length;
    }

    this.bannerText = '';
    this.bannerSub = '';
    this.bannerTimer = 0;
    this.bannerTone = 'normal';

    this.skySunTimer = 3.2;
    this.victoryDelay = 0;
    this.allWavesSpawned = false;
    this.shakeTimer = 0;
    this.shakeMag = 0;
    this.selectedPlant = null;
    this.shovelActive = false;
  }

  loadLevel(levelConfig, settings = {}) {
    this.level = levelConfig;
    this.settings = { ...this.settings, ...settings };
    this._resetState();
    this.mode = 'playing';
    this.speed = 1;
    this.time = 0;

    // Show welcoming wave banner
    this.showBanner(
      levelConfig.isDaily ? `Daily Challenge` : `Level ${levelConfig.id}: ${levelConfig.name}`,
      levelConfig.waves[0]?.label || 'Wave 1',
      levelConfig.environment === 'boss' ? 'boss' : 'normal',
      2.7
    );

    soundManager.startMusic(levelConfig.music || 'day');
    this.emitHud(true);
    this.loop.start();
  }

  applySettings(settings) {
    this.settings = { ...this.settings, ...settings };
  }

  setPaused(paused) {
    if (this.mode === 'victory' || this.mode === 'gameover') return;
    this.mode = paused ? 'paused' : 'playing';
    this.emitHud(true);
  }

  togglePause() {
    if (this.mode === 'playing') this.setPaused(true);
    else if (this.mode === 'paused') this.setPaused(false);
  }

  setSpeed(mult) {
    this.speed = mult;
    this.emitHud(true);
  }

  selectPlant(plantId) {
    if (this.mode !== 'playing') return;
    if (plantId === null) {
      this.selectedPlant = null;
      this.shovelActive = false;
      this.emitHud(true);
      return;
    }
    const def = PLANT_DEFS[plantId];
    if (!def) return;
    if (this.cooldowns[plantId] > 0 || this.energy < def.cost) {
      soundManager.playError();
      return;
    }
    this.shovelActive = false;
    this.selectedPlant = this.selectedPlant === plantId ? null : plantId;
    soundManager.playSelect();
    this.emitHud(true);
  }

  toggleShovel() {
    if (this.mode !== 'playing') return;
    this.selectedPlant = null;
    this.shovelActive = !this.shovelActive;
    soundManager.playSelect();
    this.emitHud(true);
  }

  resize() {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = LOGICAL_WIDTH * dpr;
    this.canvas.height = LOGICAL_HEIGHT * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  clientToLogical(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = LOGICAL_WIDTH / rect.width;
    const scaleY = LOGICAL_HEIGHT / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  handlePointerMove(clientX, clientY) {
    const { x, y } = this.clientToLogical(clientX, clientY);
    this.pointerX = x;
    this.pointerY = y;
    this.hoverCell = getCellFromPoint(x, y);

    // Effortless hover-to-collect for Sun Orbs on desktop!
    if (this.mode === 'playing') {
      const sun = findSunAtPoint(x, y, this.sunOrbs, 34);
      if (sun) {
        this.collectSunOrb(sun);
      }
    }
  }

  handlePointerDown(clientX, clientY) {
    soundManager.unlock();
    if (this.mode !== 'playing') return;
    const { x, y } = this.clientToLogical(clientX, clientY);
    this.pointerX = x;
    this.pointerY = y;

    // 1. Prioritize collecting a Sun Orb under the tap/click
    const sun = findSunAtPoint(x, y, this.sunOrbs, 42);
    if (sun) {
      this.collectSunOrb(sun);
      return;
    }

    const cell = getCellFromPoint(x, y);
    if (!cell) {
      // Cancel selection if clicking outside the garden grid
      if (this.selectedPlant || this.shovelActive) {
        this.selectedPlant = null;
        this.shovelActive = false;
        this.emitHud(true);
      }
      return;
    }

    // 2. Shovel mode: remove plant and refund 50% energy
    if (this.shovelActive) {
      const idx = this.plants.findIndex((p) => !p.dead && p.row === cell.row && p.col === cell.col);
      if (idx >= 0) {
        const removed = this.plants[idx];
        const refund = Math.round(PLANT_DEFS[removed.type].cost * SHOVEL_REFUND_RATIO);
        this.energy += refund;
        this.spawnLeafParticles(removed.x, removed.y, removed.type, 10);
        this.spawnFloatingText(removed.x, removed.y - 14, `+${refund}`, '#fde047', 1.05);
        this.plants.splice(idx, 1);
        soundManager.playShovel();
        this.shovelActive = false;
        this.emitHud(true);
      } else {
        soundManager.playError();
      }
      return;
    }

    // 3. Plant placement mode
    if (this.selectedPlant) {
      this.tryPlacePlant(this.selectedPlant, cell.row, cell.col);
    }
  }

  handleDropPlant(plantId, clientX, clientY) {
    soundManager.unlock();
    if (this.mode !== 'playing') return;
    const { x, y } = this.clientToLogical(clientX, clientY);
    const cell = getCellFromPoint(x, y);
    if (!cell) return;
    this.tryPlacePlant(plantId, cell.row, cell.col);
  }

  isCellBlocked(row, col) {
    if (this.plants.some((p) => !p.dead && p.row === row && p.col === col)) return true;
    if (this.level?.obstacles?.some((o) => o.row === row && o.col === col)) return true;
    return false;
  }

  tryPlacePlant(plantId, row, col) {
    const def = PLANT_DEFS[plantId];
    if (!def) return false;
    if (this.energy < def.cost || this.cooldowns[plantId] > 0 || this.isCellBlocked(row, col)) {
      soundManager.playError();
      return false;
    }

    const plant = createPlant(plantId, row, col);
    this.plants.push(plant);
    this.energy -= def.cost;
    this.cooldowns[plantId] = def.cooldown;
    this.plantsPlaced++;
    this.selectedPlant = null;

    this.spawnLeafParticles(plant.x, plant.y + 8, plantId, 7);
    this.spawnShockwave(plant.x, plant.y + 10, 44, def.accent);
    soundManager.playPlant();

    if (this.plantsPlaced === 1) {
      this.onFirstPlant(plantId);
    }
    this.emitHud(true);
    return true;
  }

  spawnSunOrb(x, y, amount = 25, source = 'sky') {
    const targetY =
      source === 'sky'
        ? GRID_OFFSET_Y + 40 + Math.random() * (GRID_ROWS * CELL_HEIGHT - 80)
        : y + 26 + (Math.random() - 0.5) * 18;
    this.sunOrbs.push({
      id: Math.random().toString(36).slice(2),
      x,
      y: source === 'sky' ? 120 : y,
      vy: source === 'plant' ? -135 : 55,
      vx: source === 'plant' ? (Math.random() - 0.5) * 56 : 0,
      targetY,
      amount,
      source,
      age: 0,
      maxAge: 11.5,
      landed: false,
      collected: false,
      collectAnim: 0,
    });
  }

  collectSunOrb(orb) {
    if (orb.collected) return;
    orb.collected = true;
    orb.collectAnim = 1;
    this.energy += orb.amount;
    soundManager.playSunCollect();
    this.spawnFloatingText(orb.x, orb.y - 12, `+${orb.amount}`, '#fde047', 1.15);
    this.onFirstSunCollect();
    this.emitHud(true);
  }

  showBanner(text, sub = '', tone = 'normal', duration = 2.6) {
    this.bannerText = text;
    this.bannerSub = sub;
    this.bannerTone = tone;
    this.bannerTimer = duration;
  }

  shake(mag, dur) {
    if (this.settings.reducedMotion) return;
    this.shakeMag = Math.max(this.shakeMag, mag);
    this.shakeTimer = Math.max(this.shakeTimer, dur);
  }

  // Particle & VFX helpers
  spawnLeafParticles(x, y, plantType, count = 6) {
    const colorMap = {
      sunflower: ['#ffd166', '#4ade80', '#f59e0b'],
      peashooter: ['#4ade80', '#22c55e', '#bbf7d0'],
      iceflower: ['#bae6fd', '#38bdf8', '#e0f2fe'],
      thornwall: ['#854d0e', '#65a30d', '#a3e635'],
      bombberry: ['#fb7185', '#e11d48', '#fde047'],
      fireflower: ['#fb923c', '#facc15', '#ef4444'],
    };
    const palette = colorMap[plantType] || ['#4ade80', '#22c55e'];
    spawnParticles(this.particles, count, () => {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 110;
      return {
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 45,
        gravity: 260,
        size: 4 + Math.random() * 5,
        color: palette[Math.floor(Math.random() * palette.length)],
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        shape: 'leaf',
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 10,
      };
    });
  }

  spawnWoodShards(x, y, count = 10, customColor = null) {
    spawnParticles(this.particles, count, () => {
      const a = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 140;
      return {
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 80,
        gravity: 380,
        size: 5 + Math.random() * 6,
        color: customColor || (Math.random() > 0.45 ? '#3b82f6' : '#92400e'),
        life: 0.5 + Math.random() * 0.35,
        maxLife: 0.85,
        shape: 'square',
        rot: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 12,
      };
    });
  }

  spawnHitBurst(x, y, type) {
    const color =
      type === 'ice'
        ? '#7dd3fc'
        : type === 'fire'
        ? '#fb923c'
        : type === 'spore'
        ? '#c084fc'
        : '#86efac';
    spawnParticles(this.particles, 5, () => {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 95;
      return {
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 3.5 + Math.random() * 4,
        color,
        life: 0.25 + Math.random() * 0.2,
        maxLife: 0.45,
        drag: 0.9,
      };
    });
  }

  spawnEmbers(x, y, count = 2) {
    spawnParticles(this.particles, count, () => ({
      x,
      y,
      vx: (Math.random() - 0.5) * 35,
      vy: -35 - Math.random() * 55,
      size: 2.5 + Math.random() * 3.5,
      color: Math.random() > 0.45 ? '#facc15' : '#f97316',
      life: 0.28 + Math.random() * 0.22,
      maxLife: 0.5,
    }));
  }

  spawnFrostSparkle(x, y, count = 1) {
    spawnParticles(this.particles, count, () => ({
      x,
      y,
      vx: (Math.random() - 0.5) * 30,
      vy: (Math.random() - 0.5) * 30,
      size: 2.5 + Math.random() * 3,
      color: '#e0f2fe',
      life: 0.28 + Math.random() * 0.2,
      maxLife: 0.48,
    }));
  }

  spawnSporeTrail(x, y) {
    spawnParticles(this.particles, 1, () => ({
      x,
      y,
      vx: (Math.random() - 0.5) * 28,
      vy: -18 - Math.random() * 20,
      size: 3 + Math.random() * 3.5,
      color: '#a855f7',
      life: 0.3 + Math.random() * 0.2,
      maxLife: 0.5,
    }));
  }

  spawnExplosion(x, y, radiusPx) {
    this.shockwaves.push({
      x,
      y,
      r: 20,
      maxR: radiusPx,
      color: '#fb7185',
      life: 0.48,
      maxLife: 0.48,
      lineWidth: 14,
    });
    this.shockwaves.push({
      x,
      y,
      r: 12,
      maxR: radiusPx * 0.72,
      color: '#fde047',
      life: 0.36,
      maxLife: 0.36,
      lineWidth: 9,
    });
    spawnParticles(this.particles, 34, () => {
      const a = Math.random() * Math.PI * 2;
      const spd = 80 + Math.random() * 290;
      const palette = ['#fb7185', '#e11d48', '#facc15', '#fb923c', '#ffffff'];
      return {
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 60,
        gravity: 240,
        drag: 0.94,
        size: 6 + Math.random() * 9,
        color: palette[Math.floor(Math.random() * palette.length)],
        life: 0.5 + Math.random() * 0.45,
        maxLife: 0.95,
      };
    });
  }

  spawnShockwave(x, y, maxR, color) {
    this.shockwaves.push({
      x,
      y,
      r: 10,
      maxR,
      color,
      life: 0.42,
      maxLife: 0.42,
      lineWidth: 7,
    });
  }

  spawnFloatingText(x, y, text, color = '#ffffff', scale = 1) {
    this.floatingTexts.push({
      x,
      y,
      vy: -48,
      text,
      color,
      scale,
      life: 0.95,
      maxLife: 0.95,
    });
  }

  _buildCallbacks() {
    return {
      spawnSunOrb: (x, y, amt, src) => this.spawnSunOrb(x, y, amt, src),
      spawnProjectile: (cfg) => this.projectiles.push(createProjectile(cfg)),
      spawnExplosion: (x, y, r) => this.spawnExplosion(x, y, r),
      spawnShockwave: (x, y, r, c) => this.spawnShockwave(x, y, r, c),
      spawnLeafParticles: (x, y, t, c) => this.spawnLeafParticles(x, y, t, c),
      spawnWoodShards: (x, y, c, col) => this.spawnWoodShards(x, y, c, col),
      spawnHitBurst: (x, y, t) => this.spawnHitBurst(x, y, t),
      spawnEmbers: (x, y, c) => this.spawnEmbers(x, y, c),
      spawnFrostSparkle: (x, y, c) => this.spawnFrostSparkle(x, y, c),
      spawnSporeTrail: (x, y) => this.spawnSporeTrail(x, y),
      spawnFloatingText: (x, y, text, color, scale) =>
        this.spawnFloatingText(x, y, text, color, scale),
      shake: (m, d) => this.shake(m, d),
      playShoot: (t) => soundManager.playShoot(t),
      playHit: (k) => soundManager.playHit(k),
      playExplosion: () => soundManager.playExplosion(),
      playEnemyStep: () => soundManager.playEnemyStep(),
      playWaveHorn: () => soundManager.playWaveHorn(),
      playBossRoar: () => soundManager.playBossRoar(),
      playSweeper: () => soundManager.playSweeper(),
      damageEnemy: (e, amt, meta) => applyDamageToEnemy(e, amt, meta, this._buildCallbacks()),
      summonMinion: (type, row, spawnX) => {
        const m = createEnemy(type, row, this.level, { spawnX });
        this.enemies.push(m);
        this.spawnShockwave(spawnX, m.y, 48, '#c084fc');
      },
      onEnemyKilled: (enemy) => {
        this.enemiesDefeated++;
        this.score += enemy.scoreValue;
        this.coinsEarned += enemy.coinValue;
        soundManager.playEnemyDeath();
        this.spawnWoodShards(
          enemy.x,
          enemy.y - 12,
          enemy.isBoss ? 28 : 9,
          enemy.isBoss ? '#fbbf24' : enemy.type === 'bat' ? '#c084fc' : '#84cc16'
        );
        if (enemy.isBoss) {
          this.spawnExplosion(enemy.x, enemy.y - 20, 175);
          this.shake(14, 0.55);
          soundManager.playExplosion();
          this.spawnFloatingText(enemy.x, enemy.y - 75, `+${enemy.scoreValue} PTS!`, '#fde047', 1.45);
        } else {
          this.spawnFloatingText(enemy.x, enemy.y - 34, `+${enemy.coinValue}🪙`, '#fde047', 0.92);
        }
        this.emitHud(true);
      },
      onBreach: (enemy) => {
        this.triggerGameOver(enemy);
      },
    };
  }

  triggerGameOver() {
    if (this.mode === 'gameover' || this.mode === 'victory') return;
    this.mode = 'gameover';
    soundManager.stopMusic();
    soundManager.playDefeat();
    this.onGameOver({
      level: this.level,
      score: this.score,
      coinsEarned: this.coinsEarned,
      waveReached: this.waveIndex + 1,
      totalWaves: this.level?.waves.length || 1,
      enemiesDefeated: this.enemiesDefeated,
    });
    this.emitHud(true);
  }

  triggerVictory() {
    if (this.mode === 'victory' || this.mode === 'gameover') return;
    this.mode = 'victory';
    soundManager.stopMusic();
    soundManager.playVictory();

    const remainingSweepers = this.sweepers.filter((s) => !s.gone).length;
    const totalCoins = this.coinsEarned + (this.level?.rewardCoins || 50) + remainingSweepers * 5;
    const finalScore = this.score + remainingSweepers * 100 + this.energy;

    // 3 stars if >= 4 sweepers intact, 2 stars if >= 2 intact, else 1 star
    const stars = remainingSweepers >= 4 ? 3 : remainingSweepers >= 2 ? 2 : 1;

    this.onVictory({
      level: this.level,
      score: finalScore,
      coinsEarned: totalCoins,
      stars,
      remainingSweepers,
      enemiesDefeated: this.enemiesDefeated,
    });
    this.emitHud(true);
  }

  updateSpawning(dt) {
    if (!this.level || this.allWavesSpawned) return;
    const wave = this.level.waves[this.waveIndex];
    if (!wave) {
      this.allWavesSpawned = true;
      return;
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer > 0) return;

    const entry = wave.spawns[this.spawnIndex];
    if (entry) {
      const e = createEnemy(entry.type, entry.row, this.level, entry.options);
      this.enemies.push(e);
      this.spawnedCount++;
      this.spawnIndex++;

      if (e.isBoss) {
        soundManager.playBossRoar();
        this.shake(10, 0.45);
        this.showBanner(e.name.toUpperCase(), 'Defend the garden!', 'boss', 3.0);
      }

      const nextEntry = wave.spawns[this.spawnIndex];
      if (nextEntry) {
        this.spawnTimer = nextEntry.delay;
      } else {
        // Finished current wave spawns; brief pause before next wave
        this.spawnTimer = 6.5;
      }
      this.emitHud(true);
    } else {
      // Advance to next wave early if player already cleared the lawn!
      const nextWaveIdx = this.waveIndex + 1;
      if (nextWaveIdx < this.level.waves.length) {
        this.waveIndex = nextWaveIdx;
        this.spawnIndex = 0;
        const nextWave = this.level.waves[nextWaveIdx];
        this.spawnTimer = nextWave.spawns[0]?.delay ?? 3.0;
        soundManager.playWaveHorn();
        this.showBanner(
          nextWave.isBoss
            ? '⚠️ BOSS APPROACHING!'
            : nextWave.isFlag
            ? '🚩 FINAL WAVE!'
            : nextWave.label,
          nextWave.isFlag ? 'Hold the line, Guardians!' : 'More invaders incoming!',
          nextWave.isBoss ? 'boss' : nextWave.isFlag ? 'flag' : 'normal',
          2.6
        );
        this.emitHud(true);
      } else {
        this.allWavesSpawned = true;
      }
    }
  }

  updateSweepers(dt, cbs) {
    for (const s of this.sweepers) {
      if (s.gone || !s.triggered) continue;
      s.x += 590 * dt;
      for (const e of this.enemies) {
        if (e.dead || e.row !== s.row) continue;
        if (Math.abs(e.x - s.x) < 42) {
          applyDamageToEnemy(e, 9999, { kind: 'explosion', playHit: false }, cbs);
        }
      }
      if (s.x > LOGICAL_WIDTH + 60) {
        s.gone = true;
      }
    }
  }

  updateSunOrbs(dt) {
    for (let i = this.sunOrbs.length - 1; i >= 0; i--) {
      const s = this.sunOrbs[i];
      if (s.collected) {
        s.collectAnim -= dt * 4.5;
        // Fly neatly toward the top-left energy counter
        s.x += (110 - s.x) * Math.min(1, dt * 11);
        s.y += (52 - s.y) * Math.min(1, dt * 11);
        if (s.collectAnim <= 0) this.sunOrbs.splice(i, 1);
        continue;
      }

      s.age += dt;
      if (!s.landed) {
        if (s.source === 'plant') {
          s.vy += 320 * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          if (s.vy > 0 && s.y >= s.targetY) {
            s.y = s.targetY;
            s.landed = true;
          }
        } else {
          s.y += s.vy * dt;
          if (s.y >= s.targetY) {
            s.y = s.targetY;
            s.landed = true;
          }
        }
      } else if (this.settings.autoCollectSun && s.age > 2.2) {
        this.collectSunOrb(s);
        continue;
      } else if (s.age > 7.5 && s.age < 7.6) {
        // Gentle shimmer reminder before expiring
      }

      if (s.age >= s.maxAge) {
        this.sunOrbs.splice(i, 1);
      }
    }
  }

  tick(rawDt) {
    const dt = this.mode === 'playing' ? rawDt * this.speed : 0;
    this.time += this.mode === 'paused' ? 0 : rawDt;

    if (this.mode === 'playing' && this.level) {
      // Plant cooldowns
      for (const id of PLANT_ORDER) {
        if (this.cooldowns[id] > 0) {
          this.cooldowns[id] = Math.max(0, this.cooldowns[id] - dt);
        }
      }

      // Natural sky Sun Orb drops (reduced at night)
      this.skySunTimer -= dt;
      if (this.skySunTimer <= 0) {
        this.skySunTimer = this.level.skySunInterval || 8.5;
        const sx = GRID_OFFSET_X + 70 + Math.random() * (GRID_COLS * CELL_WIDTH - 140);
        this.spawnSunOrb(sx, 110, 25, 'sky');
      }

      // Early wave skip if player clears screen before timer finishes
      if (
        !this.allWavesSpawned &&
        this.enemies.length === 0 &&
        this.spawnIndex >= (this.level.waves[this.waveIndex]?.spawns.length || 0) &&
        this.spawnTimer > 1.2
      ) {
        this.spawnTimer = 1.0;
      }

      const cbs = this._buildCallbacks();
      this.updateSpawning(dt);
      updatePlants(dt, this, cbs);
      updateProjectiles(dt, this, cbs);
      updateEnemies(dt, this, cbs);
      this.updateSweepers(dt, cbs);
      this.updateSunOrbs(dt);
      updateParticles(dt, this.particles);

      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.life -= dt;
        const progress = 1 - Math.max(0, sw.life / sw.maxLife);
        sw.r = sw.maxR * progress;
        if (sw.life <= 0) this.shockwaves.splice(i, 1);
      }

      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.life -= dt;
        ft.y += ft.vy * dt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }

      if (this.bannerTimer > 0) this.bannerTimer = Math.max(0, this.bannerTimer - rawDt);
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - rawDt);
        if (this.shakeTimer === 0) this.shakeMag = 0;
      }

      // Check win condition!
      const aliveEnemies = this.enemies.some((e) => !e.dead);
      if (this.allWavesSpawned && !aliveEnemies) {
        this.victoryDelay += rawDt;
        if (this.victoryDelay >= 0.85) {
          this.triggerVictory();
        }
      }

      this.hudEmitTimer += rawDt;
      if (this.hudEmitTimer >= 0.1) {
        this.hudEmitTimer = 0;
        this.emitHud(false);
      }
    }

    this.render();
  }

  emitHud(force) {
    if (!this.level) return;
    const progress =
      this.totalSpawns > 0 ? Math.min(1, this.spawnedCount / this.totalSpawns) : 0;
    const cooldownSnapshot = {};
    for (const id of PLANT_ORDER) {
      const def = PLANT_DEFS[id];
      cooldownSnapshot[id] = def.cooldown > 0 ? this.cooldowns[id] / def.cooldown : 0;
    }
    const cdKey = PLANT_ORDER.map((id) => Math.round(cooldownSnapshot[id] * 100)).join(',');
    const key = `${this.mode}|${this.energy}|${this.score}|${this.coinsEarned}|${this.waveIndex}|${this.selectedPlant}|${this.shovelActive}|${this.speed}|${Math.round(progress * 100)}|${cdKey}`;
    if (!force && key === this.lastHudKey) return;
    this.lastHudKey = key;

    this.onHudUpdate({
      mode: this.mode,
      energy: this.energy,
      score: this.score,
      coinsEarned: this.coinsEarned,
      waveIndex: this.waveIndex,
      totalWaves: this.level.waves.length,
      waveLabel: this.level.waves[this.waveIndex]?.label || '',
      progress,
      selectedPlant: this.selectedPlant,
      shovelActive: this.shovelActive,
      speed: this.speed,
      cooldowns: cooldownSnapshot,
      sweepersLeft: this.sweepers.filter((s) => !s.gone).length,
      levelId: this.level.id,
      isDaily: Boolean(this.level.isDaily),
    });
  }

  render() {
    const ctx = this.ctx;
    ctx.save();

    if (this.shakeTimer > 0 && this.shakeMag > 0) {
      const dx = (Math.random() - 0.5) * this.shakeMag * 2;
      const dy = (Math.random() - 0.5) * this.shakeMag * 2;
      ctx.translate(dx, dy);
    }

    const env = this.level?.environment || 'day';
    drawBackground(ctx, env, this.time, this.level?.obstacles || [], this.settings.reducedMotion);

    // Placement highlight & preview ghost
    if (this.mode === 'playing' && this.hoverCell) {
      const { row, col } = this.hoverCell;
      const gx = GRID_OFFSET_X + col * CELL_WIDTH;
      const gy = GRID_OFFSET_Y + row * CELL_HEIGHT;

      if (this.selectedPlant) {
        const blocked = this.isCellBlocked(row, col);
        ctx.fillStyle = blocked ? 'rgba(239, 68, 68, 0.32)' : 'rgba(255, 255, 160, 0.25)';
        ctx.strokeStyle = blocked ? '#ef4444' : '#fde047';
        ctx.lineWidth = 3;
        ctx.fillRect(gx + 3, gy + 3, CELL_WIDTH - 6, CELL_HEIGHT - 6);
        ctx.strokeRect(gx + 3, gy + 3, CELL_WIDTH - 6, CELL_HEIGHT - 6);

        // Soft lane highlight for shooter plants
        if (['peashooter', 'iceflower', 'fireflower'].includes(this.selectedPlant) && !blocked) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
          ctx.fillRect(
            gx + CELL_WIDTH,
            gy + 6,
            (GRID_COLS - col - 1) * CELL_WIDTH,
            CELL_HEIGHT - 12
          );
        }

        // Bomb berry 3x3 blast radius hint
        if (this.selectedPlant === 'bombberry' && !blocked) {
          const center = getCellCenter(row, col);
          ctx.strokeStyle = 'rgba(244, 63, 94, 0.55)';
          ctx.fillStyle = 'rgba(244, 63, 94, 0.12)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(center.x, center.y, PLANT_DEFS.bombberry.blastRadius * CELL_WIDTH, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        const c = getCellCenter(row, col);
        drawPlantGhost(ctx, this.selectedPlant, c.x, c.y, !blocked);
      } else if (this.shovelActive) {
        const hasPlant = this.plants.some((p) => !p.dead && p.row === row && p.col === col);
        ctx.fillStyle = hasPlant ? 'rgba(239, 68, 68, 0.34)' : 'rgba(255,255,255,0.12)';
        ctx.strokeStyle = hasPlant ? '#f87171' : '#e2e8f0';
        ctx.lineWidth = 3;
        ctx.fillRect(gx + 3, gy + 3, CELL_WIDTH - 6, CELL_HEIGHT - 6);
        ctx.strokeRect(gx + 3, gy + 3, CELL_WIDTH - 6, CELL_HEIGHT - 6);
      }
    }

    // Draw Moss Sweepers (last-line defenses)
    for (const s of this.sweepers) {
      drawMossSweeper(ctx, s, this.time);
    }

    // Draw shockwaves on ground
    for (const sw of this.shockwaves) {
      const alpha = Math.max(0, sw.life / sw.maxLife);
      ctx.save();
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = alpha * 0.85;
      ctx.lineWidth = sw.lineWidth * alpha;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Depth-sorted entities (row by row for crisp overlapping)
    for (let r = 0; r < GRID_ROWS; r++) {
      for (const p of this.plants) {
        if (p.row === r) drawPlant(ctx, p, this.time);
      }
      const laneEnemies = this.enemies
        .filter((e) => e.row === r)
        .sort((a, b) => a.x - b.x);
      for (const e of laneEnemies) {
        drawEnemy(ctx, e);
      }
    }

    // Projectiles
    for (const pr of this.projectiles) {
      this._drawProjectile(ctx, pr);
    }

    // Particles
    for (const pt of this.particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(pt.x, pt.y);
      if (pt.rot) ctx.rotate(pt.rot);
      ctx.fillStyle = pt.color;
      if (pt.shape === 'leaf') {
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.size, pt.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (pt.shape === 'square') {
        ctx.fillRect(-pt.size / 2, -pt.size / 2, pt.size, pt.size);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Collectible Sun Orbs
    for (const s of this.sunOrbs) {
      this._drawSunOrb(ctx, s);
    }

    // Floating combat & reward texts
    for (const ft of this.floatingTexts) {
      const alpha = Math.max(0, Math.min(1, (ft.life / ft.maxLife) * 1.4));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `900 ${Math.round(18 * ft.scale)}px Fredoka, Nunito, sans-serif`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.lineWidth = 4;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    // Wave announcement banner on canvas
    if (this.bannerTimer > 0 && this.bannerText) {
      const fade = Math.min(1, this.bannerTimer * 1.8);
      ctx.save();
      ctx.globalAlpha = fade;
      const bw = 460;
      const bh = 78;
      const bx = (LOGICAL_WIDTH - bw) / 2;
      const by = 220;

      ctx.fillStyle =
        this.bannerTone === 'boss'
          ? 'rgba(88, 12, 34, 0.88)'
          : this.bannerTone === 'flag'
          ? 'rgba(124, 45, 18, 0.88)'
          : 'rgba(15, 55, 28, 0.84)';
      ctx.strokeStyle = this.bannerTone === 'boss' ? '#fb7185' : '#fde047';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 22);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.font = '700 28px Fredoka, Nunito, sans-serif';
      ctx.fillStyle = '#fef9c3';
      ctx.fillText(this.bannerText, LOGICAL_WIDTH / 2, by + 38);

      if (this.bannerSub) {
        ctx.font = '700 15px Nunito, sans-serif';
        ctx.fillStyle = '#e2e8f0';
        ctx.fillText(this.bannerSub, LOGICAL_WIDTH / 2, by + 62);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  _drawProjectile(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y);

    if (p.type === 'pea') {
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 18);
      glow.addColorStop(0, 'rgba(134, 239, 172, 0.85)');
      glow.addColorStop(1, 'rgba(74, 222, 128, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();

      const g = ctx.createRadialGradient(-3, -3, 2, 0, 0, 10);
      g.addColorStop(0, '#dcfce7');
      g.addColorStop(0.55, '#4ade80');
      g.addColorStop(1, '#15803d');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (p.type === 'ice') {
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 20);
      glow.addColorStop(0, 'rgba(186, 230, 253, 0.9)');
      glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(p.age * 7);
      ctx.fillStyle = '#bae6fd';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.lineTo(0, -8);
      ctx.lineTo(-10, 0);
      ctx.lineTo(0, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (p.type === 'fire') {
      const glow = ctx.createRadialGradient(0, 0, 3, 0, 0, 26);
      glow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
      glow.addColorStop(0.5, 'rgba(249, 115, 22, 0.55)');
      glow.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();

      // Tail flame
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.moveTo(-24, 0);
      ctx.quadraticCurveTo(-8, -11, 8, -9);
      ctx.arc(8, 0, 9, -Math.PI / 2, Math.PI / 2);
      ctx.quadraticCurveTo(-8, 11, -24, 0);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(6, 0, 7.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === 'spore') {
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
      glow.addColorStop(0, 'rgba(233, 213, 255, 0.9)');
      glow.addColorStop(0.5, 'rgba(168, 85, 247, 0.5)');
      glow.addColorStop(1, 'rgba(88, 28, 135, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#7e22ce';
      ctx.strokeStyle = '#f5d0fe';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  _drawSunOrb(ctx, s) {
    ctx.save();
    ctx.translate(s.x, s.y);
    const scale = s.collected ? Math.max(0.2, s.collectAnim) : 1 + Math.sin(this.time * 6 + s.age) * 0.08;
    const expireFade = !s.collected && s.age > s.maxAge - 2.2 ? (Math.sin(this.time * 18) > 0 ? 0.5 : 1) : 1;
    ctx.globalAlpha = expireFade;
    ctx.scale(scale, scale);

    const halo = ctx.createRadialGradient(0, 0, 6, 0, 0, 32);
    halo.addColorStop(0, 'rgba(255, 244, 140, 0.95)');
    halo.addColorStop(0.55, 'rgba(255, 196, 0, 0.45)');
    halo.addColorStop(1, 'rgba(255, 196, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();

    // Rotating golden rays
    ctx.save();
    ctx.rotate(this.time * 1.4);
    ctx.fillStyle = '#fbbf24';
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(-4, -13);
      ctx.lineTo(0, -24);
      ctx.lineTo(4, -13);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#92400e';
    ctx.font = '900 11px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(s.amount), 0, 1);

    ctx.restore();
  }

  destroy() {
    this.loop.stop();
    soundManager.stopMusic();
  }
}
