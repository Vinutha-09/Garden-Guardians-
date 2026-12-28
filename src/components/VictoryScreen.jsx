import React from 'react';

export function VictoryScreen({
  result,
  isNewHighScore,
  hasNextLevel,
  onNextLevel,
  onReplay,
  onLevelSelect,
  onMenu,
}) {
  return (
    <div className="modal-backdrop">
      <div className="modal-card compact victory-card">
        <div className="modal-center-head">
          <div className="victory-stars">
            {[1, 2, 3].map((n) => (
              <span
                key={n}
                className={`v-star ${n <= result.stars ? 'earned' : ''}`}
                style={{ animationDelay: `${n * 0.14}s` }}
              >
                ★
              </span>
            ))}
          </div>
          <h2>Garden Protected!</h2>
          <p>
            {result.level?.isDaily
              ? `Daily Challenge cleared! (${result.level.dateKey})`
              : `Level ${result.level?.id}: ${result.level?.name} Complete!`}
          </p>
          {isNewHighScore && <span className="new-record-badge">🏆 NEW HIGH SCORE!</span>}
        </div>

        <div className="result-stats">
          <div className="result-stat">
            <span>SCORE</span>
            <strong>{result.score}</strong>
          </div>
          <div className="result-stat">
            <span>SWEEPERS</span>
            <strong>{result.remainingSweepers}/5</strong>
          </div>
          <div className="result-stat">
            <span>REWARD</span>
            <strong>+{result.coinsEarned} 🪙</strong>
          </div>
        </div>

        <div className="modal-stack-btns">
          {hasNextLevel && (
            <button type="button" className="btn-hero sm" onClick={onNextLevel}>
              ▶ Next Level
            </button>
          )}
          <button type="button" className="btn-wood" onClick={onReplay}>
            ↻ Replay Level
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
