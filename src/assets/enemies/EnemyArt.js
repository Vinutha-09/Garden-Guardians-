// Hand-crafted cartoon Canvas renderers for all 6 Garden Guardians enemies
// Expressive animations, status tints (frost/burn), armor states, shield & HP bars

function drawEnemyShadow(ctx, rx, ry, y = 27) {
  ctx.fillStyle = 'rgba(0, 20, 8, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawGoblin(ctx, e) {
  const step = Math.sin(e.animPhase);
  const hop = Math.abs(step) * 4;
  const chomp = e.attacking ? Math.sin(e.age * 16) * 0.22 : 0;

  drawEnemyShadow(ctx, 20, 7, 28);
  ctx.save();
  ctx.translate(0, -hop);

  // Feet
  ctx.fillStyle = '#3f6212';
  ctx.beginPath();
  ctx.ellipse(-8 + step * 6, 22, 7, 4.5, 0, 0, Math.PI * 2);
  ctx.ellipse(8 - step * 6, 22, 7, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sack tunic body
  ctx.fillStyle = '#a16207';
  ctx.strokeStyle = '#422006';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-15, -4, 30, 26, 9);
  ctx.fill();
  ctx.stroke();

  // Rope belt
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(-15, 11, 30, 4);

  // Club arm (swinging when biting)
  ctx.save();
  ctx.translate(-14, 4);
  ctx.rotate(-0.4 + step * 0.25 + chomp * 2.2);
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.roundRect(-6, -24, 9, 26, 4);
  ctx.fill();
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();

  // Goblin head
  ctx.save();
  ctx.translate(0, -14);
  ctx.rotate(chomp * 0.4);

  // Pointy ears
  ctx.fillStyle = '#65a30d';
  ctx.strokeStyle = '#365314';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, -4);
  ctx.lineTo(-27, -10);
  ctx.lineTo(-14, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, -4);
  ctx.lineTo(27, -10);
  ctx.lineTo(14, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Face bulb
  const skin = ctx.createRadialGradient(-4, -5, 2, 0, 0, 18);
  skin.addColorStop(0, '#a3e635');
  skin.addColorStop(1, '#4d7c0f');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Yellow eyes facing left
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(-7, -2, 4.2, 0, Math.PI * 2);
  ctx.arc(3, -2, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(-8.5, -2, 2.1, 0, Math.PI * 2);
  ctx.arc(1.5, -2, 2.1, 0, Math.PI * 2);
  ctx.fill();

  // Brows & toothy grin
  ctx.strokeStyle = '#365314';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-12, -8);
  ctx.lineTo(-3, -5);
  ctx.moveTo(8, -8);
  ctx.lineTo(0, -5);
  ctx.stroke();

  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.arc(-2, 6, 5.5, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-5, 6, 3, 3);
  ctx.fillRect(0, 6, 3, 3);

  ctx.restore();
  ctx.restore();
}

