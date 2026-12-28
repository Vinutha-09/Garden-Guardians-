import React, { useState } from 'react';

export function Settings({ settings, onUpdateSettings, onResetProgress, onClose }) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>⚙️ Settings</h2>
          <button type="button" className="btn-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="modal-body settings-body">
          <div className="setting-row">
            <div>
              <h4>🎵 Garden Music</h4>
              <p>Synthesized pastoral, night, and boss soundtracks</p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={settings.musicEnabled}
                onChange={(e) => onUpdateSettings({ musicEnabled: e.target.checked })}
              />
              <span className="slider" />
            </label>
          </div>

          <div className="setting-row slider-row">
            <span>Music Volume</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.musicVolume}
              disabled={!settings.musicEnabled}
              onChange={(e) => onUpdateSettings({ musicVolume: parseFloat(e.target.value) })}
            />
            <span className="pct">{Math.round(settings.musicVolume * 100)}%</span>
          </div>

          <div className="setting-row">
            <div>
              <h4>🔊 Sound Effects</h4>
              <p>Planting, projectiles, explosions, and victory fanfare</p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={settings.sfxEnabled}
                onChange={(e) => onUpdateSettings({ sfxEnabled: e.target.checked })}
              />
              <span className="slider" />
            </label>
          </div>

          <div className="setting-row slider-row">
            <span>SFX Volume</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.sfxVolume}
              disabled={!settings.sfxEnabled}
              onChange={(e) => onUpdateSettings({ sfxVolume: parseFloat(e.target.value) })}
            />
            <span className="pct">{Math.round(settings.sfxVolume * 100)}%</span>
          </div>

          <div className="setting-row">
            <div>
              <h4>✨ Auto-Collect Sun Orbs</h4>
              <p>Automatically collects landed Sun Orbs after 2 seconds</p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={Boolean(settings.autoCollectSun)}
                onChange={(e) => onUpdateSettings({ autoCollectSun: e.target.checked })}
              />
              <span className="slider" />
            </label>
          </div>

          <div className="setting-row">
            <div>
              <h4>🌿 Reduced Motion</h4>
              <p>Disables screen shake and heavy drifting weather effects</p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={Boolean(settings.reducedMotion)}
                onChange={(e) => onUpdateSettings({ reducedMotion: e.target.checked })}
              />
              <span className="slider" />
            </label>
          </div>

          <div className="danger-zone">
            {!confirmReset ? (
              <button
                type="button"
                className="btn-danger-outline"
                onClick={() => setConfirmReset(true)}
              >
                Reset Saved Progress
              </button>
            ) : (
              <div className="confirm-reset-box">
                <span>Erase all stars, unlocked levels, high scores, and coins?</span>
                <div>
                  <button
                    type="button"
                    className="btn-ghost-sm"
                    onClick={() => setConfirmReset(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn-danger-sm"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                  >
                    Yes, Reset
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
