// Logical canvas coordinate system (16:10 widescreen, crisp DPR-scaled)
export const LOGICAL_WIDTH = 1280;
export const LOGICAL_HEIGHT = 760;

// 5-row x 9-column magical garden grid
export const GRID_ROWS = 5;
export const GRID_COLS = 9;
export const GRID_OFFSET_X = 186;
export const GRID_OFFSET_Y = 178;
export const CELL_WIDTH = 104;
export const CELL_HEIGHT = 104;

// Left boundary (garden gate / moss sweepers) and right spawn edge
export const GATE_X = GRID_OFFSET_X - 48;
export const SPAWN_X = GRID_OFFSET_X + GRID_COLS * CELL_WIDTH + 68;
export const LOSE_X = GRID_OFFSET_X - 64;

export const PLANT_ORDER = [
  'sunflower',
  'peashooter',
  'iceflower',
  'thornwall',
  'bombberry',
  'fireflower',
];

export const PLANT_DEFS = {
  sunflower: {
    id: 'sunflower',
    name: 'Sunflower Guardian',
    shortName: 'Sunflower',
    cost: 50,
    hp: 110,
    cooldown: 5.0,
    role: 'Energy',
    tag: 'ECO',
    accent: '#f5b700',
    sunAmount: 25,
    sunInterval: 9.5,
    firstSunDelay: 3.5,
    damage: 0,
    fireRate: 0,
    description: 'Blooms golden Sun Orbs worth 25 energy every few seconds.',
    restriction: 'Ground tiles only. Place in back rows for safety.',
    hotkey: '1',
  },
  peashooter: {
    id: 'peashooter',
    name: 'Peashooter',
    shortName: 'Peashooter',
    cost: 100,
    hp: 135,
    cooldown: 5.5,
    role: 'Ranged',
    tag: 'ANTI-AIR',
    accent: '#38b000',
    damage: 24,
    fireRate: 1.35,
    projectileSpeed: 470,
    projectileType: 'pea',
    hitsAir: true,
    description: 'Fires crisp emerald energy seeds at ground and flying foes.',
    restriction: 'Ground tiles only. Needs a clear lane ahead.',
    hotkey: '2',
  },
  iceflower: {
    id: 'iceflower',
    name: 'Ice Flower',
    shortName: 'Ice Flower',
    cost: 150,
    hp: 135,
    cooldown: 7.0,
    role: 'Frost',
    tag: 'SLOW',
    accent: '#38bdf8',
    damage: 18,
    fireRate: 1.5,
    projectileSpeed: 430,
    projectileType: 'ice',
    slowFactor: 0.48,
    slowDuration: 3.4,
    hitsAir: true,
    description: 'Launches frost crystals that chill enemies, cutting speed by 52%.',
    restriction: 'Ground tiles only. Hits both ground and flying foes.',
    hotkey: '3',
  },
  thornwall: {
    id: 'thornwall',
    name: 'Thorn Wall',
    shortName: 'Thorn Wall',
    cost: 75,
    hp: 680,
    cooldown: 10.0,
    role: 'Shield',
    tag: 'TANK',
    accent: '#84a98c',
    thornDamage: 7,
    damage: 0,
    fireRate: 0,
    description: 'Sturdy briar sentinel that blocks ground foes and deals thorn damage.',
    restriction: 'Ground tiles only. Flying Bats glide right over it!',
    hotkey: '4',
  },
  bombberry: {
    id: 'bombberry',
    name: 'Bomb Berry',
    shortName: 'Bomb Berry',
    cost: 175,
    hp: 260,
    cooldown: 14.0,
    role: 'Explosive',
    tag: 'AOE',
    accent: '#ef233c',
    fuseTime: 0.85,
    blastDamage: 210,
    blastRadius: 1.72,
    hitsAir: true,
    description: 'Swells briefly then erupts in a huge 3x3 berry blast!',
    restriction: 'Instant one-use blast. Hits grouped foes & bosses hard.',
    hotkey: '5',
  },
  fireflower: {
    id: 'fireflower',
    name: 'Fire Flower',
    shortName: 'Fire Flower',
    cost: 200,
    hp: 145,
    cooldown: 8.5,
    role: 'Pyro',
    tag: 'BURN',
    accent: '#ff6d00',
    damage: 44,
    fireRate: 1.55,
    projectileSpeed: 495,
    projectileType: 'fire',
    burnDps: 11,
    burnDuration: 2.8,
    shieldMultiplier: 1.45,
    hitsAir: true,
    description: 'Blazing fireball orbs burn foes and shatter wooden shields fast.',
    restriction: 'Ground tiles only. Melts frost slow on direct hit.',
    hotkey: '6',
  },
};