function drawRunner(ctx, e) {
  const step = Math.sin(e.animPhase);
  const hop = Math.abs(step) * 7;

  drawEnemyShadow(ctx, 18, 6, 28);
  ctx.save();
  ctx.translate(0, -hop);
  ctx.rotate(-0.18); // Leaning forward sprinting!

  // Trailing crimson scarf
  const wave = Math.sin(e.age * 14) * 5;
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(6, -6);
  ctx.quadraticCurveTo(24, -10 + wave, 36, -4 + wave);
  ctx.quadraticCurveTo(26, 2 + wave, 6, 2);
  ctx.closePath();
  ctx.fill();

  // Fast kicking legs
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, 14);
  ctx.lineTo(-10 + step * 11, 26);
  ctx.moveTo(5, 14);
  ctx.lineTo(10 - step * 11, 26);
  ctx.stroke();

  // Slim crimson body
  ctx.fillStyle = '#dc2626';
  ctx.strokeStyle = '#450a0a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 4, 13, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head + pointy imp hood
  ctx.fillStyle = '#f87171';
  ctx.beginPath();
  ctx.arc(-2, -13, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#b91c1c';
  ctx.beginPath();
  ctx.moveTo(-14, -16);
  ctx.quadraticCurveTo(0, -34, 22, -26);
  ctx.quadraticCurveTo(10, -14, 10, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bright fierce eyes
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.ellipse(-8, -13, 4.2, 3.2, -0.2, 0, Math.PI * 2);
  ctx.ellipse(1, -13, 4, 3, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-9, -13, 1.8, 0, Math.PI * 2);
  ctx.arc(0, -13, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawTroll(ctx, e) {
  const step = Math.sin(e.animPhase);
  const bob = Math.abs(step) * 3;
  const slam = e.attacking ? Math.sin(e.age * 10) * 0.3 : 0;

  drawEnemyShadow(ctx, 29, 10, 30);
  ctx.save();
  ctx.translate(0, -bob);

  // Heavy stomp legs
  ctx.fillStyle = '#475569';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-18 + step * 4, 14, 14, 16, 5);
  ctx.roundRect(4 - step * 4, 14, 14, 16, 5);
  ctx.fill();
  ctx.stroke();

  // Hulking stone-moss torso
  const torso = ctx.createLinearGradient(-24, -18, 24, 18);
  torso.addColorStop(0, '#94a3b8');
  torso.addColorStop(1, '#475569');
  ctx.fillStyle = torso;
  ctx.beginPath();
  ctx.roundRect(-24, -14, 48, 34, 14);
  ctx.fill();
  ctx.stroke();

  // Wooden shoulder pauldrons
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.ellipse(-22, -6, 10, 12, -0.25, 0, Math.PI * 2);
  ctx.ellipse(22, -6, 10, 12, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Heavy fist arm
  ctx.save();
  ctx.translate(-22, -2);
  ctx.rotate(slam);
  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.roundRect(-10, -4, 14, 24, 7);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Troll head
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.arc(0, -22, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Iron pot helmet (pops off when HP < 50%!)
  if (!e.helmetBroken) {
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(0, -27, 19, Math.PI, 0);
    ctx.lineTo(22, -25);
    ctx.lineTo(-22, -25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-12, -39, 8, 5);
  } else {
    // Moss tuft exposed
    ctx.fillStyle = '#4d7c0f';
    ctx.beginPath();
    ctx.ellipse(0, -37, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Angry glowing eyes & tusks
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(-7, -20, 3.6, 0, Math.PI * 2);
  ctx.arc(5, -20, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(-10, -10);
  ctx.lineTo(-6, -15);
  ctx.lineTo(-3, -10);
  ctx.moveTo(2, -10);
  ctx.lineTo(6, -15);
  ctx.lineTo(9, -10);
  ctx.fill();

  ctx.restore();
}

function drawShieldCarrier(ctx, e) {
  // Base goblin knight body
  drawGoblin(ctx, e);

  // Acorn-wood painted tower shield held in front (left side) if shieldHp > 0
  if (e.shieldHp > 0) {
    const ratio = e.maxShieldHp > 0 ? e.shieldHp / e.maxShieldHp : 1;
    const bob = Math.abs(Math.sin(e.animPhase)) * 3;
    ctx.save();
    ctx.translate(-22, -bob + 2);

    const shGrad = ctx.createLinearGradient(-10, -24, 12, 24);
    shGrad.addColorStop(0, '#3b82f6');
    shGrad.addColorStop(0.55, '#1d4ed8');
    shGrad.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = shGrad;
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-10, -24);
    ctx.lineTo(10, -24);
    ctx.lineTo(10, 8);
    ctx.quadraticCurveTo(0, 28, -10, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold emblem
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(0, -6, 6, 0, Math.PI * 2);
    ctx.fill();

    // Cracks when shield damaged
    if (ratio < 0.65) {
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, -16);
      ctx.lineTo(2, -4);
      ctx.lineTo(-4, 10);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawBat(ctx, e) {
  const flap = Math.sin(e.animPhase * 1.15);
  const floatY = -28 + Math.sin(e.age * 5.2 + e.animPhase) * 6;

  // Ground shadow far below the flying bat!
  drawEnemyShadow(ctx, 18, 5, 29);

  ctx.save();
  ctx.translate(0, floatY);

  // Left & right leathery wings
  [-1, 1].forEach((dir) => {
    ctx.save();
    ctx.scale(dir, 1);
    ctx.rotate(flap * 0.55);
    ctx.fillStyle = '#6b21a8';
    ctx.strokeStyle = '#3b0764';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(6, -2);
    ctx.quadraticCurveTo(22, -22, 34, -8);
    ctx.quadraticCurveTo(26, 4, 22, 10);
    ctx.quadraticCurveTo(15, 2, 10, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // Fuzzy plum body
  const body = ctx.createRadialGradient(-4, -5, 2, 0, 0, 16);
  body.addColorStop(0, '#c084fc');
  body.addColorStop(1, '#581c87');
  ctx.fillStyle = body;
  ctx.strokeStyle = '#3b0764';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tall bat ears
  ctx.fillStyle = '#7e22ce';
  ctx.beginPath();
  ctx.moveTo(-10, -10);
  ctx.lineTo(-14, -26);
  ctx.lineTo(-3, -15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(10, -10);
  ctx.lineTo(14, -26);
  ctx.lineTo(3, -15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing yellow eyes & cute fangs
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(-6, -4, 3.6, 0, Math.PI * 2);
  ctx.arc(3, -4, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-7, -4, 1.5, 0, Math.PI * 2);
  ctx.arc(2, -4, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-5, 5);
  ctx.lineTo(-3, 9);
  ctx.lineTo(-1, 5);
  ctx.moveTo(1, 5);
  ctx.lineTo(3, 9);
  ctx.lineTo(5, 5);
  ctx.fill();

  ctx.restore();
}

function drawBoss(ctx, e) {
  const step = Math.sin(e.animPhase);
  const scale = e.isMiniBoss ? 0.84 : 1.02;
  const actionLift = e.bossAction === 'slam' ? -12 * Math.sin(e.bossActionTimer * Math.PI) : 0;

  drawEnemyShadow(ctx, 48 * scale, 14 * scale, 34);
  ctx.save();
  ctx.scale(scale, scale);
  ctx.translate(0, -Math.abs(step) * 4 + actionLift);

  // Boss glowing aura when performing special ability
  if (e.bossAction) {
    const auraColor =
      e.bossAction === 'summon'
        ? 'rgba(192, 132, 252, 0.45)'
        : e.bossAction === 'roar'
        ? 'rgba(56, 189, 248, 0.45)'
        : 'rgba(251, 146, 60, 0.45)';
    const g = ctx.createRadialGradient(0, -24, 15, 0, -24, 86);
    g.addColorStop(0, auraColor);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -24, 86, 0, Math.PI * 2);
    ctx.fill();
  }

  // Massive bark legs
  ctx.fillStyle = '#451a03';
  ctx.strokeStyle = '#1c0a00';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-28 + step * 5, 10, 22, 26, 8);
  ctx.roundRect(6 - step * 5, 10, 22, 26, 8);
  ctx.fill();
  ctx.stroke();

  // Giant ancient treant torso
  const bark = ctx.createLinearGradient(-42, -46, 42, 18);
  bark.addColorStop(0, '#78350f');
  bark.addColorStop(0.5, '#5c2b0e');
  bark.addColorStop(1, '#3b1806');
  ctx.fillStyle = bark;
  ctx.beginPath();
  ctx.roundRect(-42, -42, 84, 62, 20);
  ctx.fill();
  ctx.stroke();

  // Glowing crystal core embedded in chest
  ctx.fillStyle = e.isMiniBoss ? '#38bdf8' : '#e879f9';
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(14, -8);
  ctx.lineTo(0, 10);
  ctx.lineTo(-14, -8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Giant vine arms
  ctx.fillStyle = '#451a03';
  ctx.strokeStyle = '#1c0a00';
  ctx.lineWidth = 3;
  ctx.save();
  ctx.translate(-42, -26);
  ctx.rotate(e.bossAction === 'slam' ? -0.9 : Math.sin(e.animPhase) * 0.2);
  ctx.beginPath();
  ctx.roundRect(-14, -6, 22, 46, 10);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(42, -26);
  ctx.rotate(e.bossAction === 'slam' ? 0.9 : -Math.sin(e.animPhase) * 0.2);
  ctx.beginPath();
  ctx.roundRect(-8, -6, 22, 46, 10);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Antlered crown & head
  ctx.fillStyle = '#5c2b0e';
  ctx.beginPath();
  ctx.arc(0, -56, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bramble horns / royal crown
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -74);
  ctx.lineTo(-34, -96);
  ctx.moveTo(-26, -86);
  ctx.lineTo(-18, -96);
  ctx.moveTo(16, -74);
  ctx.lineTo(34, -96);
  ctx.moveTo(26, -86);
  ctx.lineTo(18, -96);
  ctx.stroke();

  // Golden thorn crown
  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-18, -74);
  ctx.lineTo(-14, -88);
  ctx.lineTo(-6, -78);
  ctx.lineTo(0, -92);
  ctx.lineTo(6, -78);
  ctx.lineTo(14, -88);
  ctx.lineTo(18, -74);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing menacing eyes
  ctx.fillStyle = e.isMiniBoss ? '#7dd3fc' : '#ff4d6d';
  ctx.beginPath();
  ctx.ellipse(-9, -58, 6.5, 4.5, 0.25, 0, Math.PI * 2);
  ctx.ellipse(9, -58, 6.5, 4.5, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-10, -58, 2.2, 0, Math.PI * 2);
  ctx.arc(8, -58, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Bark roar mouth
  ctx.fillStyle = '#1c0a00';
  ctx.beginPath();
  ctx.roundRect(-14, -46, 28, e.bossAction ? 12 : 7, 4);
  ctx.fill();

  // Floating shield barrier shimmer when boss has shieldHp
  if (e.shieldHp > 0) {
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -26, 62, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawEnemyHealthBars(ctx, e) {
  if (e.dead) return;
  const w = e.isBoss ? 92 : 48;
  const h = e.isBoss ? 9 : 6;
  const y = e.isBoss ? -104 : e.flying ? -66 : e.type === 'troll' ? -52 : -44;

  ctx.save();
  ctx.translate(0, y);

  // Shield bar above HP bar if enemy has or had shield
  if (e.shieldHp > 0 && e.maxShieldHp > 0) {
    const sr = Math.max(0, e.shieldHp / e.maxShieldHp);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.beginPath();
    ctx.roundRect(-w / 2 - 1, -h - 4, w + 2, 5, 3);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h - 3, w * sr, 3, 2);
    ctx.fill();
  }

  const ratio = Math.max(0, e.hp / e.maxHp);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
  ctx.beginPath();
  ctx.roundRect(-w / 2 - 1, -1, w + 2, h + 2, 4);
  ctx.fill();
  ctx.fillStyle = e.isBoss
    ? '#f43f5e'
    : ratio > 0.55
    ? '#4ade80'
    : ratio > 0.25
    ? '#facc15'
    : '#ef4444';
  ctx.beginPath();
  ctx.roundRect(-w / 2, 0, w * ratio, h, 3);
  ctx.fill();

  // Boss name label
  if (e.isBoss) {
    ctx.font = '800 12px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    ctx.lineWidth = 3;
    ctx.strokeText(e.name.toUpperCase(), 0, -14);
    ctx.fillText(e.name.toUpperCase(), 0, -14);
  }

  ctx.restore();
}

export function drawEnemy(ctx, e) {
  ctx.save();
  ctx.translate(e.x, e.y);

  // Death poof fade-out
  if (e.dead) {
    ctx.globalAlpha = Math.max(0, e.deathAnim);
    const s = 1 + (1 - e.deathAnim) * 0.45;
    ctx.scale(s, s);
  }

  // Status aura tints (frost blue / burning orange)
  if (e.slowTimer > 0 && !e.dead) {
    ctx.fillStyle = 'rgba(125, 211, 252, 0.28)';
    ctx.beginPath();
    ctx.arc(0, e.flying ? -24 : 0, e.isBoss ? 56 : 28, 0, Math.PI * 2);
    ctx.fill();
  }
  if (e.burnTimer > 0 && !e.dead) {
    ctx.fillStyle = 'rgba(251, 146, 60, 0.26)';
    ctx.beginPath();
    ctx.arc(0, e.flying ? -24 : 0, e.isBoss ? 56 : 28, 0, Math.PI * 2);
    ctx.fill();
  }

  if (e.type === 'goblin') drawGoblin(ctx, e);
  else if (e.type === 'runner') drawRunner(ctx, e);
  else if (e.type === 'troll') drawTroll(ctx, e);
  else if (e.type === 'shield') drawShieldCarrier(ctx, e);
  else if (e.type === 'bat') drawBat(ctx, e);
  else if (e.type === 'boss') drawBoss(ctx, e);

  // White impact hit flash
  if (e.hitFlash > 0.08 && !e.dead) {
    ctx.fillStyle = `rgba(255, 255, 255, ${e.hitFlash * 0.42})`;
    ctx.beginPath();
    ctx.arc(0, e.flying ? -26 : -6, e.isBoss ? 50 : 25, 0, Math.PI * 2);
    ctx.fill();
  }

  // Frost crystals / flame badges
  if (!e.dead && (e.slowTimer > 0 || e.burnTimer > 0)) {
    const by = e.isBoss ? -88 : e.flying ? -54 : -34;
    if (e.slowTimer > 0) {
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.arc(e.burnTimer > 0 ? -12 : 0, by, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (e.burnTimer > 0) {
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(e.slowTimer > 0 ? 12 : 0, by, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawEnemyHealthBars(ctx, e);
  ctx.restore();
}
