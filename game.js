import { SPECIES_REGISTRY, getPlayableSpecies } from './data/species.js';
import { LAKE_REGISTRY, getLakes } from './data/lakes.js';
import { AssetLoader } from './engine/assetLoader.js';
import { drawAnimatedEntity, getEntityDisplayWidth } from './engine/fishRenderer.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const hudEl = document.getElementById('hud');
const hudLakeEl = document.getElementById('hud-lake');
const hudSpeciesEl = document.getElementById('hud-species');
const hudZoneEl = document.getElementById('hud-zone');
const hudScoreEl = document.getElementById('hud-score');
const staminaFillEl = document.getElementById('stamina-fill');

const loadingOverlay = document.getElementById('loading-overlay');
const loadingFillEl = document.getElementById('loading-fill');
const loadingTextEl = document.getElementById('loading-text');

const startOverlay = document.getElementById('start-overlay');
const lakeSelectEl = document.getElementById('lake-select');
const lakeSubtitleEl = document.getElementById('lake-subtitle');
const speciesCardsEl = document.getElementById('species-cards');

const gameoverOverlay = document.getElementById('gameover-overlay');
const gameoverTitleEl = document.getElementById('gameover-title');
const gameoverSummaryEl = document.getElementById('gameover-summary');
const restartBtn = document.getElementById('restart-btn');
const feedbackBannerEl = document.getElementById('feedback-banner');

const WIDTH = 1366;
const HEIGHT = 768;

const assetLoader = new AssetLoader();
const keys = new Set();

let state = 'loading'; // 'loading' | 'menu' | 'playing' | 'gameover'
let currentLake = LAKE_REGISTRY.bear_lake;
let player = null;
let npcs = [];
let score = 0;
let stamina = 100;
let maxStamina = 100;
let cameraX = 0;
let feedbackTimer = null;

function getZoneAtY(y) {
  return (
    currentLake.depthZones.find((z) => y >= z.yStart && y < z.yEnd) ||
    currentLake.depthZones[currentLake.depthZones.length - 1]
  );
}

function getZoneById(id) {
  return currentLake.depthZones.find((z) => z.id === id) || currentLake.depthZones[0];
}

function showFeedback(text) {
  feedbackBannerEl.textContent = text;
  feedbackBannerEl.classList.remove('hidden');
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => {
    feedbackBannerEl.classList.add('hidden');
  }, 2200);
}

function initLakeAndSpeciesUI() {
  lakeSelectEl.innerHTML = '';
  for (const lake of getLakes()) {
    const opt = document.createElement('option');
    opt.value = lake.id;
    opt.textContent = lake.name;
    lakeSelectEl.appendChild(opt);
  }
  lakeSelectEl.value = currentLake.id;
  lakeSubtitleEl.textContent = currentLake.subtitle;

  lakeSelectEl.addEventListener('change', () => {
    currentLake = LAKE_REGISTRY[lakeSelectEl.value] || LAKE_REGISTRY.bear_lake;
    lakeSubtitleEl.textContent = currentLake.subtitle;
    renderSpeciesCards();
  });

  renderSpeciesCards();
}

function renderSpeciesCards() {
  speciesCardsEl.innerHTML = '';
  const playable = getPlayableSpecies().filter((sp) => currentLake.speciesIds.includes(sp.id));

  for (const sp of playable) {
    const card = document.createElement('button');
    card.className = 'species-card';
    card.innerHTML = `
      <h3>${sp.name}</h3>
      <p>${sp.description}</p>
      <p><strong>Size:</strong> ${sp.defaultLengthInches} in | <strong>Zone:</strong> ${getZoneById(sp.preferredDepth).name}</p>
    `;
    card.addEventListener('click', () => startGame(sp));
    speciesCardsEl.appendChild(card);
  }
}

