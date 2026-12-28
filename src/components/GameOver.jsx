import React from 'react';

export function GameOver({ result, onRetry, onLevelSelect, onMenu }) {
  return (
    <div className="modal-backdrop">
      <div className="modal-card compact defeat-card">
        <div className="modal-center-head">
          <div className="modal-emoji">🥀</div>
          <h2>Garden Overrun!</h2>
          <p>
            Invaders broke through your defenses on{' '}
            <strong>
              Wave {result.waveReached} of {result.totalWaves}
            </strong>
            .
          </p>
        </div>

        <div className="result-stats">
          <div className="result-stat">
            <span>SCORE</span>
            <strong>{result.score}</strong>
          </div>
          <div className="result-stat">
            <span>DEFEATED</span>
            <strong>{result.enemiesDefeated}</strong>
          </div>
          <div className="result-stat">
            <span>COINS</span>
            <strong>+{result.coinsEarned}</strong>
          </div>
        </div>

        <div className="modal-stack-btns">
          <button type="button" className="btn-hero sm retry" onClick={onRetry}>
            ↻ Try Again
          </button>
          <button type="button" className="btn-wood" onClick={onLevelSelect}>
            🗺️ Level Selection
          </button>
          <button type="button" className="btn-ghost-block" onClick={onMenu}>
            🏠 Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
