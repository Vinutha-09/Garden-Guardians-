import { createSeededRandom, getTodayKey, seededInt, seededPick } from './seededRandom.js';

// Helper to build a timed wave spawn list cleanly
// entries: array of [type, delayAfter, count?, rowHint?]
function buildWave(label, entries, isFlag = false, isBoss = false) {
  const spawns = [];
  for (const e of entries) {
    const [type, delay, count = 1, row = null, options = null] = e;
    for (let i = 0; i < count; i++) {
      spawns.push({
        type,
        delay: i === 0 ? delay : Math.max(0.7, delay * 0.55),
        row,
        options,
      });
    }
  }
  return { label, isFlag, isBoss, spawns };
}

export const LEVELS = [
  {
    id: 1,
    name: 'Sunny Meadow',
    subtitle: 'Learn the ropes of garden defense',
    difficulty: 'Easy',
    environment: 'day',
    music: 'day',
    startEnergy: 150,
    skySunInterval: 7.5,
    rewardCoins: 40,
    obstacles: [],
    introTip: 'Place Sunflower Guardians for energy, then Peashooters to defend each lane!',
    newEnemy: 'goblin',
    waves: [
      buildWave('Wave 1', [['goblin', 4.5], ['goblin', 7.5], ['goblin', 7.0]]),
      buildWave('Wave 2', [['goblin', 4.0, 2], ['goblin', 6.5], ['goblin', 5.5, 2]]),
      buildWave('Final Wave', [['goblin', 3.5, 3], ['goblin', 5.0, 2], ['goblin', 4.5, 2]], true),
    ],
  },
  {
    id: 2,
    name: 'Clover Path',
    subtitle: 'Swift crimson runners dash in',
    difficulty: 'Easy',
    environment: 'day',
    music: 'day',
    startEnergy: 175,
    skySunInterval: 7.5,
    rewardCoins: 55,
    obstacles: [],
    introTip: 'Fast Runners sprint quickly! An Ice Flower will chill them down.',
    newEnemy: 'runner',
    waves: [
      buildWave('Wave 1', [['goblin', 4.0], ['goblin', 6.0], ['runner', 6.0], ['goblin', 5.5]]),
      buildWave('Wave 2', [['runner', 3.5, 2], ['goblin', 5.5, 2], ['runner', 4.5, 2]]),
      buildWave('Final Wave', [['goblin', 3.2, 2], ['runner', 4.0, 3], ['goblin', 4.0, 2], ['runner', 3.5, 2]], true),
    ],
  },
  {
    id: 3,
    name: 'Briar Gate',
    subtitle: 'Heavy armored trolls march forth',
    difficulty: 'Medium',
    environment: 'day',
    music: 'day',
    startEnergy: 200,
    skySunInterval: 8.0,
    rewardCoins: 70,
    obstacles: [],
    introTip: 'Armored Trolls soak lots of hits. Block them with Thorn Wall or blast with Bomb Berry!',
    newEnemy: 'troll',
    waves: [
      buildWave('Wave 1', [['goblin', 4.0, 2], ['troll', 6.5], ['goblin', 5.5, 2]]),
      buildWave('Wave 2', [['runner', 3.5, 2], ['troll', 5.5], ['goblin', 4.5, 2], ['troll', 6.0]]),
      buildWave('Final Wave', [['troll', 3.5, 2], ['runner', 4.2, 3], ['troll', 5.0], ['goblin', 3.5, 3]], true),
    ],
  },
  {
    id: 4,
    name: 'Dusk Orchard',
    subtitle: 'Twilight bats glide over walls',
    difficulty: 'Medium',
    environment: 'sunset',
    music: 'day',
    startEnergy: 225,
    skySunInterval: 8.5,
    rewardCoins: 85,
    obstacles: [],
    introTip: 'Flying Bats glide right over Thorn Walls! Protect lanes with Peashooters or Ice Flowers.',
    newEnemy: 'bat',
    waves: [
      buildWave('Wave 1', [['goblin', 4.0, 2], ['bat', 5.5], ['runner', 5.0], ['bat', 5.0]]),
      buildWave('Wave 2', [['bat', 3.2, 2], ['troll', 5.5], ['bat', 4.5, 2], ['goblin', 4.0, 2]]),
      buildWave('Wave 3', [['runner', 3.5, 2], ['bat', 3.8, 3], ['troll', 5.0], ['bat', 4.0, 2]]),
      buildWave('Final Wave', [['bat', 2.8, 3], ['troll', 4.0, 2], ['runner', 3.5, 3], ['bat', 3.5, 3]], true),
    ],
  },
  {
    id: 5,
    name: 'Blossom Surge',
    subtitle: 'Shield carriers lead big waves',
    difficulty: 'Medium',
    environment: 'day',
    music: 'day',
    startEnergy: 250,
    skySunInterval: 8.0,
    rewardCoins: 100,
    obstacles: [],
    introTip: 'Shield Carriers absorb damage first. Fire Flowers melt wooden shields 45% faster!',
    newEnemy: 'shield',
    waves: [
      buildWave('Wave 1', [['goblin', 3.8, 2], ['shield', 5.5], ['runner', 4.5, 2]]),
      buildWave('Wave 2', [['shield', 3.8, 2], ['bat', 4.5, 2], ['troll', 5.5], ['goblin', 3.5, 2]]),
      buildWave('Wave 3', [['runner', 3.2, 3], ['shield', 4.2, 2], ['bat', 4.0, 2], ['troll', 5.0]]),
      buildWave('Final Wave', [['shield', 3.0, 3], ['troll', 3.8, 2], ['bat', 3.2, 3], ['runner', 3.0, 3]], true),
    ],
  },
  {
    id: 6,
    name: 'Moonlit Puddles',
    subtitle: 'Night falls & puddles block tiles',
    difficulty: 'Hard',
    environment: 'night',
    music: 'night',
    startEnergy: 275,
    skySunInterval: 13.5,
    rewardCoins: 120,
    obstacles: [
      { row: 1, col: 3, type: 'puddle' },
      { row: 3, col: 3, type: 'puddle' },
      { row: 2, col: 5, type: 'puddle' },
      { row: 0, col: 6, type: 'puddle' },
      { row: 4, col: 6, type: 'puddle' },
    ],
    introTip: 'Night skies drop less energy — plant extra Sunflowers! Build around Moon Puddles.',
    waves: [
      buildWave('Wave 1', [['goblin', 4.0, 2], ['bat', 4.8, 2], ['shield', 5.0]]),
      buildWave('Wave 2', [['shield', 3.5, 2], ['runner', 3.8, 2], ['troll', 5.2], ['bat', 4.0, 2]]),
      buildWave('Wave 3', [['bat', 3.0, 3], ['troll', 4.2, 2], ['shield', 3.8, 2], ['runner', 3.2, 3]]),
      buildWave('Final Wave', [['troll', 3.2, 2], ['shield', 3.2, 3], ['bat', 2.8, 4], ['runner', 2.8, 3]], true),
    ],
  },
  {
    id: 7,
    name: 'Twilight Siege',
    subtitle: 'Ancient stones & fierce combos',
    difficulty: 'Hard',
    environment: 'sunset',
    music: 'day',
    startEnergy: 300,
    skySunInterval: 10.5,
    rewardCoins: 135,
    obstacles: [
      { row: 0, col: 4, type: 'stone' },
      { row: 2, col: 4, type: 'stone' },
      { row: 4, col: 4, type: 'stone' },
    ],
    introTip: 'Enemies combine Shields, Trolls, and Bats together. Fire + Ice slows & melts!',
    waves: [
      buildWave('Wave 1', [['shield', 3.6, 2], ['runner', 4.0, 2], ['bat', 4.2, 2]]),
      buildWave('Wave 2', [['troll', 3.5, 2], ['shield', 4.0, 2], ['bat', 3.4, 3], ['goblin', 3.0, 3]]),
      buildWave('Wave 3', [['runner', 2.8, 4], ['troll', 3.6, 2], ['shield', 3.5, 2], ['bat', 3.2, 3]]),
      buildWave('Final Wave', [['troll', 3.0, 3], ['shield', 3.0, 3], ['bat', 2.6, 4], ['runner', 2.5, 4]], true),
    ],
  },
  {
    id: 8,
    name: 'Starlit Rush',
    subtitle: 'Relentless waves under the stars',
    difficulty: 'Hard',
    environment: 'night',
    music: 'night',
    startEnergy: 325,
    skySunInterval: 13.0,
    rewardCoins: 155,
    obstacles: [
      { row: 1, col: 2, type: 'puddle' },
      { row: 3, col: 2, type: 'puddle' },
      { row: 2, col: 6, type: 'stone' },
    ],
    introTip: 'Fast, dense waves! Keep Bomb Berry ready for emergencies.',
    waves: [
      buildWave('Wave 1', [['runner', 3.2, 3], ['bat', 3.5, 2], ['shield', 4.0, 2]]),
      buildWave('Wave 2', [['troll', 3.2, 2], ['runner', 2.8, 4], ['bat', 3.0, 3], ['shield', 3.4, 2]]),
      buildWave('Wave 3', [['shield', 2.8, 3], ['troll', 3.2, 2], ['bat', 2.6, 4], ['runner', 2.4, 4]]),
      buildWave('Wave 4', [['troll', 2.8, 3], ['shield', 2.8, 3], ['runner', 2.2, 4], ['bat', 2.5, 4]]),
      buildWave('Final Wave', [['troll', 2.6, 3], ['shield', 2.6, 4], ['bat', 2.2, 5], ['runner', 2.2, 4]], true),
    ],
  },
  {
    id: 9,
    name: "Warden's Hollow",
    subtitle: 'A mini-boss awakens in the mist',
    difficulty: 'Expert',
    environment: 'mist',
    music: 'night',
    startEnergy: 375,
    skySunInterval: 11.5,
    rewardCoins: 190,
    obstacles: [
      { row: 1, col: 5, type: 'stone' },
      { row: 3, col: 5, type: 'stone' },
      { row: 0, col: 3, type: 'puddle' },
      { row: 4, col: 3, type: 'puddle' },
    ],
    introTip: 'The Hollow Warden mini-boss arrives in the Final Wave with Root Slam & summons!',
    newEnemy: 'boss',
    waves: [
      buildWave('Wave 1', [['goblin', 3.4, 2], ['shield', 4.0, 2], ['bat', 3.8, 2]]),
      buildWave('Wave 2', [['troll', 3.4, 2], ['runner', 3.0, 3], ['shield', 3.6, 2], ['bat', 3.2, 3]]),
      buildWave('Wave 3', [['troll', 3.0, 3], ['shield', 3.0, 2], ['bat', 2.8, 3], ['runner', 2.6, 4]]),
      buildWave(
        'Mini-Boss!',
        [
          ['boss', 3.5, 1, 2, { name: 'Hollow Warden', hp: 1150, shieldHp: 180, isMiniBoss: true }],
          ['shield', 5.0, 2],
          ['bat', 4.2, 3],
          ['runner', 4.5, 3],
        ],
        true,
        true
      ),
    ],
  },
  {
    id: 10,
    name: "Lord Bramble's Keep",
    subtitle: 'The ultimate showdown for the garden',
    difficulty: 'Expert',
    environment: 'boss',
    music: 'boss',
    startEnergy: 425,
    skySunInterval: 10.5,
    rewardCoins: 300,
    obstacles: [
      { row: 1, col: 4, type: 'stone' },
      { row: 3, col: 4, type: 'stone' },
    ],
    introTip: 'Defeat Lord Bramble! Watch for his Root Slam, Bark Shield, Spore Bolts, and Summons!',
    waves: [
      buildWave('Wave 1', [['shield', 3.2, 2], ['runner', 3.0, 3], ['bat', 3.4, 3]]),
      buildWave('Wave 2', [['troll', 3.2, 2], ['shield', 3.2, 2], ['bat', 2.8, 3], ['runner', 2.6, 3]]),
      buildWave('Wave 3', [['troll', 2.8, 3], ['shield', 2.8, 3], ['bat', 2.6, 4], ['runner', 2.5, 4]]),
      buildWave(
        'LORD BRAMBLE!',
        [
          ['boss', 3.2, 1, 2, { name: 'Lord Bramble', hp: 1950, shieldHp: 320, isMiniBoss: false }],
          ['shield', 5.5, 2],
          ['bat', 4.0, 3],
          ['troll', 6.5, 2],
          ['runner', 4.5, 4],
          ['bat', 4.2, 3],
        ],
        true,
        true
      ),
    ],
  },
];