function startGame(species) {
  const startZone = getZoneById(species.preferredDepth);
  player = {
    species,
    lengthInches: species.defaultLengthInches,
    x: WIDTH * 0.28,
    y: (startZone.yStart + startZone.yEnd) / 2,
    vx: 0,
    vy: 0,
    facing: 1,
    strikeCooldown: 0,
    chaseCooldown: 0,
    diveCooldown: 0
  };
  score = 0;
  maxStamina = species.stamina;
  stamina = maxStamina;
  cameraX = 0;
  npcs = [];
  for (let i = 0; i < 16; i++) {
    spawnNpc();
  }

  startOverlay.classList.add('hidden');
  gameoverOverlay.classList.add('hidden');
  hudEl.classList.remove('hidden');
  hudLakeEl.textContent = currentLake.name;
  hudSpeciesEl.textContent = `${species.name} (${player.lengthInches} in)`;
  state = 'playing';
  updateHud();
}

function spawnNpc() {
  const pool = currentLake.speciesIds
    .map((id) => SPECIES_REGISTRY[id])
    .filter(Boolean);
  const species = pool[Math.floor(Math.random() * pool.length)];
  const zone = getZoneById(species.preferredDepth);
  const fromLeft = Math.random() < 0.5;
  const minL = species.minLengthInches || 2;
  const maxL = species.maxLengthInches || 12;
  const lengthInches = Number((minL + Math.random() * (maxL - minL)).toFixed(1));

  npcs.push({
    species,
    lengthInches,
    seed: Math.random() * 100,
    x: fromLeft ? -60 : WIDTH + 60,
    y: zone.yStart + 28 + Math.random() * Math.max(20, zone.yEnd - zone.yStart - 56),
    vx: (fromLeft ? 1 : -1) * species.speed * (0.75 + Math.random() * 0.35),
    vy: (Math.random() - 0.5) * 0.4,
    facing: fromLeft ? 1 : -1,
    aiState: 'patrol', // 'patrol' | 'telegraph' | 'lunge' | 'flee' | 'cooldown'
    aiTimer: 0
  });
}

function updateHud() {
  if (!player) return;
  hudZoneEl.textContent = getZoneAtY(player.y).name;
  hudScoreEl.textContent = `Score: ${score}`;
  const pct = Math.max(0, Math.min(100, (stamina / maxStamina) * 100));
  staminaFillEl.style.width = `${pct}%`;
}

function endGame(title, reason) {
  state = 'gameover';
  gameoverTitleEl.textContent = title;
  gameoverSummaryEl.textContent = `${reason} Final Score: ${score}.`;
  gameoverOverlay.classList.remove('hidden');
  updateHud();
}

function performEatStrike() {
  if (state !== 'playing' || !player || player.strikeCooldown > 0 || stamina < 6) return;
  player.strikeCooldown = 22;
  stamina -= 6;
  player.x = Math.max(30, Math.min(WIDTH - 30, player.x + player.facing * 26));

  const biteRange = getEntityDisplayWidth(player, player.species) * 0.65 + 24;
  let closest = null;
  let closestDist = Infinity;
  for (const npc of npcs) {
    const d = Math.hypot(npc.x - player.x, npc.y - player.y);
    if (d < biteRange && d < closestDist) {
      closest = npc;
      closestDist = d;
    }
  }

  if (!closest) return;

  if (closest.species.id === 'downrigger_lure') {
    endGame('Hooked!', `You struck a ${closest.species.name} and got reeled in!`);
    return;
  }

  const gapeLimit = player.lengthInches * 0.48;
  if (closest.lengthInches <= gapeLimit) {
    const gain = closest.species.energyValue || 20;
    const pts = closest.species.points || 25;
    stamina = Math.min(maxStamina, stamina + gain);
    score += pts;
    npcs = npcs.filter((n) => n !== closest);
    spawnNpc();
    showFeedback(`Swallowed ${closest.species.name} (${closest.lengthInches} in)! +${gain} Stamina`);
  } else {
    showFeedback(`Too big to swallow! (${closest.lengthInches} in)`);
  }
}

