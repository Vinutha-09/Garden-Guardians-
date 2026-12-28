import React from 'react';

export function PauseMenu({ level, onResume, onRestart, onOpenSettings, onMenu }) {
  return (
    <div className="modal-backdrop">
      <div className="modal-card compact">
        <div className="modal-center-head">
          <div className="modal-emoji">⏸️</div>
          <h2>Game Paused</h2>
          <p>{level?.isDaily ? level.subtitle : `Level ${level?.id}: ${level?.name}`}</p>
        </div>

        <div className="modal-stack-btns">
          <button type="button" className="btn-hero sm" onClick={onResume}>
            ▶ Resume Garden
          </button>
          <button type="button" className="btn-wood" onClick={onRestart}>
            ↻ Restart Level
          </button>
          <button type="button" className="btn-wood" onClick={onOpenSettings}>
            ⚙️ Settings
          </button>
          <button type="button" className="btn-ghost-block" onClick={onMenu}>
            🏠 Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