export const ENEMY_ORDER = ['goblin', 'runner', 'troll', 'shield', 'bat', 'boss'];

export const ENEMY_DEFS = {
  goblin: {
    id: 'goblin',
    name: 'Basic Goblin',
    hp: 105,
    speed: 36,
    biteDamage: 18,
    biteInterval: 0.85,
    score: 25,
    coins: 3,
    flying: false,
    accent: '#6a994e',
    description: 'Mischievous mossy invader. Slow and predictable.',
    tip: 'Any Peashooter easily handles them.',
  },
  runner: {
    id: 'runner',
    name: 'Fast Runner',
    hp: 85,
    speed: 74,
    biteDamage: 16,
    biteInterval: 0.6,
    score: 40,
    coins: 5,
    flying: false,
    accent: '#e63946',
    description: 'Swift crimson sprinter imp that dashes down the lane.',
    tip: 'Ice Flower slows them down before they break through.',
  },
  troll: {
    id: 'troll',
    name: 'Armored Troll',
    hp: 360,
    speed: 25,
    biteDamage: 32,
    biteInterval: 1.0,
    score: 85,
    coins: 10,
    flying: false,
    accent: '#64748b',
    description: 'Hulking stone-moss brute wearing a battered pot helmet.',
    tip: 'Pair Thorn Wall with Fire Flower or Bomb Berry.',
  },
  shield: {
    id: 'shield',
    name: 'Shield Carrier',
    hp: 145,
    shieldHp: 185,
    speed: 33,
    biteDamage: 22,
    biteInterval: 0.85,
    score: 75,
    coins: 8,
    flying: false,
    accent: '#3b82f6',
    description: 'Carries an acorn-wood tower shield that absorbs extra hits.',
    tip: 'Fire Flower burns through wooden shields 45% faster!',
  },
  bat: {
    id: 'bat',
    name: 'Flying Bat',
    hp: 95,
    speed: 62,
    biteDamage: 18,
    biteInterval: 0.75,
    score: 60,
    coins: 7,
    flying: true,
    accent: '#9333ea',
    description: 'Twilight glider that flies straight over Thorn Walls.',
    tip: 'Use Peashooter, Ice Flower, or Fire Flower for air defense.',
  },
  boss: {
    id: 'boss',
    name: 'Bramble King Boss',
    hp: 1650,
    shieldHp: 260,
    speed: 19,
    biteDamage: 75,
    biteInterval: 1.15,
    score: 500,
    coins: 75,
    flying: false,
    isBoss: true,
    accent: '#7c2d12',
    description: 'Colossal bark golem with Root Slam, Summons, and Spore Bolts.',
    tip: 'Save Bomb Berries for its summons and layer Ice + Fire.',
  },
};

export const DIFFICULTY_STYLES = {
  Easy: { bg: '#dcfce7', color: '#166534', border: '#86efac' },
  Medium: { bg: '#fef3c7', color: '#92400e', border: '#fcd34d' },
  Hard: { bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' },
  Expert: { bg: '#f3e8ff', color: '#6b21a8', border: '#d8b4fe' },
};

export const ENVIRONMENT_META = {
  day: {
    label: 'Sunny Day',
    icon: '☀️',
    skySunBonus: 1.0,
  },
  sunset: {
    label: 'Golden Dusk',
    icon: '🌅',
    skySunBonus: 0.85,
  },
  night: {
    label: 'Starlit Night',
    icon: '🌙',
    skySunBonus: 0.42,
  },
  mist: {
    label: 'Misty Hollow',
    icon: '🌫️',
    skySunBonus: 0.55,
  },
  boss: {
    label: 'Bramble Keep',
    icon: '⚡',
    skySunBonus: 0.5,
  },
};

export const OBSTACLE_TYPES = {
  puddle: {
    id: 'puddle',
    label: 'Moon Puddle',
    description: 'Blocks direct planting',
  },
  stone: {
    id: 'stone',
    label: 'Mossy Stone',
    description: 'Ancient garden boulder',
  },
};

export const SPEED_OPTIONS = [1, 1.5, 2];

export const SHOVEL_REFUND_RATIO = 0.5;