function performChaseDisplay() {
  if (state !== 'playing' || !player || player.chaseCooldown > 0 || stamina < 10) return;
  player.chaseCooldown = 36;
  stamina -= 10;
  player.x = Math.max(30, Math.min(WIDTH - 30, player.x + player.facing * 18));

  let scared = 0;
  for (const npc of npcs) {
    if (npc.species.role === 'hazard') continue; // No effect on apex predators/lures
    const d = Math.hypot(npc.x - player.x, npc.y - player.y);
    if (d < 190 && npc.lengthInches <= player.lengthInches * 1.15) {
      npc.aiState = 'flee';
      npc.aiTimer = 90;
      const dir = npc.x >= player.x ? 1 : -1;
      npc.vx = dir * npc.species.speed * 1.8;
      npc.facing = dir;
      scared++;
    }
  }
  showFeedback(scared > 0 ? `Chased off ${scared} fish!` : 'Flared fins! (No peer fish nearby)');
}

function performDiveDeep() {
  if (state !== 'playing' || !player || player.diveCooldown > 0 || stamina < 8) return;
  player.diveCooldown = 30;
  stamina -= 8;
  player.y = Math.min(HEIGHT - 32, player.y + 160);
  showFeedback('Dove deep toward the lakebed!');
}

function canPredatorEatPlayer(npc) {
  if (npc.species.id === 'downrigger_lure') {
    return player.species.threats.includes('downrigger_lure');
  }
  if (npc.species.id === 'white_pelican') {
    return player.y < 240;
  }
  return npc.species.diet.includes(player.species.id) && player.lengthInches <= npc.lengthInches * 0.55;
}

function update() {
  if (state !== 'playing' || !player) return;

  let dx = 0;
  let dy = 0;
  if (keys.has('ArrowLeft') || keys.has('KeyA')) dx -= 1;
  if (keys.has('ArrowRight') || keys.has('KeyD')) dx += 1;
  if (keys.has('ArrowUp') || keys.has('KeyW')) dy -= 1;
  if (keys.has('ArrowDown') || keys.has('KeyS')) dy += 1;

  if (dx !== 0 && dy !== 0) {
    dx *= 0.7071;
    dy *= 0.7071;
  }

  const moving = dx !== 0 || dy !== 0;
  const sprinting = moving && (keys.has('ShiftLeft') || keys.has('ShiftRight')) && stamina > 2;
  const speedMult = sprinting ? 1.75 : 1.0;

  player.vx = dx * player.species.speed * speedMult;
  player.vy = dy * player.species.speed * speedMult;
  player.x = Math.max(30, Math.min(WIDTH - 30, player.x + player.vx));
  player.y = Math.max(30, Math.min(HEIGHT - 30, player.y + player.vy));
  if (dx !== 0) player.facing = dx > 0 ? 1 : -1;

  if (player.strikeCooldown > 0) player.strikeCooldown--;
  if (player.chaseCooldown > 0) player.chaseCooldown--;
  if (player.diveCooldown > 0) player.diveCooldown--;

  cameraX += player.vx * 0.6 + 0.35;

  if (sprinting) {
    stamina -= 0.16;
  } else if (moving) {
    stamina -= 0.025;
  } else {
    stamina = Math.min(maxStamina, stamina + 0.04);
  }

  if (stamina <= 0) {
    endGame('Out of Stamina!', `You ran out of energy as ${player.species.name}.`);
    return;
  }

  for (let i = npcs.length - 1; i >= 0; i--) {
    const npc = npcs[i];
    const distToPlayer = Math.hypot(player.x - npc.x, player.y - npc.y);
    const predator = canPredatorEatPlayer(npc);

    if (npc.aiState === 'flee') {
      npc.aiTimer--;
      if (npc.aiTimer <= 0) npc.aiState = 'patrol';
    } else if (npc.aiState === 'cooldown') {
      npc.aiTimer--;
      if (npc.aiTimer <= 0) npc.aiState = 'patrol';
    } else if (predator && npc.aiState === 'patrol' && distToPlayer < 220) {
      npc.aiState = 'telegraph';
      npc.aiTimer = 30;
    } else if (npc.aiState === 'telegraph') {
      npc.aiTimer--;
      if (npc.aiTimer <= 0) {
        npc.aiState = 'lunge';
        npc.aiTimer = 26;
        const angle = Math.atan2(player.y - npc.y, player.x - npc.x);
        const lungeSpeed = npc.species.speed * 2.2;
        npc.vx = Math.cos(angle) * lungeSpeed;
        npc.vy = Math.sin(angle) * lungeSpeed;
        npc.facing = npc.vx >= 0 ? 1 : -1;
      }
    } else if (npc.aiState === 'lunge') {
      npc.aiTimer--;
      const hitRadius = (getEntityDisplayWidth(npc, npc.species) + getEntityDisplayWidth(player, player.species)) * 0.25;
      if (distToPlayer < hitRadius) {
        const msg =
          npc.species.id === 'downrigger_lure'
            ? `You were hooked by a ${npc.species.name}!`
            : `You were eaten by a ${npc.lengthInches} in ${npc.species.name}!`;
        endGame('Eaten / Caught!', msg);
        return;
      }
      if (npc.aiTimer <= 0) {
        npc.aiState = 'cooldown';
        npc.aiTimer = 75;
        npc.vx = npc.facing * npc.species.speed;
        npc.vy = 0;
        showFeedback(`Dodged ${npc.species.name} lunge!`);
      }
    }

    npc.x += npc.vx;
    npc.y += npc.vy;

    if (npc.x < -100 || npc.x > WIDTH + 100) {
      npcs.splice(i, 1);
      spawnNpc();
    }
  }

  updateHud();
}

