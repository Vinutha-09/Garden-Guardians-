import {
  CELL_HEIGHT,
  CELL_WIDTH,
  GRID_COLS,
  GRID_OFFSET_X,
  GRID_OFFSET_Y,
  GRID_ROWS,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
} from '../../game/constants.js';

// Precomputed ambient scenery so rendering stays super crisp & fast at 60 FPS
const CLOUDS = [
  { x: 140, y: 58, scale: 1.05, speed: 12 },
  { x: 520, y: 38, scale: 0.85, speed: 9 },
  { x: 920, y: 66, scale: 1.2, speed: 14 },
  { x: 1180, y: 44, scale: 0.78, speed: 10 },
];

const STARS = Array.from({ length: 42 }, (_, i) => ({
  x: (i * 197 + 43) % LOGICAL_WIDTH,
  y: (i * 89 + 17) % 155,
  r: 1.2 + (i % 3) * 0.8,
  phase: i * 1.37,
}));

const FLOWERS = [
  { x: 24, y: 158, c: '#ffd166' },
  { x: 78, y: 162, c: '#ff6b9d' },
  { x: 142, y: 154, c: '#ffffff' },
  { x: 1165, y: 156, c: '#ffd166' },
  { x: 1228, y: 164, c: '#ff6b9d' },
  { x: 44, y: 722, c: '#ff8fab' },
  { x: 112, y: 728, c: '#ffd166' },
  { x: 260, y: 725, c: '#c77dff' },
  { x: 480, y: 726, c: '#ffd166' },
  { x: 730, y: 724, c: '#ff8fab' },
  { x: 940, y: 728, c: '#ffffff' },
  { x: 1150, y: 722, c: '#ffd166' },
  { x: 1235, y: 728, c: '#c77dff' },
];

const PALETTES = {
  day: {
    skyTop: '#5ec8ff',
    skyMid: '#a7e8ff',
    skyBot: '#dff9e8',
    hillFar: '#67be6e',
    hillNear: '#47a452',
    grassA: '#6cc54b',
    grassB: '#5db63d',
    grassEdge: '#438f2c',
    pathBg: '#d8bc8b',
    pathBorder: '#b28f5c',
    cloudColor: 'rgba(255, 255, 255, 0.9)',
    treeLeaf1: '#2d8a3e',
    treeLeaf2: '#46ad52',
    treeLeaf3: '#74d16c',
    hedgeTop: '#3e9946',
    hedgeBot: '#296e31',
    ambientGlow: 'rgba(255, 240, 160, 0.16)',
  },
  sunset: {
    skyTop: '#5c4d9a',
    skyMid: '#e87f7f',
    skyBot: '#ffd08a',
    hillFar: '#6b7e55',
    hillNear: '#486b42',
    grassA: '#6ba844',
    grassB: '#5c9738',
    grassEdge: '#3e7226',
    pathBg: '#d1a87d',
    pathBorder: '#9b744f',
    cloudColor: 'rgba(255, 224, 194, 0.85)',
    treeLeaf1: '#2f6b3e',
    treeLeaf2: '#4e8a47',
    treeLeaf3: '#95b856',
    hedgeTop: '#3c7a3d',
    hedgeBot: '#26542b',
    ambientGlow: 'rgba(255, 168, 86, 0.18)',
  },
  night: {
    skyTop: '#0d1b3e',
    skyMid: '#1b3164',
    skyBot: '#2a486e',
    hillFar: '#1b3b4b',
    hillNear: '#152f35',
    grassA: '#2f6957',
    grassB: '#265a4b',
    grassEdge: '#1a4236',
    pathBg: '#5b6375',
    pathBorder: '#404757',
    cloudColor: 'rgba(130, 155, 200, 0.25)',
    treeLeaf1: '#153b37',
    treeLeaf2: '#1f544a',
    treeLeaf3: '#2f7261',
    hedgeTop: '#1f4f43',
    hedgeBot: '#14332d',
    ambientGlow: 'rgba(130, 190, 255, 0.08)',
  },
  mist: {
    skyTop: '#1e2f46',
    skyMid: '#3a556e',
    skyBot: '#6a8b94',
    hillFar: '#2e514f',
    hillNear: '#23403d',
    grassA: '#3e7861',
    grassB: '#336853',
    grassEdge: '#234d3d',
    pathBg: '#7a7e85',
    pathBorder: '#575b61',
    cloudColor: 'rgba(200, 224, 232, 0.35)',
    treeLeaf1: '#1f473e',
    treeLeaf2: '#2d6153',
    treeLeaf3: '#4a8572',
    hedgeTop: '#2b5e4e',
    hedgeBot: '#1c4036',
    ambientGlow: 'rgba(195, 235, 230, 0.14)',
  },
  boss: {
    skyTop: '#1f102b',
    skyMid: '#4c1d3d',
    skyBot: '#8b3a3a',
    hillFar: '#322238',
    hillNear: '#241a2b',
    grassA: '#435e3e',
    grassB: '#374f33',
    grassEdge: '#253823',
    pathBg: '#6b5349',
    pathBorder: '#47362e',
    cloudColor: 'rgba(180, 110, 130, 0.28)',
    treeLeaf1: '#2d2438',
    treeLeaf2: '#463348',
    treeLeaf3: '#6f4252',
    hedgeTop: '#353e2f',
    hedgeBot: '#21261e',
    ambientGlow: 'rgba(255, 110, 70, 0.14)',
  },
};

