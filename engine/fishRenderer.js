const GAIT_PARAMS = {
  hop: { freq: 0.012, amp: 2.2, bankFactor: 0.04 },
  dart: { freq: 0.018, amp: 3.0, bankFactor: 0.06 },
  undulate: { freq: 0.011, amp: 4.0, bankFactor: 0.05 },
  cruise: { freq: 0.007, amp: 2.5, bankFactor: 0.03 },
  crankbait: { freq: 0.025, amp: 0, bankFactor: 0.02 }
};

export function getEntityDisplayWidth(entity, species) {
  const inches = entity.lengthInches || species.defaultLengthInches || 10;
  const minW = species.minDisplayWidth ?? 10;
  return Math.max(minW, Math.round(inches * 7.5));
}

export function getEntityDisplayHeight(entity, species, assetLoader) {
  const w = getEntityDisplayWidth(entity, species);
  const girth = entity.girthScale || 1.0;
  const img = assetLoader?.get?.(species.spritePath);
  if (img && img.naturalWidth > 0) {
    return w * (img.naturalHeight / img.naturalWidth) * girth;
  }
  return w * 0.45 * girth;
}

export function drawAnimatedEntity(ctx, entity, species, assetLoader, timeMs) {
  const clusterCount = species.clusterCount || 1;
  if (clusterCount > 1) {
    drawCluster(ctx, entity, species, assetLoader, timeMs, clusterCount);
    return;
  }
  drawSingleEntity(ctx, entity, species, assetLoader, timeMs, entity.x, entity.y);
}

function drawCluster(ctx, entity, species, assetLoader, timeMs, count) {
  const seed = entity.seed || 1;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + seed;
    const radius = 14 + (i % 3) * 8;
    const bobX = Math.sin(timeMs * 0.003 + i * 1.7 + seed) * 4;
    const bobY = Math.cos(timeMs * 0.0035 + i * 2.1 + seed) * 4;
    const px = entity.x + Math.cos(angle) * radius + bobX;
    const py = entity.y + Math.sin(angle) * (radius * 0.65) + bobY;
    drawSingleEntity(ctx, entity, species, assetLoader, timeMs + i * 180, px, py);
  }
}

function drawSingleEntity(ctx, entity, species, assetLoader, timeMs, x, y) {
  const { vx = 0, vy = 0, facing = 1 } = entity;
  const gait = GAIT_PARAMS[species.swimGait] || GAIT_PARAMS.cruise;
  const speedMag = Math.hypot(vx, vy);
  const waveSpeed = gait.freq * (1 + speedMag * 0.25);
  const bankAngle = Math.max(-0.28, Math.min(0.28, vy * gait.bankFactor * facing));

  const img = assetLoader.get(species.spritePath);
  const displayWidth = getEntityDisplayWidth(entity, species);

  ctx.save();
  ctx.globalAlpha = entity.camouflaged ? 0.88 : 1.0;
  ctx.translate(Math.round(x), Math.round(y));

  if (entity.aiState === 'telegraph') {
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(95, displayWidth * 0.45), 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.scale(facing, 1);
  if (species.swimGait === 'crankbait') {
    // Subtle translucent monofilament line rising toward surface from nose ring
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.32)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(displayWidth * 0.45, -2);
    ctx.lineTo(displayWidth * 0.45 - 90, -240);
    ctx.stroke();
    // Rigid crankbait nose-wiggle instead of smooth tail propulsion
    ctx.rotate(Math.sin(timeMs * 0.025) * 0.11);
  } else if (species.rigidBody && entity.aiState === 'tailflip') {
    // Crisp shell-pitch / tail-tuck tilt during backward caridoid escape
    ctx.rotate(Math.sin(timeMs * 0.03) * 0.16 - 0.12);
  } else {
    ctx.rotate(bankAngle);
  }

  const girthScale = entity.girthScale || 1.0;
  if (img && img.naturalWidth > 0) {
    ctx.imageSmoothingEnabled = false;
    if (species.rigidBody) {
      const drawH = displayWidth * (img.naturalHeight / Math.max(1, img.naturalWidth)) * girthScale;
      ctx.drawImage(img, Math.round(-displayWidth / 2), Math.round(-drawH / 2), Math.round(displayWidth), Math.round(drawH));
    } else {
      drawSlicedSprite(ctx, img, displayWidth, girthScale, timeMs, waveSpeed, gait.amp);
    }
  } else {
    drawProceduralFallback(ctx, species, displayWidth, girthScale, timeMs, waveSpeed, gait.amp);
  }

  ctx.restore();
}

function drawSlicedSprite(ctx, img, displayWidth, girthScale, timeMs, waveSpeed, amp) {
  const segments = 12;
  const drawW = displayWidth;
  const drawH = drawW * (img.naturalHeight / Math.max(1, img.naturalWidth)) * girthScale;
  const srcSegW = img.naturalWidth / segments;
  const dstSegW = drawW / segments;
  const startX = -drawW / 2;
  const startY = -drawH / 2;

  for (let i = 0; i < segments; i++) {
    const bodyPos = i / (segments - 1);
    const tailWeight = bodyPos > 0.75 ? 0 : Math.pow((0.75 - bodyPos) / 0.75, 1.5);
    const offsetY = Math.round(Math.sin(timeMs * waveSpeed + i * 0.6) * amp * tailWeight);

    ctx.drawImage(
      img,
      i * srcSegW,
      0,
      srcSegW,
      img.naturalHeight,
      Math.round(startX + i * dstSegW),
      Math.round(startY + offsetY),
      Math.ceil(dstSegW) + 1,
      Math.round(drawH)
    );
  }
}

function drawProceduralFallback(ctx, species, displayWidth, girthScale, timeMs, waveSpeed, amp) {
  const size = displayWidth * 0.35;
  const tailWag = Math.sin(timeMs * waveSpeed) * amp * 1.4;

  ctx.fillStyle = species.accent || '#cbd5e1';
  ctx.beginPath();
  ctx.moveTo(-size * 0.75, 0);
  ctx.lineTo(-size * 1.4, -size * 0.48 * girthScale + tailWag);
  ctx.lineTo(-size * 1.4, size * 0.48 * girthScale + tailWag);
  ctx.closePath();
  ctx.fill();

  const finFlutter = Math.sin(timeMs * waveSpeed * 1.6) * 0.25;
  ctx.save();
  ctx.translate(size * 0.1, size * 0.25 * girthScale);
  ctx.rotate(finFlutter);
  ctx.fillStyle = species.accent || '#cbd5e1';
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.28, size * 0.14 * girthScale, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = species.color || '#64748b';
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.48 * girthScale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(size * 0.52, -size * 0.12, size * 0.13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(size * 0.56, -size * 0.12, size * 0.06, 0, Math.PI * 2);
  ctx.fill();
}