function drawParallaxLayer(path, speedFactor, y, height) {
  const img = assetLoader.get(path);
  if (!img || img.naturalWidth === 0) return false;
  const offset = -((cameraX * speedFactor) % WIDTH);
  ctx.drawImage(img, offset, y, WIDTH, height);
  ctx.drawImage(img, offset + WIDTH, y, WIDTH, height);
  return true;
}

function drawBackground() {
  for (const zone of currentLake.depthZones) {
    const grad = ctx.createLinearGradient(0, zone.yStart, 0, zone.yEnd);
    grad.addColorStop(0, zone.tintTop);
    grad.addColorStop(1, zone.tintBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, zone.yStart, WIDTH, zone.yEnd - zone.yStart);
  }

  drawParallaxLayer(currentLake.backgrounds.skyline, 0.15, 0, 180);
  drawParallaxLayer(currentLake.backgrounds.midwater, 0.35, 180, 390);
  const hasLakebed = drawParallaxLayer(currentLake.backgrounds.lakebed, 0.6, 570, 198);

  if (!hasLakebed) {
    ctx.fillStyle = '#0f293d';
    for (let x = -((cameraX * 0.6) % 80); x < WIDTH + 80; x += 80) {
      ctx.beginPath();
      ctx.ellipse(x, HEIGHT - 10, 42, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function render(timeMs) {
  drawBackground();

  for (const npc of npcs) {
    drawAnimatedEntity(ctx, npc, npc.species, assetLoader, timeMs);
  }

  if (player) {
    drawAnimatedEntity(ctx, player, player.species, assetLoader, timeMs);
  }
}

function loop(timeMs) {
  update();
  render(timeMs);
  requestAnimationFrame(loop);
}

async function boot() {
  const assetPaths = [
    ...Object.values(currentLake.backgrounds),
    ...Object.values(SPECIES_REGISTRY).map((s) => s.spritePath)
  ];

  await assetLoader.preload(assetPaths, (progress) => {
    loadingFillEl.style.width = `${Math.round(progress * 100)}%`;
    loadingTextEl.textContent = `Loaded ${Math.round(progress * 100)}%`;
  });

  loadingOverlay.classList.add('hidden');
  startOverlay.classList.remove('hidden');
  state = 'menu';
  initLakeAndSpeciesUI();
  requestAnimationFrame(loop);
}

window.addEventListener('keydown', (e) => {
  keys.add(e.code);
  if (e.code === 'KeyE') performEatStrike();
  else if (e.code === 'KeyC' || e.code === 'Space') {
    e.preventDefault();
    performChaseDisplay();
  } else if (e.code === 'KeyQ' || e.code === 'KeyF') performDiveDeep();
});

window.addEventListener('keyup', (e) => keys.delete(e.code));

restartBtn.addEventListener('click', () => {
  gameoverOverlay.classList.add('hidden');
  hudEl.classList.add('hidden');
  startOverlay.classList.remove('hidden');
  state = 'menu';
});

boot();