function drawCloud(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.arc(26, -10, 30, 0, Math.PI * 2);
  ctx.arc(58, -4, 26, 0, Math.PI * 2);
  ctx.arc(80, 6, 18, 0, Math.PI * 2);
  ctx.arc(-20, 8, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTree(ctx, x, y, scale, sway, pal) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Trunk
  ctx.fillStyle = '#6d4c3d';
  ctx.beginPath();
  ctx.roundRect(-10, -24, 20, 56, 6);
  ctx.fill();
  ctx.fillStyle = '#8a624f';
  ctx.fillRect(-6, -20, 5, 48);

  // Swaying canopy
  ctx.translate(0, -24);
  ctx.rotate(sway * 0.035);

  ctx.fillStyle = pal.treeLeaf1;
  ctx.beginPath();
  ctx.arc(0, -16, 36, 0, Math.PI * 2);
  ctx.arc(-26, -2, 24, 0, Math.PI * 2);
  ctx.arc(28, 0, 25, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = pal.treeLeaf2;
  ctx.beginPath();
  ctx.arc(-4, -22, 28, 0, Math.PI * 2);
  ctx.arc(18, -8, 21, 0, Math.PI * 2);
  ctx.arc(-18, -6, 19, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = pal.treeLeaf3;
  ctx.beginPath();
  ctx.arc(-10, -30, 14, 0, Math.PI * 2);
  ctx.arc(10, -24, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawTinyFlower(ctx, x, y, color, t) {
  const sway = Math.sin(t * 2 + x * 0.05) * 1.6;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#2d7a36';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.quadraticCurveTo(sway, 0, sway, -6);
  ctx.stroke();

  ctx.translate(sway, -8);
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 5, Math.sin(a) * 5, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGardenGate(ctx, env, time) {
  const gateX = 112;
  ctx.save();

  // Warm stone garden path strip leading off-screen left
  const pal = PALETTES[env] || PALETTES.day;
  ctx.fillStyle = pal.pathBg;
  ctx.fillRect(0, GRID_OFFSET_Y - 6, GRID_OFFSET_X - 8, GRID_ROWS * CELL_HEIGHT + 12);

  // Cobblestones along the garden entrance
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  for (let r = 0; r < 14; r++) {
    const sx = 12 + (r % 3) * 48;
    const sy = GRID_OFFSET_Y + r * 38;
    ctx.beginPath();
    ctx.roundRect(sx, sy, 36, 22, 7);
    ctx.fill();
  }

  // Cozy wooden cottage garden porch & picket fence on the left
  ctx.fillStyle = env === 'night' || env === 'boss' ? '#4a3731' : '#8b5e3c';
  ctx.fillRect(0, GRID_OFFSET_Y - 22, 76, GRID_ROWS * CELL_HEIGHT + 44);
  ctx.fillStyle = env === 'night' || env === 'boss' ? '#362723' : '#6c472c';
  ctx.fillRect(68, GRID_OFFSET_Y - 22, 12, GRID_ROWS * CELL_HEIGHT + 44);

  // Picket fence posts
  const isDark = env === 'night' || env === 'mist' || env === 'boss';
  for (let r = 0; r < GRID_ROWS; r++) {
    const cy = GRID_OFFSET_Y + r * CELL_HEIGHT;
    ctx.fillStyle = isDark ? '#b8a99a' : '#fff8e7';
    ctx.strokeStyle = isDark ? '#5c4e43' : '#c29b70';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(80, cy + 8, 12, CELL_HEIGHT - 16, 4);
    ctx.fill();
    ctx.stroke();

    // Glowing lantern post on every row border
    if (r === 0 || r === 2 || r === 4) {
      const ly = cy + CELL_HEIGHT / 2;
      const flicker = 0.85 + Math.sin(time * 5 + r * 2) * 0.15;
      const glow = ctx.createRadialGradient(gateX - 24, ly, 2, gateX - 24, ly, 36 * flicker);
      glow.addColorStop(0, isDark ? 'rgba(255, 224, 120, 0.7)' : 'rgba(255, 235, 160, 0.25)');
      glow.addColorStop(1, 'rgba(255, 220, 100, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(gateX - 24, ly, 36 * flicker, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#475569';
      ctx.fillRect(gateX - 28, ly - 10, 8, 20);
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(gateX - 24, ly, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Danger line subtle mossy strip at garden edge
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fillRect(GRID_OFFSET_X - 8, GRID_OFFSET_Y, 6, GRID_ROWS * CELL_HEIGHT);

  ctx.restore();
}

export function drawMossSweeper(ctx, sweeper, time) {
  if (!sweeper || sweeper.gone) return;
  ctx.save();
  ctx.translate(sweeper.x, sweeper.y);

  // Subtle bounce when triggered
  const spin = sweeper.triggered ? time * 18 : 0;
  const bob = sweeper.triggered ? Math.sin(time * 32) * 2.5 : Math.sin(time * 2 + sweeper.row) * 1.2;
  ctx.translate(0, bob);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 18, 24, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Handle
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(-28, -22);
  ctx.stroke();

  // Cart body (cute wooden & emerald garden sweeper)
  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = '#7f1d1d';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-20, -10, 40, 22, 9);
  ctx.fill();
  ctx.stroke();

  // Brass front bumper
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.roundRect(14, -6, 10, 16, 4);
  ctx.fill();
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Leaf crest badge on top
  ctx.fillStyle = '#4ade80';
  ctx.beginPath();
  ctx.ellipse(0, -11, 10, 6, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // Wheels
  [-11, 11].forEach((wx) => {
    ctx.save();
    ctx.translate(wx, 12);
    ctx.rotate(spin);
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(6, 0);
    ctx.stroke();
    ctx.restore();
  });

  // Glow trail while sweeping
  if (sweeper.triggered) {
    const g = ctx.createLinearGradient(-46, 0, -16, 0);
    g.addColorStop(0, 'rgba(255, 220, 100, 0)');
    g.addColorStop(1, 'rgba(255, 220, 100, 0.7)');
    ctx.fillStyle = g;
    ctx.fillRect(-46, -8, 30, 18);
  }

  ctx.restore();
}

export function drawObstacle(ctx, obs, time) {
  const x = GRID_OFFSET_X + obs.col * CELL_WIDTH + CELL_WIDTH / 2;
  const y = GRID_OFFSET_Y + obs.row * CELL_HEIGHT + CELL_HEIGHT / 2;
  ctx.save();
  ctx.translate(x, y);

  if (obs.type === 'puddle') {
    // Shimmering magical moon puddle
    const grad = ctx.createRadialGradient(-8, -6, 4, 0, 0, 44);
    grad.addColorStop(0, '#7dd3fc');
    grad.addColorStop(0.55, '#0ea5e9');
    grad.addColorStop(1, '#0369a1');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 4, 42, 30, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Ripple ring
    const rip = (time * 0.6 + obs.row * 0.4 + obs.col * 0.2) % 1;
    ctx.strokeStyle = `rgba(224, 242, 254, ${(1 - rip) * 0.7})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 4, 12 + rip * 26, 8 + rip * 18, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Cute lily pad on the puddle
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.moveTo(14, -4);
    ctx.arc(14, -4, 11, 0.3, Math.PI * 1.9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fbcfe8';
    ctx.beginPath();
    ctx.arc(16, -6, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Ancient mossy garden stone
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(2, 24, 36, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    const grad = ctx.createLinearGradient(-28, -28, 28, 24);
    grad.addColorStop(0, '#94a3b8');
    grad.addColorStop(0.55, '#64748b');
    grad.addColorStop(1, '#475569');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-30, 18);
    ctx.quadraticCurveTo(-34, -8, -12, -24);
    ctx.quadraticCurveTo(10, -32, 28, -12);
    ctx.quadraticCurveTo(36, 12, 24, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Moss cap
    ctx.fillStyle = '#4d7c0f';
    ctx.beginPath();
    ctx.ellipse(-6, -16, 16, 9, -0.25, 0, Math.PI * 2);
    ctx.ellipse(12, -12, 12, 7, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Glowing rune etch
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, -2);
    ctx.lineTo(0, 10);
    ctx.lineTo(6, -2);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawBackground(ctx, env = 'day', time = 0, obstacles = [], reducedMotion = false) {
  const pal = PALETTES[env] || PALETTES.day;
  const animT = reducedMotion ? 0 : time;

  // 1. Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, 190);
  sky.addColorStop(0, pal.skyTop);
  sky.addColorStop(0.6, pal.skyMid);
  sky.addColorStop(1, pal.skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, LOGICAL_WIDTH, 195);

  // 2. Celestial body (Sun, Sunset Orb, or Crescent Moon)
  if (env === 'day') {
    const sx = 1090;
    const sy = 56;
    const sunHalo = ctx.createRadialGradient(sx, sy, 14, sx, sy, 120);
    sunHalo.addColorStop(0, 'rgba(255, 248, 175, 0.9)');
    sunHalo.addColorStop(0.4, 'rgba(255, 224, 102, 0.35)');
    sunHalo.addColorStop(1, 'rgba(255, 224, 102, 0)');
    ctx.fillStyle = sunHalo;
    ctx.beginPath();
    ctx.arc(sx, sy, 120, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff59d';
    ctx.beginPath();
    ctx.arc(sx, sy, 28, 0, Math.PI * 2);
    ctx.fill();
  } else if (env === 'sunset') {
    const sx = 980;
    const sy = 112;
    const glow = ctx.createRadialGradient(sx, sy, 20, sx, sy, 150);
    glow.addColorStop(0, 'rgba(255, 210, 120, 0.9)');
    glow.addColorStop(0.5, 'rgba(255, 130, 100, 0.35)');
    glow.addColorStop(1, 'rgba(255, 100, 90, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sx, sy, 150, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffe082';
    ctx.beginPath();
    ctx.arc(sx, sy, 36, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Twinkling stars
    for (const s of STARS) {
      const tw = 0.45 + 0.55 * Math.sin(animT * 2.2 + s.phase);
      ctx.fillStyle = env === 'boss' ? `rgba(255, 200, 190, ${tw * 0.75})` : `rgba(255, 250, 220, ${tw})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Moon
    const mx = 1090;
    const my = 58;
    const moonGlow = ctx.createRadialGradient(mx, my, 10, mx, my, 90);
    moonGlow.addColorStop(0, env === 'boss' ? 'rgba(255, 110, 90, 0.65)' : 'rgba(215, 235, 255, 0.55)');
    moonGlow.addColorStop(1, 'rgba(200, 220, 255, 0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(mx, my, 90, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = env === 'boss' ? '#fca5a5' : '#f1f5f9';
    ctx.beginPath();
    ctx.arc(mx, my, 25, 0, Math.PI * 2);
    ctx.fill();
    if (env !== 'boss') {
      ctx.fillStyle = pal.skyTop;
      ctx.beginPath();
      ctx.arc(mx + 9, my - 6, 20, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 3. Animated drifting clouds
  for (const c of CLOUDS) {
    const cx = ((c.x + animT * c.speed) % (LOGICAL_WIDTH + 220)) - 110;
    drawCloud(ctx, cx, c.y, c.scale, pal.cloudColor);
  }

  // 4. Rolling distant hills
  ctx.fillStyle = pal.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 180);
  ctx.quadraticCurveTo(220, 105, 480, 148);
  ctx.quadraticCurveTo(780, 96, 1060, 142);
  ctx.quadraticCurveTo(1200, 120, LOGICAL_WIDTH, 146);
  ctx.lineTo(LOGICAL_WIDTH, 195);
  ctx.lineTo(0, 195);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = pal.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 185);
  ctx.quadraticCurveTo(180, 130, 390, 160);
  ctx.quadraticCurveTo(680, 126, 940, 158);
  ctx.quadraticCurveTo(1160, 130, LOGICAL_WIDTH, 165);
  ctx.lineTo(LOGICAL_WIDTH, 195);
  ctx.lineTo(0, 195);
  ctx.closePath();
  ctx.fill();

  // 5. Background trees swaying gently
  const treeSpots = [
    { x: 64, y: 146, s: 0.92 },
    { x: 242, y: 148, s: 0.78 },
    { x: 430, y: 142, s: 0.88 },
    { x: 690, y: 146, s: 0.8 },
    { x: 890, y: 144, s: 0.9 },
    { x: 1188, y: 148, s: 1.0 },
  ];
  treeSpots.forEach((tr, i) => {
    drawTree(ctx, tr.x, tr.y, tr.s, Math.sin(animT * 1.4 + i * 1.2), pal);
  });

  // 6. Lower garden lawn base
  ctx.fillStyle = pal.grassEdge;
  ctx.fillRect(0, 160, LOGICAL_WIDTH, LOGICAL_HEIGHT - 160);

  // Decorative top & bottom leafy hedge border
  const hedgeGrad = ctx.createLinearGradient(0, 154, 0, 182);
  hedgeGrad.addColorStop(0, pal.hedgeTop);
  hedgeGrad.addColorStop(1, pal.hedgeBot);
  ctx.fillStyle = hedgeGrad;
  ctx.fillRect(0, 156, LOGICAL_WIDTH, 24);
  ctx.fillRect(0, GRID_OFFSET_Y + GRID_ROWS * CELL_HEIGHT, LOGICAL_WIDTH, 70);

  // Bumpy bush silhouettes along top hedge
  ctx.fillStyle = pal.hedgeTop;
  for (let bx = 18; bx < LOGICAL_WIDTH; bx += 54) {
    ctx.beginPath();
    ctx.arc(bx, 164, 18 + (bx % 7), Math.PI, 0);
    ctx.fill();
  }

  // Right-side enemy spawn woodland edge
  const rightX = GRID_OFFSET_X + GRID_COLS * CELL_WIDTH;
  const edgeGrad = ctx.createLinearGradient(rightX, 0, LOGICAL_WIDTH, 0);
  edgeGrad.addColorStop(0, pal.grassB);
  edgeGrad.addColorStop(1, env === 'night' || env === 'boss' ? '#111827' : '#265c29');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(rightX, GRID_OFFSET_Y, LOGICAL_WIDTH - rightX, GRID_ROWS * CELL_HEIGHT);

  // 7. 5x9 Garden Grid checkerboard grass
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const gx = GRID_OFFSET_X + c * CELL_WIDTH;
      const gy = GRID_OFFSET_Y + r * CELL_HEIGHT;
      const isAlt = (r + c) % 2 === 0;
      ctx.fillStyle = isAlt ? pal.grassA : pal.grassB;
      ctx.fillRect(gx, gy, CELL_WIDTH, CELL_HEIGHT);

      // Subtle rounded inner highlight for lush casual-game look
      ctx.fillStyle = isAlt ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
      ctx.fillRect(gx + 3, gy + 3, CELL_WIDTH - 6, CELL_HEIGHT - 6);

      // Tiny grass tufts
      ctx.strokeStyle = isAlt ? 'rgba(255,255,255,0.12)' : 'rgba(20,60,20,0.18)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      const tx = gx + 18 + ((r * 29 + c * 17) % 62);
      const ty = gy + 24 + ((r * 13 + c * 41) % 58);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx - 3, ty - 7);
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx + 4, ty - 6);
      ctx.stroke();
    }
    // Row separator subtle line
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(GRID_OFFSET_X, GRID_OFFSET_Y + r * CELL_HEIGHT, GRID_COLS * CELL_WIDTH, 2);
  }

  // Outer garden bed frame
  ctx.strokeStyle = pal.hedgeBot;
  ctx.lineWidth = 4;
  ctx.strokeRect(
    GRID_OFFSET_X,
    GRID_OFFSET_Y,
    GRID_COLS * CELL_WIDTH,
    GRID_ROWS * CELL_HEIGHT
  );

  // 8. Garden gate/porch on left
  drawGardenGate(ctx, env, animT);

  // 9. Obstacles (Moon Puddles, Ancient Stones)
  if (obstacles && obstacles.length > 0) {
    for (const obs of obstacles) {
      drawObstacle(ctx, obs, animT);
    }
  }

  // 10. Decorative border flowers
  for (const f of FLOWERS) {
    drawTinyFlower(ctx, f.x, f.y, f.c, animT);
  }

  // 11. Atmospheric sunlight beams / fireflies / mist drifts
  if (!reducedMotion) {
    if (env === 'day' || env === 'sunset') {
      ctx.save();
      const beamShift = Math.sin(animT * 0.35) * 45;
      ctx.fillStyle = pal.ambientGlow;
      for (let i = 0; i < 3; i++) {
        const bx = 260 + i * 330 + beamShift;
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx + 90, 0);
        ctx.lineTo(bx - 60, LOGICAL_HEIGHT);
        ctx.lineTo(bx - 165, LOGICAL_HEIGHT);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else if (env === 'night' || env === 'mist') {
      // Drifting glowing fireflies
      for (let i = 0; i < 16; i++) {
        const fx = ((i * 151 + animT * (14 + (i % 4) * 6)) % LOGICAL_WIDTH);
        const fy = 195 + ((i * 97 + Math.sin(animT * 1.4 + i) * 32) % 490);
        const pulse = 0.3 + 0.7 * Math.abs(Math.sin(animT * 2.5 + i * 1.7));
        const g = ctx.createRadialGradient(fx, fy, 1, fx, fy, 10);
        g.addColorStop(0, `rgba(250, 240, 130, ${pulse * 0.85})`);
        g.addColorStop(1, 'rgba(250, 240, 130, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(fx, fy, 10, 0, Math.PI * 2);
        ctx.fill();
      }
      if (env === 'mist') {
        for (let m = 0; m < 3; m++) {
          const mx = ((animT * (18 + m * 6) + m * 460) % (LOGICAL_WIDTH + 400)) - 200;
          const my = 260 + m * 170;
          ctx.fillStyle = 'rgba(205, 232, 230, 0.08)';
          ctx.beginPath();
          ctx.ellipse(mx, my, 240, 52, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (env === 'boss') {
      // Rising glowing embers in Boss Keep
      for (let i = 0; i < 18; i++) {
        const ex = (i * 139 + Math.sin(animT + i) * 28) % LOGICAL_WIDTH;
        const ey = LOGICAL_HEIGHT - ((animT * (30 + (i % 5) * 10) + i * 70) % LOGICAL_HEIGHT);
        ctx.fillStyle = `rgba(255, ${120 + (i % 3) * 40}, 60, 0.55)`;
        ctx.beginPath();
        ctx.arc(ex, ey, 2.2 + (i % 2), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}
