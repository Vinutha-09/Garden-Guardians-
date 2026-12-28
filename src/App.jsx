import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  loadSave,
  markTutorialComplete,
  recordLevelVictory,
  resetProgress,
  updateSettings,
} from './game/storageManager.js';
import { generateDailyChallenge, getLevelById } from './game/levelManager.js';
import { soundManager } from './game/soundManager.js';
import { getTodayKey } from './game/seededRandom.js';
import { MainMenu } from './components/MainMenu.jsx';
import { LevelSelector } from './components/LevelSelector.jsx';
import { GameBoard } from './components/GameBoard.jsx';
import { HowToPlay } from './components/HowToPlay.jsx';
import { Settings } from './components/Settings.jsx';
import { PauseMenu } from './components/PauseMenu.jsx';
import { GameOver } from './components/GameOver.jsx';
import { VictoryScreen } from './components/VictoryScreen.jsx';

export function App() {
  const [save, setSave] = useState(() => loadSave());
  const [screen, setScreen] = useState('menu'); // 'menu' | 'levels' | 'playing'
  const [activeLevel, setActiveLevel] = useState(() => getLevelById(1));
  const [runId, setRunId] = useState(1);

  const [paused, setPaused] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [forceTutorial, setForceTutorial] = useState(false);

  const [victoryResult, setVictoryResult] = useState(null);
  const [isNewHighScore, setIsNewHighScore] = useState(false);
  const [gameOverResult, setGameOverResult] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const todayKey = getTodayKey();
  const dailyConfig = useMemo(() => generateDailyChallenge(todayKey), [todayKey]);

  // Apply audio settings immediately on mount and whenever settings change
  useEffect(() => {
    soundManager.applySettings(save.settings);
  }, [save.settings]);

  // Play gentle menu music once audio is unlocked
  useEffect(() => {
    if (screen === 'menu' || screen === 'levels') {
      soundManager.startMusic('menu');
    }
  }, [screen]);

  // First user gesture unlocks Web Audio API smoothly
  useEffect(() => {
    const unlockOnce = () => {
      soundManager.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce);
    window.addEventListener('keydown', unlockOnce);
    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
  }, []);

  // Track fullscreen changes cleanly
  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const syncEnginePause = useCallback((shouldPause) => {
    setPaused(shouldPause);
    window.dispatchEvent(new CustomEvent('gg-pause-sync', { detail: { paused: shouldPause } }));
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    soundManager.playClick();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const handleUpdateSettings = useCallback((partial) => {
    setSave((prev) => updateSettings(prev, partial));
  }, []);

  const handleQuickToggleSound = useCallback(() => {
    soundManager.unlock();
    setSave((prev) => {
      const anyOn = prev.settings.musicEnabled || prev.settings.sfxEnabled;
      const next = updateSettings(prev, {
        musicEnabled: !anyOn,
        sfxEnabled: !anyOn,
      });
      if (!anyOn) soundManager.playClick();
      return next;
    });
  }, []);

  const startLevel = useCallback(
    (lvlConfig, replayTut = false) => {
      soundManager.unlock();
      soundManager.playClick();
      setActiveLevel(lvlConfig);
      setVictoryResult(null);
      setGameOverResult(null);
      setIsNewHighScore(false);
      setPaused(false);
      setShowHowToPlay(false);
      setShowSettings(false);
      setForceTutorial(replayTut);
      setRunId((n) => n + 1);
      setScreen('playing');
    },
    []
  );

  const handleVictory = useCallback(
    (result) => {
      const lvl = result.level;
      setVictoryResult(result);
      setSave((prev) => {
        setIsNewHighScore(result.score > prev.highScore);
        return recordLevelVictory(prev, {
          levelId: lvl.id,
          isDaily: Boolean(lvl.isDaily),
          dateKey: lvl.dateKey,
          stars: result.stars,
          score: result.score,
          coins: result.coinsEarned,
        });
      });
    },
    []
  );

  const handleGameOver = useCallback((result) => {
    setGameOverResult(result);
  }, []);

  const handleRequestPause = useCallback(() => {
    if (victoryResult || gameOverResult) return;
    soundManager.playClick();
    syncEnginePause(!paused);
  }, [paused, victoryResult, gameOverResult, syncEnginePause]);

  const handleTutorialDone = useCallback(() => {
    setForceTutorial(false);
    setSave((prev) => markTutorialComplete(prev));
  }, []);

  const handleResetProgress = useCallback(() => {
    soundManager.playClick();
    setSave((prev) => resetProgress(prev));
  }, []);

  const showTutorial =
    screen === 'playing' &&
    !activeLevel.isDaily &&
    activeLevel.id === 1 &&
    (forceTutorial || !save.tutorialCompleted);

  return (
    <div className="app-root">
      {screen === 'menu' && (
        <MainMenu
          save={save}
          dailyCompleted={Boolean(save.dailyRecords?.[todayKey]?.completed)}
          onPlay={() => startLevel(getLevelById(save.unlockedLevel))}
          onOpenLevels={() => {
            soundManager.playClick();
            setScreen('levels');
          }}
          onStartDaily={() => startLevel(dailyConfig)}
          onOpenHowToPlay={() => {
            soundManager.playClick();
            setShowHowToPlay(true);
          }}
          onOpenSettings={() => {
            soundManager.playClick();
            setShowSettings(true);
          }}
          onToggleSound={handleQuickToggleSound}
        />
      )}

      {screen === 'levels' && (
        <LevelSelector
          save={save}
          dailyConfig={dailyConfig}
          onSelectLevel={(id) => startLevel(getLevelById(id))}
          onStartDaily={() => startLevel(dailyConfig)}
          onBack={() => {
            soundManager.playClick();
            setScreen('menu');
          }}
        />
      )}

      {screen === 'playing' && (
        <GameBoard
          level={activeLevel}
          runId={runId}
          settings={save.settings}
          showTutorial={showTutorial}
          onTutorialDone={handleTutorialDone}
          onVictory={handleVictory}
          onGameOver={handleGameOver}
          onRequestPause={handleRequestPause}
          onToggleSound={handleQuickToggleSound}
          onToggleFullscreen={handleToggleFullscreen}
          isFullscreen={isFullscreen}
        />
      )}

      {/* Pause Overlay */}
      {screen === 'playing' && paused && !showSettings && !victoryResult && !gameOverResult && (
        <PauseMenu
          level={activeLevel}
          onResume={() => {
            soundManager.playClick();
            syncEnginePause(false);
          }}
          onRestart={() => startLevel(activeLevel)}
          onOpenSettings={() => {
            soundManager.playClick();
            setShowSettings(true);
          }}
          onMenu={() => {
            soundManager.playClick();
            setPaused(false);
            setScreen('menu');
          }}
        />
      )}

      {/* Game Over Screen */}
      {screen === 'playing' && gameOverResult && (
        <GameOver
          result={gameOverResult}
          onRetry={() => startLevel(activeLevel)}
          onLevelSelect={() => {
            soundManager.playClick();
            setGameOverResult(null);
            setScreen('levels');
          }}
          onMenu={() => {
            soundManager.playClick();
            setGameOverResult(null);
            setScreen('menu');
          }}
        />
      )}

      {/* Victory Screen */}
      {screen === 'playing' && victoryResult && (
        <VictoryScreen
          result={victoryResult}
          isNewHighScore={isNewHighScore}
          hasNextLevel={!activeLevel.isDaily && activeLevel.id < 10}
          onNextLevel={() => startLevel(getLevelById(activeLevel.id + 1))}
          onReplay={() => startLevel(activeLevel)}
          onLevelSelect={() => {
            soundManager.playClick();
            setVictoryResult(null);
            setScreen('levels');
          }}
          onMenu={() => {
            soundManager.playClick();
            setVictoryResult(null);
            setScreen('menu');
          }}
        />
      )}

      {/* How To Play Modal */}
      {showHowToPlay && (
        <HowToPlay
          onClose={() => {
            soundManager.playClick();
            setShowHowToPlay(false);
          }}
          onReplayTutorial={() => startLevel(getLevelById(1), true)}
        />
      )}

      {/* Settings Modal */}
      {showSettings && (
        <Settings
          settings={save.settings}
          onUpdateSettings={handleUpdateSettings}
          onResetProgress={handleResetProgress}
          onClose={() => {
            soundManager.playClick();
            setShowSettings(false);
          }}
        />
      )}
    </div>
  );
}

export default App;
