import React, { useState } from 'react';
import { ENEMY_DEFS, ENEMY_ORDER, PLANT_DEFS, PLANT_ORDER } from '../game/constants.js';
import { Plant } from './Plant.jsx';
import { Enemy } from './Enemy.jsx';

export function HowToPlay({ onClose, onReplayTutorial }) {
  const [tab, setTab] = useState('basics');

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📖 How to Play Garden Guardians</h2>
          <button type="button" className="btn-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="tabs-row" role="tablist">
          {[
            ['basics', '🎯 Basics & Controls'],
            ['plants', '🌱 Defensive Plants'],
            ['enemies', '👾 Invading Enemies'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={`tab-btn ${tab === id ? 'active' : ''}`}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="modal-body scroll-body">
          {tab === 'basics' && (
            <div className="guide-grid">
              <div className="guide-box">
                <h3>☀️ 1. Gather Energy</h3>
                <p>
                  Collect falling golden Sun Orbs by hovering, clicking, or tapping them. Plant
                  <strong> Sunflower Guardians</strong> early for steady income — especially on
                  night levels!
                </p>
              </div>
              <div className="guide-box">
                <h3>🌱 2. Place Guardians</h3>
                <p>
                  Click a plant card (or press keys <code>1</code>–<code>6</code>) and click any
                  open grass tile. You can also <strong>drag and drop</strong> directly onto the
                  5×9 grid!
                </p>
              </div>
              <div className="guide-box">
                <h3>🪓 3. Shovel & Refund</h3>
                <p>
                  Need to reorganize? Select the <strong>Shovel</strong> (key <code>X</code>) and
                  click any plant to dig it up for a <strong>50% energy refund</strong>.
                </p>
              </div>
              <div className="guide-box">
                <h3>🛒 4. Last-Line Sweepers</h3>
                <p>
                  Each lane has a red <strong>Moss Sweeper</strong> cart guarding the garden gate.
                  If an enemy breaches it, the cart clears the lane once — lose it and the next
                  breach ends the game!
                </p>
              </div>
              <div className="guide-box full">
                <h3>⌨️ Quick Keyboard Shortcuts</h3>
                <div className="shortcut-chips">
                  <span><kbd>1</kbd>–<kbd>6</kbd> Select Plant</span>
                  <span><kbd>X</kbd> Shovel Tool</span>
                  <span><kbd>Space</kbd> / <kbd>P</kbd> Pause</span>
                  <span><kbd>Esc</kbd> Cancel Selection</span>
                  <span><kbd>F</kbd> Toggle Fullscreen</span>
                </div>
              </div>
              <div className="guide-footer-action">
                <button type="button" className="btn-primary-sm" onClick={onReplayTutorial}>
                  Replay Level 1 Tutorial
                </button>
              </div>
            </div>
          )}

          {tab === 'plants' && (
            <div className="codex-grid">
              {PLANT_ORDER.map((id) => {
                const p = PLANT_DEFS[id];
                return (
                  <div className="codex-card" key={id} style={{ '--codex-accent': p.accent }}>
                    <div className="codex-art">
                      <Plant type={id} size={58} />
                    </div>
                    <div className="codex-info">
                      <div className="codex-title-row">
                        <h4>{p.name}</h4>
                        <span className="codex-cost">☀️ {p.cost}</span>
                      </div>
                      <p>{p.description}</p>
                      <div className="codex-stats">
                        <span>HP: {p.hp}</span>
                        {p.damage > 0 && <span>DMG: {p.damage}</span>}
                        {p.blastDamage > 0 && <span>BLAST: {p.blastDamage}</span>}
                        <span>CD: {p.cooldown}s</span>
                      </div>
                      <small className="codex-tip">{p.restriction}</small>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'enemies' && (
            <div className="codex-grid">
              {ENEMY_ORDER.map((id) => {
                const e = ENEMY_DEFS[id];
                return (
                  <div className="codex-card" key={id} style={{ '--codex-accent': e.accent }}>
                    <div className="codex-art enemy">
                      <Enemy type={id} size={58} />
                    </div>
                    <div className="codex-info">
                      <div className="codex-title-row">
                        <h4>{e.name}</h4>
                        <span className="codex-cost enemy">+{e.score} pts</span>
                      </div>
                      <p>{e.description}</p>
                      <div className="codex-stats">
                        <span>HP: {e.hp}</span>
                        {e.shieldHp > 0 && <span>Shield: {e.shieldHp}</span>}
                        <span>{e.flying ? '🪽 Flying' : '🐾 Ground'}</span>
                      </div>
                      <small className="codex-tip">💡 {e.tip}</small>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
