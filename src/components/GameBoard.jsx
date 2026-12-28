import React, { useEffect, useRef, useState } from 'react';
import { GardenGameEngine } from '../game/gameEngine.js';
import { PLANT_ORDER, SPEED_OPTIONS } from '../game/constants.js';
import { soundManager } from '../game/soundManager.js';
import { EnergyCounter } from './EnergyCounter.jsx';
import { PlantSelector } from './PlantSelector.jsx';
import { TutorialOverlay } from './TutorialOverlay.jsx';

export function GameBoard({
  level,
  runId,
  settings,
  showTutorial,
  onTutorialDone,
  onVictory,
  onGameOver,
  onRequestPause,
  onToggleSound,
  onToggleFullscreen,
  isFullscreen,
}) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const draggingPlantRef = useRef(null);

  const [hud, setHud] = useState({
    energy: level.startEnergy,
    score: 0,
    coinsEarned: 0,
    waveIndex: 0,
    totalWaves: level.waves.length,
    waveLabel: level.waves[0]?.label || 'Wave 1',
    progress: 0,
    selectedPlant: null,
    shovelActive: false,
    speed: 1,
    cooldowns: {},
    sweepersLeft: 5,
    mode: 'playing',
  });

  const [tutorialStep, setTutorialStep] = useState(0);
  const [tipDismissed, setTipDismissed] = useState(false);

  // Initialize engine once per level/runId
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new GardenGameEngine(canvas, {
      onHudUpdate: (snapshot) => setHud(snapshot),
      onVictory: (res) => onVictory(res),
      onGameOver: (res) => onGameOver(res),
      onFirstSunCollect: () => {
        setTutorialStep((prev) => (prev === 0 ? 1 : prev));
      },
      onFirstPlant: () => {
        setTutorialStep((prev) => (prev === 1 ? 2 : prev));
      },
    });

    engineRef.current = engine;
    engine.loadLevel(level, settings);
    setTipDismissed(false);
    setTutorialStep(0);

    const handleResize = () => engine.resize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      engine.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, runId]);

  // Keep engine settings synced without restarting gameplay
  useEffect(() => {
    engineRef.current?.applySettings(settings);
  }, [settings]);

  // Expose pause toggle control to parent
  useEffect(() => {
    const handleKey = (e) => {
      const eng = engineRef.current;
      if (!eng) return;
      if (e.key === 'Escape') {
        if (eng.selectedPlant || eng.shovelActive) {
          eng.selectPlant(null);
        } else {
          onRequestPause();
        }
        return;
      }
      if (e.key === 'p' || e.key === 'P' || e.key === ' ') {
        e.preventDefault();
        onRequestPause();
        return;
      }
      if (e.key === 'f' || e.key === 'F') {
        onToggleFullscreen();
        return;
      }
      if (e.key === 'x' || e.key === 'X') {
        eng.toggleShovel();
        return;
      }
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= PLANT_ORDER.length) {
        eng.selectPlant(PLANT_ORDER[num - 1]);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onRequestPause, onToggleFullscreen]);

  // Expose imperative pause hook via custom event so PauseMenu stays responsive
  useEffect(() => {
    const onPauseSync = (e) => {
      engineRef.current?.setPaused(Boolean(e.detail?.paused));
    };
    window.addEventListener('gg-pause-sync', onPauseSync);
    return () => window.removeEventListener('gg-pause-sync', onPauseSync);
  }, []);

  const soundOn = settings.musicEnabled || settings.sfxEnabled;

  const handleSpeedCycle = () => {
    const eng = engineRef.current;
    if (!eng) return;
    const idx = SPEED_OPTIONS.indexOf(hud.speed);
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    soundManager.playClick();
    eng.setSpeed(next);
  };

  return (
    <div className="game-screen">
      {/* Top HUD Bar */}
      <header className="game-hud">
        <div className="hud-left">
          <EnergyCounter energy={hud.energy} />
          <PlantSelector
            energy={hud.energy}
            cooldowns={hud.cooldowns}
            selectedPlant={hud.selectedPlant}
            shovelActive={hud.shovelActive}
            onSelectPlant={(id) => engineRef.current?.selectPlant(id)}
            onToggleShovel={() => engineRef.current?.toggleShovel()}
            onDragStartPlant={(id) => {
              draggingPlantRef.current = id;
            }}
          />
        </div>

        <div className="hud-right">
          <div className="hud-info-cluster">
            <div className="hud-chip">
              <span className="chip-label">{level.isDaily ? 'DAILY' : `LVL ${level.id}`}</span>
              <span className="chip-val">
                W{hud.waveIndex + 1}/{hud.totalWaves}
              </span>
            </div>
            <div className="hud-chip">
              <span className="chip-label">SCORE</span>
              <span className="chip-val">{hud.score}</span>
            </div>
            <div className="hud-chip coins">
              <span className="chip-label">COINS</span>
              <span className="chip-val">+{hud.coinsEarned}</span>
            </div>
          </div>

          <div className="hud-controls">
            <button
              type="button"
              className={`hud-btn speed ${hud.speed > 1 ? 'active' : ''}`}
              onClick={handleSpeedCycle}
              title="Toggle Game Speed (1x / 1.5x / 2x)"
            >
              {hud.speed}×
            </button>
            <button
              type="button"
              className="hud-btn"
              onClick={onToggleSound}
              title={soundOn ? 'Mute Audio' : 'Unmute Audio'}
              aria-label="Toggle Sound"
            >
              {soundOn ? '🔊' : '🔇'}
            </button>
            <button
              type="button"
              className="hud-btn"
              onClick={onToggleFullscreen}
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              aria-label="Toggle Fullscreen"
            >
              {isFullscreen ? '⤢' : '⛶'}
            </button>
            <button
              type="button"
              className="hud-btn pause"
              onClick={onRequestPause}
              title="Pause Game (Space / P)"
              aria-label="Pause Game"
            >
              ⏸
            </button>
          </div>
        </div>
      </header>

      {/* Canvas Play Area */}
      <div className="canvas-stage">
        <canvas
          ref={canvasRef}
          className={`game-canvas ${
            hud.selectedPlant ? 'cursor-plant' : hud.shovelActive ? 'cursor-shovel' : ''
          }`}
          onPointerMove={(e) => engineRef.current?.handlePointerMove(e.clientX, e.clientY)}
          onPointerDown={(e) => engineRef.current?.handlePointerDown(e.clientX, e.clientY)}
          onDragOver={(e) => {
            e.preventDefault();
            engineRef.current?.handlePointerMove(e.clientX, e.clientY);
          }}
          onDrop={(e) => {
            e.preventDefault();
            const plantId = e.dataTransfer.getData('text/plain') || draggingPlantRef.current;
            if (plantId) {
              engineRef.current?.handleDropPlant(plantId, e.clientX, e.clientY);
              draggingPlantRef.current = null;
            }
          }}
        />

        {/* Subtle level tip pill (dismissible) */}
        {!showTutorial && !tipDismissed && level.introTip && (
          <div className="level-tip-pill" onClick={() => setTipDismissed(true)}>
            <span>💡 {level.introTip}</span>
            <button type="button" aria-label="Dismiss tip">
              ✕
            </button>
          </div>
        )}

        {/* Interactive Tutorial Overlay on Level 1 */}
        {showTutorial && (
          <TutorialOverlay
            step={tutorialStep}
            onNext={() => {
              soundManager.playClick();
              if (tutorialStep < 2) setTutorialStep((s) => s + 1);
              else onTutorialDone();
            }}
            onSkip={() => {
              soundManager.playClick();
              onTutorialDone();
            }}
          />
        )}

        {/* Bottom Progress Bar */}
        <div className="progress-bar-dock" aria-label="Wave progress">
          <span className="progress-label">
            {hud.waveLabel || `Wave ${hud.waveIndex + 1}`}
          </span>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${Math.max(3, Math.round(hud.progress * 100))}%` }}
            />
            {level.waves.map((w, idx) => {
              const pct = ((idx + 1) / level.waves.length) * 100;
              return (
                <span
                  key={idx}
                  className={`wave-marker ${w.isBoss ? 'boss' : w.isFlag ? 'flag' : ''} ${
                    hud.waveIndex >= idx ? 'reached' : ''
                  }`}
                  style={{ left: `${pct}%` }}
                  title={w.label}
                >
                  {w.isBoss ? '💀' : w.isFlag ? '🚩' : '•'}
                </span>
              );
            })}
          </div>
          <span className="progress-pct">{Math.round(hud.progress * 100)}%</span>
        </div>
      </div>
    </div>
  );
}