const DAILY_MODIFIERS = [
  { id: 'swift', label: 'Swift Tide', desc: 'Enemies march 18% faster', speedMult: 1.18, hpMult: 1.0, skySunMult: 1.0 },
  { id: 'iron', label: 'Iron Bark', desc: 'Enemies have +22% health', speedMult: 1.0, hpMult: 1.22, skySunMult: 1.0 },
  { id: 'shower', label: 'Sun Shower', desc: 'Bonus sky energy, larger waves', speedMult: 1.05, hpMult: 1.05, skySunMult: 0.72 },
  { id: 'swarm', label: 'Twilight Swarm', desc: 'Extra Flying Bats in every wave', speedMult: 1.08, hpMult: 1.0, skySunMult: 1.15 },
];

export function generateDailyChallenge(dateKey = getTodayKey()) {
  const rng = createSeededRandom(`garden-guardians-daily-${dateKey}`);
  const env = seededPick(rng, ['day', 'sunset', 'night', 'mist']);
  const modifier = seededPick(rng, DAILY_MODIFIERS);
  const hasMiniBoss = rng() > 0.35;

  // Pick 3-4 well-spaced obstacles avoiding col 0-1 and col 7-8
  const obstacleCount = seededInt(rng, 2, 4);
  const used = new Set();
  const obstacles = [];
  let attempts = 0;
  while (obstacles.length < obstacleCount && attempts < 40) {
    attempts++;
    const row = seededInt(rng, 0, 4);
    const col = seededInt(rng, 2, 6);
    const key = `${row},${col}`;
    if (used.has(key)) continue;
    used.add(key);
    obstacles.push({ row, col, type: env === 'night' || rng() > 0.45 ? 'puddle' : 'stone' });
  }

  const pool = ['goblin', 'runner', 'troll', 'shield', 'bat'];
  const waves = [];
  const totalWaves = 4;

  for (let w = 0; w < totalWaves; w++) {
    const isFinal = w === totalWaves - 1;
    const entries = [];
    const groups = isFinal ? 5 : 3 + (w > 1 ? 1 : 0);

    if (isFinal && hasMiniBoss) {
      entries.push([
        'boss',
        3.5,
        1,
        seededInt(rng, 1, 3),
        { name: 'Daily Warden', hp: 1100, shieldHp: 180, isMiniBoss: true },
      ]);
    }

    for (let g = 0; g < groups; g++) {
      let type = seededPick(rng, pool);
      if (modifier.id === 'swarm' && g % 2 === 0) type = 'bat';
      const count = seededInt(rng, w === 0 ? 1 : 2, isFinal ? 4 : 3);
      const delay = 2.6 + rng() * 1.9;
      entries.push([type, delay, count]);
    }

    waves.push(buildWave(isFinal ? 'Final Wave' : `Wave ${w + 1}`, entries, isFinal, isFinal && hasMiniBoss));
  }

  return {
    id: 0,
    isDaily: true,
    dateKey,
    name: `Daily Challenge`,
    subtitle: `${dateKey} · ${modifier.label}`,
    modifier,
    difficulty: hasMiniBoss ? 'Expert' : 'Hard',
    environment: env,
    music: env === 'night' || env === 'mist' ? 'night' : 'day',
    startEnergy: env === 'night' ? 350 : 300,
    skySunInterval: (env === 'night' ? 12.0 : 8.5) * modifier.skySunMult,
    rewardCoins: 180,
    obstacles,
    enemySpeedMult: modifier.speedMult,
    enemyHpMult: modifier.hpMult,
    introTip: `Daily Seed ${dateKey}: ${modifier.desc}! Complete for 180 bonus coins.`,
    waves,
  };
}

export function getLevelById(id) {
  return LEVELS.find((l) => l.id === id) || LEVELS[0];
}
