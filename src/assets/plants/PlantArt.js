// Hand-crafted cartoon Canvas renderers for all 6 Garden Guardian plants
// Rich shading, layered foliage, expressive faces, squash-and-stretch attack animations

function drawGroundShadow(ctx, rx = 28, ry = 10, y = 26) {
  ctx.fillStyle = 'rgba(0, 28, 8, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBaseLeaves(ctx, colorDark = '#1b5e20', colorLight = '#4caf50', sway = 0) {
  ctx.save();
  ctx.translate(0, 22);
  // Left leaf
  ctx.save();
  ctx.rotate(-0.45 + sway * 0.06);
  ctx.fillStyle = colorDark;
  ctx.beginPath();
  ctx.ellipse(-18, 0, 20, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = colorLight;
  ctx.beginPath();
  ctx.ellipse(-18, -2, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Right leaf
  ctx.save();
  ctx.rotate(0.45 - sway * 0.06);
  ctx.fillStyle = colorDark;
  ctx.beginPath();
  ctx.ellipse(18, 0, 20, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = colorLight;
  ctx.beginPath();
  ctx.ellipse(18, -2, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawCuteEyes(ctx, x1, x2, y, r = 4.2, lookRight = false) {
  const ox = lookRight ? 1.5 : 0;
  [x1, x2].forEach((x) => {
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + ox - 1.2, y - 1.5, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + ox + 1.4, y + 1.3, r * 0.18, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawPlantHpBar(ctx, p) {
  if (p.hp >= p.maxHp) return;
  const w = 58;
  const h = 7;
  const ratio = Math.max(0, p.hp / p.maxHp);
  ctx.save();
  ctx.translate(0, 38);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.beginPath();
  ctx.roundRect(-w / 2 - 1, -1, w + 2, h + 2, 4);
  ctx.fill();
  ctx.fillStyle = ratio > 0.5 ? '#4ade80' : ratio > 0.25 ? '#facc15' : '#f87171';
  ctx.beginPath();
  ctx.roundRect(-w / 2, 0, w * ratio, h, 3);
  ctx.fill();
  ctx.restore();
}

function drawSunflower(ctx, t, attackAnim, glow) {
  const sway = Math.sin(t * 2.8) * 0.08;
  const pop = 1 + attackAnim * 0.16;

  drawGroundShadow(ctx, 26, 9, 26);
  drawBaseLeaves(ctx, '#1b6b28', '#4ec955', sway);

  // Stem
  ctx.strokeStyle = '#2d8a3e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 22);
  ctx.quadraticCurveTo(Math.sin(t * 2.8) * 5, 4, 0, -12);
  ctx.stroke();

  ctx.save();
  ctx.translate(0, -14);
  ctx.rotate(sway);
  ctx.scale(pop, pop);

  // Radiant halo when charging Sun Orb
  if (glow > 0.05) {
    const r = 40 + glow * 16;
    const h = ctx.createRadialGradient(0, 0, 12, 0, 0, r);
    h.addColorStop(0, `rgba(255, 240, 120, ${glow * 0.75})`);
    h.addColorStop(1, 'rgba(255, 215, 0, 0)');
    ctx.fillStyle = h;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Outer petal ring
  ctx.save();
  ctx.rotate(t * 0.22);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = i % 2 === 0 ? '#ffb703' : '#ffd166';
    ctx.strokeStyle = '#c27100';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, -24, 8, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Warm chocolate seed face
  const faceGrad = ctx.createRadialGradient(-5, -6, 3, 0, 0, 21);
  faceGrad.addColorStop(0, '#9c6644');
  faceGrad.addColorStop(1, '#5c3a21');
  ctx.fillStyle = faceGrad;
  ctx.strokeStyle = '#3d2514';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 19.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(255, 135, 155, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-10, 4, 4.2, 2.5, 0, 0, Math.PI * 2);
  ctx.ellipse(10, 4, 4.2, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  drawCuteEyes(ctx, -7, 7, -2, 3.8);

  // Joyful smile
  ctx.strokeStyle = '#ffe8a3';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 3, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  ctx.restore();
}

function drawPeashooter(ctx, t, attackAnim) {
  const sway = Math.sin(t * 3.1) * 0.06;
  const recoil = attackAnim * 7;
  const stretchX = 1 + attackAnim * 0.14;
  const stretchY = 1 - attackAnim * 0.09;

  drawGroundShadow(ctx, 26, 9, 26);
  drawBaseLeaves(ctx, '#166534', '#4ade80', sway);

  // Stem
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-2, 22);
  ctx.quadraticCurveTo(-8 - recoil * 0.3, 4, -2 - recoil * 0.5, -12);
  ctx.stroke();

  // Leaf hood behind head
  ctx.save();
  ctx.translate(-recoil * 0.7, -14);
  ctx.rotate(sway);
  ctx.scale(stretchX, stretchY);

  ctx.fillStyle = '#16a34a';
  ctx.strokeStyle = '#14532d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, -4);
  ctx.quadraticCurveTo(-36, -16, -28, 2);
  ctx.quadraticCurveTo(-22, 10, -10, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Barrel snout (right-facing)
  const snoutGrad = ctx.createLinearGradient(8, -14, 8, 12);
  snoutGrad.addColorStop(0, '#86efac');
  snoutGrad.addColorStop(1, '#16a34a');
  ctx.fillStyle = snoutGrad;
  ctx.strokeStyle = '#14532d';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(10, -10, 26, 18, 6);
  ctx.fill();
  ctx.stroke();

  // Trumpet lip
  ctx.fillStyle = '#4ade80';
  ctx.beginPath();
  ctx.ellipse(34, -1, 7, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#052e16';
  ctx.beginPath();
  ctx.ellipse(35, -1, 4, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head bulb
  const headGrad = ctx.createRadialGradient(-6, -10, 4, 0, 0, 23);
  headGrad.addColorStop(0, '#bbf7d0');
  headGrad.addColorStop(0.5, '#4ade80');
  headGrad.addColorStop(1, '#15803d');
  ctx.fillStyle = headGrad;
  ctx.strokeStyle = '#14532d';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, -1, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Leaf sprout tuft on top
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.ellipse(-6, -24, 11, 5.5, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Determined cute eye
  drawCuteEyes(ctx, 5, 14, -5, 4.0, true);
  // Subtle confident brow
  ctx.strokeStyle = '#14532d';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(1, -12);
  ctx.lineTo(17, -10);
  ctx.stroke();

  ctx.restore();
}

function drawIceFlower(ctx, t, attackAnim) {
  const sway = Math.sin(t * 2.5) * 0.06;
  const pop = 1 + attackAnim * 0.14;

  drawGroundShadow(ctx, 27, 9, 26);
  drawBaseLeaves(ctx, '#0369a1', '#38bdf8', sway);

  // Frosty aura
  const aura = ctx.createRadialGradient(0, -12, 8, 0, -12, 42);
  aura.addColorStop(0, 'rgba(186, 230, 253, 0.35)');
  aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -12, 42, 0, Math.PI * 2);
  ctx.fill();

  // Stem
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 8.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 22);
  ctx.quadraticCurveTo(Math.sin(t * 2.5) * 4, 2, 0, -12);
  ctx.stroke();

  ctx.save();
  ctx.translate(0, -14);
  ctx.rotate(sway);
  ctx.scale(pop, pop);

  // Crystalline lotus petals (spinning softly)
  ctx.save();
  ctx.rotate(Math.sin(t * 1.4) * 0.12);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = i % 2 === 0 ? '#bae6fd' : '#7dd3fc';
    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(-9, -24);
    ctx.lineTo(0, -34);
    ctx.lineTo(9, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Frosted face orb
  const face = ctx.createRadialGradient(-5, -6, 2, 0, 0, 19);
  face.addColorStop(0, '#f0f9ff');
  face.addColorStop(0.55, '#7dd3fc');
  face.addColorStop(1, '#0284c7');
  ctx.fillStyle = face;
  ctx.strokeStyle = '#075985';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 18.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute frosty eyes + calm smile
  drawCuteEyes(ctx, -6, 7, -2, 3.8, true);
  ctx.strokeStyle = '#0c4a6e';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(1, 3, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Orbiting mini snowflake gem
  const oa = t * 2.2;
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.arc(Math.cos(oa) * 30, Math.sin(oa) * 14 - 4, 3.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawThornWall(ctx, t, hpRatio) {
  const breathe = 1 + Math.sin(t * 1.9) * 0.025;
  drawGroundShadow(ctx, 32, 11, 28);

  ctx.save();
  ctx.scale(breathe, 1 / breathe);

  // Outer thorny vines silhouette
  ctx.fillStyle = '#365314';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.save();
    ctx.translate(0, 0);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(-6, -26);
    ctx.lineTo(0, -37);
    ctx.lineTo(6, -26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Sturdy bark shield body
  const bark = ctx.createLinearGradient(-28, -28, 28, 28);
  bark.addColorStop(0, '#9c7a54');
  bark.addColorStop(0.55, '#785432');
  bark.addColorStop(1, '#4a321d');
  ctx.fillStyle = bark;
  ctx.strokeStyle = '#2d1c0e';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(-27, -28, 54, 56, 20);
  ctx.fill();
  ctx.stroke();

  // Mossy leafy armor cap
  ctx.fillStyle = '#65a30d';
  ctx.strokeStyle = '#365314';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, -23, 25, 11, 0, Math.PI, Math.PI * 2);
  ctx.quadraticCurveTo(15, -14, 0, -18);
  ctx.quadraticCurveTo(-15, -14, -25, -23);
  ctx.fill();
  ctx.stroke();

  // Briar thorns across cheeks
  ctx.fillStyle = '#4d7c0f';
  [[-26, -2], [-27, 10], [26, -4], [27, 10]].forEach(([tx, ty]) => {
    const dir = tx < 0 ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(tx, ty - 5);
    ctx.lineTo(tx + dir * 9, ty);
    ctx.lineTo(tx, ty + 5);
    ctx.closePath();
    ctx.fill();
  });

  // Damage cracks as HP drops
  if (hpRatio < 0.72) {
    ctx.strokeStyle = '#2a180c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-14, -12);
    ctx.lineTo(-6, -1);
    ctx.lineTo(-10, 10);
    ctx.stroke();
  }
  if (hpRatio < 0.4) {
    ctx.beginPath();
    ctx.moveTo(12, -14);
    ctx.lineTo(4, -2);
    ctx.lineTo(13, 12);
    ctx.moveTo(-6, -1);
    ctx.lineTo(4, -2);
    ctx.stroke();
  }

  // Eyes (brave -> strained -> worried)
  drawCuteEyes(ctx, -9, 9, -4, 4.5);
  ctx.strokeStyle = '#291a0d';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  if (hpRatio > 0.5) {
    // Confident grin
    ctx.beginPath();
    ctx.moveTo(-8, 10);
    ctx.quadraticCurveTo(0, 15, 8, 10);
    ctx.stroke();
  } else if (hpRatio > 0.25) {
    // Gritty straight mouth
    ctx.beginPath();
    ctx.moveTo(-7, 12);
    ctx.lineTo(7, 12);
    ctx.stroke();
  } else {
    // Worried expression
    ctx.beginPath();
    ctx.arc(0, 16, 6, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }

  ctx.restore();
}

function drawBombBerry(ctx, t, glow = 0) {
  const pulseSpeed = 8 + glow * 26;
  const swell = 1 + glow * 0.32 + Math.sin(t * pulseSpeed) * (0.04 + glow * 0.08);
  const flash = glow > 0.35 && Math.sin(t * 28) > 0.35;

  drawGroundShadow(ctx, 28 * swell, 10, 26);

  ctx.save();
  ctx.translate(0, 2);
  ctx.scale(swell, swell);

  // Expanding blast danger ring preview while fusing
  if (glow > 0.05) {
    ctx.strokeStyle = `rgba(255, 80, 90, ${0.25 + glow * 0.5})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 28 + glow * 75, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Stem & leaf collar
  ctx.fillStyle = '#15803d';
  ctx.strokeStyle = '#052e16';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(-10, -22, 12, 6, -0.5, 0, Math.PI * 2);
  ctx.ellipse(10, -22, 12, 6, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sparkling fuse
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.quadraticCurveTo(6, -34, 14, -36);
  ctx.stroke();

  // Spark star on fuse tip
  const sr = 6 + Math.sin(t * 36) * 3;
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(14, -36, sr, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(14, -36, sr * 0.45, 0, Math.PI * 2);
  ctx.fill();

  // Plump berry body
  const berry = ctx.createRadialGradient(-8, -8, 4, 0, 0, 26);
  if (flash) {
    berry.addColorStop(0, '#fff5f5');
    berry.addColorStop(0.5, '#ff4d6d');
    berry.addColorStop(1, '#c9184a');
  } else {
    berry.addColorStop(0, '#ff758f');
    berry.addColorStop(0.55, '#e11d48');
    berry.addColorStop(1, '#881337');
  }
  ctx.fillStyle = berry;
  ctx.strokeStyle = '#4c0519';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glossy berry highlight
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.ellipse(-9, -9, 6, 3.5, -0.6, 0, Math.PI * 2);
  ctx.fill();

  // Fierce cheeky eyebrows & grin
  ctx.strokeStyle = '#2b020d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-13, -7);
  ctx.lineTo(-4, -3);
  ctx.moveTo(13, -7);
  ctx.lineTo(4, -3);
  ctx.stroke();
  drawCuteEyes(ctx, -8, 8, 2, 3.6);
  ctx.strokeStyle = '#ffe4e6';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 9, 8, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();

  ctx.restore();
}

function drawFireFlower(ctx, t, attackAnim) {
  const sway = Math.sin(t * 3.6) * 0.06;
  const pop = 1 + attackAnim * 0.18;

  drawGroundShadow(ctx, 27, 9, 26);
  drawBaseLeaves(ctx, '#7c2d12', '#f97316', sway);

  // Warm ember glow
  const glow = ctx.createRadialGradient(0, -14, 10, 0, -14, 44);
  glow.addColorStop(0, 'rgba(255, 160, 40, 0.42)');
  glow.addColorStop(1, 'rgba(255, 80, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -14, 44, 0, Math.PI * 2);
  ctx.fill();

  // Stem
  ctx.strokeStyle = '#9a3412';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 22);
  ctx.quadraticCurveTo(Math.sin(t * 3.6) * 4, 2, 0, -12);
  ctx.stroke();

  ctx.save();
  ctx.translate(0, -14);
  ctx.rotate(sway);
  ctx.scale(pop, pop);

  // Flickering flame petal crown
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const flick = Math.sin(t * 14 + i * 2) * 3.5;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = i % 2 === 0 ? '#ea580c' : '#facc15';
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-7, -14);
    ctx.quadraticCurveTo(0, -34 + flick, 7, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Right-facing ember spout
  ctx.fillStyle = '#fb923c';
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(12, -8, 18, 15, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(29, -0.5, 5, 0, Math.PI * 2);
  ctx.fill();

  // Fiery marigold core face
  const face = ctx.createRadialGradient(-4, -6, 3, 0, 0, 20);
  face.addColorStop(0, '#fef08a');
  face.addColorStop(0.5, '#fb923c');
  face.addColorStop(1, '#dc2626');
  ctx.fillStyle = face;
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Fierce cute eyes
  drawCuteEyes(ctx, -4, 9, -2, 3.8, true);
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-10, -9);
  ctx.lineTo(-1, -6);
  ctx.moveTo(14, -9);
  ctx.lineTo(5, -6);
  ctx.stroke();

  ctx.restore();
}

export function drawPlant(ctx, plant, time) {
  ctx.save();
  ctx.translate(plant.x, plant.y);

  // Bounce-in scale when first placed
  if (plant.placePop > 0) {
    const s = 1 + Math.sin(plant.placePop * Math.PI) * 0.28;
    ctx.scale(s, s);
  }

  const t = time + plant.bobOffset;
  const hpRatio = plant.maxHp > 0 ? plant.hp / plant.maxHp : 1;

  if (plant.type === 'sunflower') {
    drawSunflower(ctx, t, plant.attackAnim, plant.glowAmount);
  } else if (plant.type === 'peashooter') {
    drawPeashooter(ctx, t, plant.attackAnim);
  } else if (plant.type === 'iceflower') {
    drawIceFlower(ctx, t, plant.attackAnim);
  } else if (plant.type === 'thornwall') {
    drawThornWall(ctx, t, hpRatio);
  } else if (plant.type === 'bombberry') {
    drawBombBerry(ctx, t, plant.glowAmount);
  } else if (plant.type === 'fireflower') {
    drawFireFlower(ctx, t, plant.attackAnim);
  }

  // Hit flash ring overlay
  if (plant.hitFlash > 0.05) {
    ctx.fillStyle = `rgba(255, 255, 255, ${plant.hitFlash * 0.48})`;
    ctx.beginPath();
    ctx.arc(0, -4, 30, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPlantHpBar(ctx, plant);
  ctx.restore();
}

export function drawPlantGhost(ctx, type, x, y, valid) {
  ctx.save();
  ctx.globalAlpha = valid ? 0.62 : 0.35;
  drawPlant(
    ctx,
    {
      type,
      x,
      y,
      hp: 100,
      maxHp: 100,
      bobOffset: 0,
      attackAnim: 0,
      glowAmount: 0,
      hitFlash: 0,
      placePop: 0,
    },
    performance.now() / 1000
  );
  ctx.restore();
}
