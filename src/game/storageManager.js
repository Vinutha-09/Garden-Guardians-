const STORAGE_KEY = 'garden_guardians_save_v1';

const DEFAULT_SAVE = {
  unlockedLevel: 1,
  levelRecords: {}, // { [levelId]: { completed: bool, stars: 0..3, bestScore: number } }
  dailyRecords: {}, // { [dateKey]: { completed: bool, stars: 0..3, bestScore: number } }
  highScore: 0,
  totalCoins: 0,
  tutorialCompleted: false,
  settings: {
    musicEnabled: true,
    sfxEnabled: true,
    musicVolume: 0.42,
    sfxVolume: 0.65,
    reducedMotion: false,
    autoCollectSun: false,
  },
};

function mergeDefaults(parsed) {
  if (!parsed || typeof parsed !== 'object') return structuredClone(DEFAULT_SAVE);
  return {
    unlockedLevel:
      typeof parsed.unlockedLevel === 'number' && parsed.unlockedLevel >= 1
        ? Math.min(10, Math.floor(parsed.unlockedLevel))
        : 1,
    levelRecords:
      parsed.levelRecords && typeof parsed.levelRecords === 'object'
        ? parsed.levelRecords
        : {},
    dailyRecords:
      parsed.dailyRecords && typeof parsed.dailyRecords === 'object'
        ? parsed.dailyRecords
        : {},
    highScore: typeof parsed.highScore === 'number' ? parsed.highScore : 0,
    totalCoins: typeof parsed.totalCoins === 'number' ? parsed.totalCoins : 0,
    tutorialCompleted: Boolean(parsed.tutorialCompleted),
    settings: {
      ...DEFAULT_SAVE.settings,
      ...(parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {}),
    },
  };
}

export function loadSave() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE);
    return mergeDefaults(JSON.parse(raw));
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

export function persistSave(save) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function recordLevelVictory(save, { levelId, isDaily, dateKey, stars, score, coins }) {
  const next = mergeDefaults(save);
  next.totalCoins += Math.max(0, Math.floor(coins));
  next.highScore = Math.max(next.highScore, Math.floor(score));

  if (isDaily && dateKey) {
    const prev = next.dailyRecords[dateKey] || { completed: false, stars: 0, bestScore: 0 };
    next.dailyRecords[dateKey] = {
      completed: true,
      stars: Math.max(prev.stars, stars),
      bestScore: Math.max(prev.bestScore, Math.floor(score)),
    };
  } else if (typeof levelId === 'number') {
    const prev = next.levelRecords[levelId] || { completed: false, stars: 0, bestScore: 0 };
    next.levelRecords[levelId] = {
      completed: true,
      stars: Math.max(prev.stars, stars),
      bestScore: Math.max(prev.bestScore, Math.floor(score)),
    };
    if (levelId >= next.unlockedLevel && levelId < 10) {
      next.unlockedLevel = levelId + 1;
    }
  }

  persistSave(next);
  return next;
}

export function updateSettings(save, partialSettings) {
  const next = mergeDefaults(save);
  next.settings = {
    ...next.settings,
    ...partialSettings,
  };
  persistSave(next);
  return next;
}

export function markTutorialComplete(save) {
  const next = mergeDefaults(save);
  next.tutorialCompleted = true;
  persistSave(next);
  return next;
}

export function resetProgress(save) {
  const next = structuredClone(DEFAULT_SAVE);
  // Keep user's audio preferences when resetting progress
  if (save?.settings) {
    next.settings = { ...DEFAULT_SAVE.settings, ...save.settings };
  }
  persistSave(next);
  return next;
}

export function countTotalStars(save) {
  let total = 0;
  for (const rec of Object.values(save?.levelRecords || {})) {
    total += rec?.stars || 0;
  }
  return total;
}
