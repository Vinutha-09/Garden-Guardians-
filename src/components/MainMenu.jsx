import React, { useEffect, useRef } from 'react';
import { drawBackground } from '../assets/backgrounds/BackgroundArt.js';
import { drawPlant } from '../assets/plants/PlantArt.js';
import { drawEnemy } from '../assets/enemies/EnemyArt.js';
import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from '../game/constants.js';
import { countTotalStars } from '../game/storageManager.js';

export function MainMenu({
  save,
  dailyCompleted,
  onPlay,
  onOpenLevels,
  onStartDaily,
  onOpenHowToPlay,
  onOpenSettings,
  onToggleSound,
}) {
  const canvasRef = useRef(null);
  const soundOn = save.settings.musicEnabled || save.settings.sfxEnabled;
  const totalStars = countTotalStars(save);

  // Living animated garden showcase behind the main menu
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_WIDTH * dpr;
    canvas.height = LOGICAL_HEIGHT * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;
    const start = performance.now();

    const showcasePlants = [
      { type: 'sunflower', x: 250, y: 315, bobOffset: 0.2 },
      { type: 'peashooter', x: 380, y: 420, bobOffset: 1.1 },
      { type: 'iceflower', x: 270, y: 525, bobOffset: 2.0 },
      { type: 'thornwall', x: 495, y: 525, bobOffset: 0.7 },
      { type: 'fireflower', x: 360, y: 630, bobOffset: 2.7 },
      { type: 'bombberry', x: 520, y: 630, bobOffset: 1.4 },
    ];

    const render = (now) => {
      const t = (now - start) / 1000;
      drawBackground(ctx, 'day', t, [], save.settings.reducedMotion);

      for (const sp of showcasePlants) {
        drawPlant(
          ctx,
          {
            ...sp,
            hp: 100,
            maxHp: 100,
            attackAnim: Math.max(0, Math.sin(t * 2 + sp.bobOffset) * 0.25),
            glowAmount: sp.type === 'sunflower' ? 0.35 + Math.sin(t * 2) * 0.25 : 0,
            hitFlash: 0,
            placePop: 0,
          },
          t
        );
      }

      // Friendly animated invaders strolling in from the far right
      const parade = [
        { type: 'goblin', x: 960 + Math.sin(t * 0.6) * 28, y: 425, phase: t * 5 },
        { type: 'bat', x: 1085 + Math.cos(t * 0.9) * 24, y: 325, phase: t * 10, flying: true },
        { type: 'shield', x: 1045 + Math.sin(t * 0.5 + 1) * 22, y: 545, phase: t * 4.5, shieldHp: 100, maxShieldHp: 100 },
        { type: 'runner', x: 930 + Math.sin(t * 1.1) * 32, y: 635, phase: t * 8 },
      ];
      for (const e of parade) {
        drawEnemy(ctx, {
          ...e,
          hp: 100,
          maxHp: 100,
          shieldHp: e.shieldHp || 0,
          maxShieldHp: e.maxShieldHp || 0,
          animPhase: e.phase,
          age: t,
          dead: false,
          hitFlash: 0,
          slowTimer: 0,
          burnTimer: 0,
          attacking: false,
          isBoss: false,
          name: '',
        });
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [save.settings.reducedMotion]);

  return (
    <div className="screen menu-screen">
      <canvas ref={canvasRef} className="menu-bg-canvas" aria-hidden="true" />
      <div className="menu-scrim" aria-hidden="true" />

      <header className="menu-topbar">
        <div className="stat-pills">
          <div className="stat-pill" title="Total Stars Earned">
            <span className="pill-icon">⭐</span>
            <span>{totalStars} / 30</span>
          </div>
          <div className="stat-pill" title="Collected Coins">
            <span className="pill-icon">🪙</span>
            <span>{save.totalCoins}</span>
          </div>
          <div className="stat-pill" title="Best Score">
            <span className="pill-icon">🏆</span>
            <span>{save.highScore}</span>
          </div>
        </div>

        <button
          type="button"
          className={`sound-fab ${soundOn ? 'on' : 'off'}`}
          onClick={onToggleSound}
          title={soundOn ? 'Mute Sound & Music' : 'Enable Sound & Music'}
          aria-label={soundOn ? 'Mute Sound' : 'Enable Sound'}
        >
          <span>{soundOn ? '🔊' : '🔇'}</span>
          <span className="sound-fab-label">{soundOn ? 'Sound ON' : 'Sound OFF'}</span>
        </button>
      </header>

      <main className="menu-center">
        <div className="title-emblem">
          <div className="title-badge">MAGICAL 2D TOWER DEFENSE</div>
          <h1 className="game-title">
            <span className="title-line top">Garden</span>
            <span className="title-line bottom">Guardians</span>
          </h1>
          <p className="game-tagline">
            Plant heroes, gather sunlight, and protect your sanctuary from invading creatures!
          </p>
        </div>

        <div className="menu-actions">
          <button type="button" className="btn-hero" onClick={onPlay}>
            <span className="btn-icon">▶</span>
            <span>Play Game</span>
            <span className="btn-sub">Level {save.unlockedLevel}</span>
          </button>

          <div className="menu-grid-btns">
            <button type="button" className="btn-wood" onClick={onOpenLevels}>
              <span>🗺️</span> Level Selection
            </button>
            <button type="button" className="btn-daily" onClick={onStartDaily}>
              <span>📅</span> Daily Challenge
              {dailyCompleted && <span className="daily-done-dot" title="Completed Today!">✓</span>}
            </button>
            <button type="button" className="btn-wood" onClick={onOpenHowToPlay}>
              <span>📖</span> How to Play
            </button>
            <button type="button" className="btn-wood" onClick={onOpenSettings}>
              <span>⚙️</span> Settings
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
