import React from 'react';
import { LEVELS } from '../game/levelManager.js';
import { DIFFICULTY_STYLES, ENVIRONMENT_META } from '../game/constants.js';
import { getTodayKey } from '../game/seededRandom.js';
import { Enemy } from './Enemy.jsx';

export function LevelSelector({ save, dailyConfig, onSelectLevel, onStartDaily, onBack }) {
  const todayKey = getTodayKey();
  const dailyRec = save.dailyRecords?.[todayKey];

  return (
    <div className="screen overlay-page">
      <div className="panel-shell levels-shell">
        <div className="panel-header">
          <button type="button" className="btn-back" onClick={onBack}>
            ← Back
          </button>
          <div>
            <h2>Level Selection</h2>
            <p className="panel-subtitle">
              Progress through 10 handcrafted garden battles — unlock every star!
            </p>
          </div>
          <div className="header-pill">
            <span>🪙 {save.totalCoins}</span>
          </div>
        </div>

        {/* Daily Challenge Banner */}
        <div className="daily-banner">
          <div className="daily-banner-info">
            <span className="daily-chip">DAILY SEED · {todayKey}</span>
            <h3>
              {dailyConfig.modifier?.label} — {ENVIRONMENT_META[dailyConfig.environment]?.icon}{' '}
              {ENVIRONMENT_META[dailyConfig.environment]?.label}
            </h3>
            <p>{dailyConfig.modifier?.desc} · Reward: 🪙 {dailyConfig.rewardCoins} bonus coins</p>
          </div>
          <div className="daily-banner-cta">
            {dailyRec?.completed && (
              <div className="stars-row small">
                {[1, 2, 3].map((n) => (
                  <span key={n} className={n <= dailyRec.stars ? 'star earned' : 'star'}>
                    ★
                  </span>
                ))}
              </div>
            )}
            <button type="button" className="btn-daily-lg" onClick={onStartDaily}>
              {dailyRec?.completed ? 'Play Again' : 'Start Daily'}
            </button>
          </div>
        </div>

        <div className="levels-grid">
          {LEVELS.map((lvl) => {
            const unlocked = lvl.id <= save.unlockedLevel;
            const rec = save.levelRecords?.[lvl.id];
            const diff = DIFFICULTY_STYLES[lvl.difficulty] || DIFFICULTY_STYLES.Easy;
            const env = ENVIRONMENT_META[lvl.environment] || ENVIRONMENT_META.day;

            return (
              <button
                key={lvl.id}
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && onSelectLevel(lvl.id)}
                className={`level-card ${unlocked ? 'unlocked' : 'locked'} ${
                  rec?.completed ? 'completed' : ''
                } env-${lvl.environment}`}
              >
                <div className="level-card-top">
                  <span className="level-num">LVL {lvl.id}</span>
                  <span
                    className="diff-badge"
                    style={{ backgroundColor: diff.bg, color: diff.color, borderColor: diff.border }}
                  >
                    {lvl.difficulty}
                  </span>
                </div>

                <div className="level-visual">
                  {unlocked ? (
                    <>
                      <span className="env-pill">
                        {env.icon} {env.label}
                      </span>
                      {lvl.newEnemy && (
                        <div className="new-enemy-mini" title={`Features ${lvl.newEnemy}`}>
                          <Enemy type={lvl.newEnemy} size={42} />
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="lock-icon" aria-label="Locked">
                      🔒
                    </div>
                  )}
                </div>

                <div className="level-info">
                  <h3>{lvl.name}</h3>
                  <p>{lvl.subtitle}</p>
                </div>

                <div className="level-card-footer">
                  <div className="stars-row">
                    {[1, 2, 3].map((n) => (
                      <span key={n} className={rec && n <= rec.stars ? 'star earned' : 'star'}>
                        ★
                      </span>
                    ))}
                  </div>
                  <span className="level-score">
                    {rec?.bestScore ? `${rec.bestScore} pts` : unlocked ? 'Play →' : 'Locked'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
