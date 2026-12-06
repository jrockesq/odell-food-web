import { SPECIES_REGISTRY, getPlayableSpecies } from './data/species.js';
import { LAKE_REGISTRY, getLakes } from './data/lakes.js';
import { AssetLoader } from './engine/assetLoader.js';
import { drawAnimatedEntity, getEntityDisplayWidth, getEntityDisplayHeight } from './engine/fishRenderer.js';
import { TouchControls } from './engine/touchControls.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const hudEl = document.getElementById('hud');
const hudLakeEl = document.getElementById('hud-lake');
const hudSpeciesEl = document.getElementById('hud-species');
const hudZoneEl = document.getElementById('hud-zone');
const hudSizeEl = document.getElementById('hud-size');
const hudLevelEl = document.getElementById('hud-level');
const hudScoreEl = document.getElementById('hud-score');
const staminaFillEl = document.getElementById('stamina-fill');
const switchFishBtn = document.getElementById('switch-fish-btn');
const touchToggleBtn = document.getElementById('touch-toggle-btn');
const unlockBannerEl = document.getElementById('unlock-banner');

const levelBannerEl = document.getElementById('level-banner');
const levelBannerTitleEl = document.getElementById('level-banner-title');
const levelBannerSubEl = document.getElementById('level-banner-sub');

const loadingOverlay = document.getElementById('loading-overlay');
const loadingFillEl = document.getElementById('loading-fill');
const loadingTextEl = document.getElementById('loading-text');

const startOverlay = document.getElementById('start-overlay');
const menuTitleEl = document.getElementById('menu-title');
const menuSubtitleEl = document.getElementById('menu-subtitle');
const lakeSelectEl = document.getElementById('lake-select');
const lakeSubtitleEl = document.getElementById('lake-subtitle');
const speciesCardsEl = document.getElementById('species-cards');
const unlockAllBtn = document.getElementById('unlock-all-btn');
const resetProgressBtn = document.getElementById('reset-progress-btn');

const gameoverOverlay = document.getElementById('gameover-overlay');
const gameoverTitleEl = document.getElementById('gameover-title');
const gameoverSummaryEl = document.getElementById('gameover-summary');
const restartBtn = document.getElementById('restart-btn');
const feedbackBannerEl = document.getElementById('feedback-banner');

let WIDTH = 1366;
let HEIGHT = 768;
let WORLD_WIDTH = 2400;
let WORLD_HEIGHT = 1420;
let currentFloorY = 420;
let targetFloorY = 420;

function resizeCanvas() {
  const container = document.getElementById('game-container');
  if (!container) return;
  WIDTH = Math.max(320, container.clientWidth || 1366);
  HEIGHT = Math.max(240, container.clientHeight || 768);
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
}

window.addEventListener('resize', resizeCanvas);
window.addEventListener('orientationchange', () => setTimeout(resizeCanvas, 60));
resizeCanvas();

const assetLoader = new AssetLoader();
const keys = new Set();

let state = 'loading'; // 'loading' | 'menu' | 'playing' | 'gameover'
let currentLake = LAKE_REGISTRY.bear_lake;
let player = null;
let npcs = [];
let score = 0;
let level = 1;
let stamina = 100;
let maxStamina = 100;
let cameraX = 0;
let cameraY = 0;
let feedbackTimer = null;
let levelBannerTimer = null;
let unlockBannerTimer = null;
let flashFrames = 0;
let forageTick = 0;

const touchControls = new TouchControls({
  container: document.getElementById('touch-controls'),
  joystickBase: document.getElementById('touch-joystick-base'),
  joystickKnob: document.getElementById('touch-joystick-knob'),
  onEat: () => performEatStrike(),
  onChase: () => performChaseDisplay(),
  onDive: () => performDiveDeep()
});

touchToggleBtn.addEventListener('click', () => {
  touchControls.setEnabled(!touchControls.enabled);
});

function getZoneAtY(y) {
  const norm = Math.max(0, Math.min(1, y / Math.max(1, WORLD_HEIGHT)));
  return (
    currentLake.depthZones.find((z) => norm >= z.minNorm && norm < z.maxNorm) ||
    currentLake.depthZones[currentLake.depthZones.length - 1]
  );
}

function getZoneById(id) {
  return currentLake.depthZones.find((z) => z.id === id) || currentLake.depthZones[0];
}

function getNextLevelThreshold(lvl) {
  const thresholds = currentLake.levelThresholds || [0, 100, 260, 480];
  if (lvl < thresholds.length) return thresholds[lvl];
  const step = currentLake.levelStepAfter4 || 250;
  return thresholds[thresholds.length - 1] + (lvl - thresholds.length + 1) * step;
}

function showFeedback(text) {
  feedbackBannerEl.textContent = text;
  feedbackBannerEl.classList.remove('hidden');
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => {
    feedbackBannerEl.classList.add('hidden');
  }, 2200);
}

function getActiveStage(lvl = level) {
  const stages = currentLake.stages;
  if (stages && stages.length > 0) {
    return stages[Math.min(lvl - 1, stages.length - 1)];
  }
  return { level: lvl, floorScreens: 1.85, maxFeet: 200, label: 'Open Water', allowedSpecies: currentLake.speciesIds };
}

function getActiveDepthMilestone(species = player?.species, lengthInches = player?.lengthInches || 0) {
  const lakeMaxFeet = currentLake.maxDepthFeet || 200;
  const lakeMaxScreens = currentLake.fullDepthScreens || 1.85;
  const stage = getActiveStage(level);

  // Shallow lakes (like Blackfoot Reservoir, Snake River, Willard Bay) follow lake-specific stages
  if (lakeMaxScreens <= 1.0) {
    const stageIdx = lengthInches >= 18.0 ? Math.min(3, (currentLake.stages?.length || 1) - 1) : Math.min(level - 1, (currentLake.stages?.length || 1) - 1);
    const activeStage = getActiveStage(stageIdx + 1);
    return {
      minInches: 0,
      maxFeet: Math.min(activeStage.maxFeet, lakeMaxFeet),
      floorScreens: Math.min(activeStage.floorScreens, 0.9),
      label: activeStage.label,
      index: stageIdx,
      isMax: stageIdx >= (currentLake.stages?.length || 1) - 1,
      next: stageIdx < (currentLake.stages?.length || 1) - 1 ? getActiveStage(stageIdx + 2) : null
    };
  }

  const path = species?.depthPath;
  let speciesMaxFeet = 0;
  let speciesFloorScreens = 0;
  let speciesLabel = stage.label;
  let idx = Math.min(level - 1, (currentLake.stages?.length || 1) - 1);
  let nextMilestone = idx < (currentLake.stages?.length || 1) - 1 ? getActiveStage(idx + 2) : null;

  if (path && path.length > 0) {
    let pIdx = 0;
    for (let i = 0; i < path.length; i++) {
      if (lengthInches >= path[i].minInches) pIdx = i;
    }
    speciesMaxFeet = path[pIdx].maxFeet;
    speciesFloorScreens = path[pIdx].floorScreens;
    if (speciesMaxFeet >= stage.maxFeet) {
      speciesLabel = path[pIdx].label;
      if (path[pIdx + 1]) nextMilestone = path[pIdx + 1];
    }
  }

  if (level >= 3) {
    return {
      minInches: 0,
      maxFeet: lakeMaxFeet,
      floorScreens: lakeMaxScreens,
      label: stage.label,
      index: idx,
      isMax: true,
      next: null
    };
  }

  return {
    minInches: 0,
    maxFeet: Math.min(Math.max(speciesMaxFeet, stage.maxFeet), lakeMaxFeet),
    floorScreens: Math.min(Math.max(speciesFloorScreens, stage.floorScreens), lakeMaxScreens),
    label: speciesLabel,
    index: idx,
    isMax: idx >= (currentLake.stages?.length || 1) - 1 && speciesMaxFeet >= lakeMaxFeet,
    next: nextMilestone
  };
}

function getAllowedSpeciesForDepth(maxFeet) {
  const stage = getActiveStage(level);
  const base = new Set(stage.allowedSpecies || currentLake.speciesIds);
  if (maxFeet < 110) {
    base.delete('lake_trout');
    base.delete('downrigger_lure');
  }
  if (maxFeet < 135) {
    base.delete('bear_lake_sculpin');
  }
  return base;
}

function getTargetFloorY(lvl = level) {
  if (player) {
    return Math.round(HEIGHT * getActiveDepthMilestone().floorScreens);
  }
  return Math.round(HEIGHT * getActiveStage(lvl).floorScreens);
}

function showLevelBanner(lvl) {
  const milestone = getActiveDepthMilestone();
  levelBannerTitleEl.textContent = `LEVEL ${lvl} — ${milestone.label}`;
  levelBannerSubEl.textContent = `Current Habitat Depth: Down to ${milestone.maxFeet} ft`;
  levelBannerEl.classList.remove('hidden');
  clearTimeout(levelBannerTimer);
  levelBannerTimer = setTimeout(() => {
    levelBannerEl.classList.add('hidden');
  }, 2600);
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

function getLakeUnlockKey() {
  return currentLake.unlockStorageKey || 'odell_bear_lake_unlocks_v2';
}

function getLakeStarterIds() {
  return currentLake.starterIds || ['bear_lake_sculpin'];
}

function getNextUnlockForSpecies(speciesId) {
  const entry = currentLake.unlockChain?.[speciesId] || SPECIES_REGISTRY[speciesId]?.unlocksNext;
  if (!entry) return null;
  const nextSpeciesId = entry.nextSpeciesId || entry.id;
  const unlockInches = entry.unlockInches ?? entry.atInches;
  if (!nextSpeciesId || unlockInches === undefined) return null;
  return { nextSpeciesId, unlockInches };
}

function getUnlockedSet() {
  const starters = getLakeStarterIds();
  try {
    const raw = localStorage.getItem(getLakeUnlockKey());
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set([...starters, ...(Array.isArray(parsed) ? parsed : [])]);
  } catch {
    return new Set(starters);
  }
}

function saveUnlocks(set) {
  try {
    localStorage.setItem(getLakeUnlockKey(), JSON.stringify([...set]));
  } catch {
    // Ignore storage errors in private browsing
  }
}

function unlockSpeciesForCurrentLake(speciesId) {
  if (!speciesId) return false;
  const set = getUnlockedSet();
  const isNew = !set.has(speciesId);
  if (isNew) {
    set.add(speciesId);
  }
  saveUnlocks(set);
  renderSpeciesCards();
  return isNew;
}

function unlockSpeciesIds(ids) {
  const set = getUnlockedSet();
  let changed = false;
  for (const id of ids) {
    if (!set.has(id)) {
      set.add(id);
      changed = true;
    }
  }
  if (changed) {
    saveUnlocks(set);
    renderSpeciesCards();
  }
  return changed;
}

unlockAllBtn?.addEventListener('click', () => {
  unlockSpeciesIds(getPlayableSpecies().map((s) => s.id));
  renderSpeciesCards();
  showFeedback('All species unlocked (Teacher / Demo Mode)!');
});

function openSpeciesMenu() {
  hudEl.classList.add('hidden');
  gameoverOverlay.classList.add('hidden');
  startOverlay.classList.remove('hidden');
  renderSpeciesCards();
  state = 'menu';
}

switchFishBtn?.addEventListener('click', () => {
  const nextUnlock = player ? getNextUnlockForSpecies(player.species.id) : null;
  const nextSp = nextUnlock ? SPECIES_REGISTRY[nextUnlock.nextSpeciesId] : null;
  if (nextSp && (getUnlockedSet().has(nextSp.id) || (player && player.lengthInches >= nextUnlock.unlockInches - 0.001))) {
    unlockSpeciesForCurrentLake(nextSp.id);
    startGame(nextSp);
  } else {
    openSpeciesMenu();
  }
});

resetProgressBtn?.addEventListener('click', () => {
  saveUnlocks(new Set(getLakeStarterIds()));
  renderSpeciesCards();
  showFeedback(`Progress reset for ${currentLake.name}!`);
});

function getOrderedPlayableSpecies() {
  if (currentLake.playableIds && currentLake.playableIds.length > 0) {
    return currentLake.playableIds.map((id) => SPECIES_REGISTRY[id]).filter(Boolean);
  }
  const ordered = [];
  const seen = new Set();
  for (const sId of getLakeStarterIds()) {
    let cur = sId;
    while (cur && !seen.has(cur) && SPECIES_REGISTRY[cur]) {
      seen.add(cur);
      ordered.push(SPECIES_REGISTRY[cur]);
      cur = currentLake.unlockChain?.[cur]?.nextSpeciesId;
    }
  }
  for (const sp of getPlayableSpecies()) {
    if (currentLake.speciesIds.includes(sp.id) && !seen.has(sp.id)) {
      ordered.push(sp);
    }
  }
  return ordered;
}

function getLockRequirementForLake(speciesId) {
  const chain = currentLake.unlockChain || {};
  for (const [prevId, step] of Object.entries(chain)) {
    const nextId = step.nextSpeciesId || step.id;
    const inches = step.unlockInches ?? step.atInches;
    if (nextId === speciesId) {
      const prevName = SPECIES_REGISTRY[prevId]?.name || prevId;
      return `Grow ${prevName} to ${Number(inches).toFixed(1)} in to unlock`;
    }
  }
  return SPECIES_REGISTRY[speciesId]?.unlockRequirement || 'Grow previous species to unlock';
}

function updateMenuHeaders() {
  const shortName = currentLake.name.split('(')[0].trim();
  if (menuTitleEl) menuTitleEl.textContent = `${shortName} Food Web`;
  if (menuSubtitleEl) {
    const zoneCount = currentLake.depthZones?.length || 3;
    menuSubtitleEl.textContent = `Choose a ${shortName} species to survive in real time across ${zoneCount} depth zones:`;
  }
}

function renderSpeciesCards() {
  updateMenuHeaders();
  speciesCardsEl.innerHTML = '';
  const unlocked = getUnlockedSet();
  const playable = getOrderedPlayableSpecies();

  for (const sp of playable) {
    const isUnlocked = unlocked.has(sp.id);
    const card = document.createElement('button');
    card.className = `species-card${isUnlocked ? '' : ' locked'}`;
    const lockNote = isUnlocked
      ? `<strong>Max Size:</strong> ${sp.maxLengthInches} in | <strong>Zone:</strong> ${getZoneById(sp.preferredDepth).name}`
      : `🔒 ${getLockRequirementForLake(sp.id)}`;
    const regNote = sp.regulation ? `<span class="reg-badge">Field Note: ${sp.regulation}</span>` : '';
    card.innerHTML = `
      <h3>${isUnlocked ? '' : '🔒 '}${sp.name}</h3>
      <p>${sp.description}</p>
      <p>${lockNote}</p>
      ${regNote}
    `;
    if (isUnlocked) {
      card.addEventListener('click', () => startGame(sp));
    }
    speciesCardsEl.appendChild(card);
  }
}

function startGame(species) {
  unlockSpeciesForCurrentLake(species.id);
  WORLD_WIDTH = currentLake.worldWidth || 2400;
  WORLD_HEIGHT = Math.round(HEIGHT * (currentLake.fullDepthScreens || 1.85));
  level = 1;
  const startLength = Math.min(species.minLengthInches + 1.0, species.defaultLengthInches, 6.5);
  const startMilestone = getActiveDepthMilestone(species, startLength);
  targetFloorY = Math.round(HEIGHT * startMilestone.floorScreens);
  currentFloorY = targetFloorY;

  const startZone = getZoneById(species.preferredDepth);
  const spawnRange = species.spawnDepthRange;
  let spawnY = spawnRange
    ? ((spawnRange[0] + spawnRange[1]) / 2) * WORLD_HEIGHT
    : ((startZone.minNorm + startZone.maxNorm) / 2) * WORLD_HEIGHT;

  // Option A: Juvenile sculpin spawns on the shallow cobble shelf
  if (species.id === 'bear_lake_sculpin' || species.id === 'mottled_sculpin') {
    spawnY = currentFloorY - 36;
  } else {
    spawnY = Math.min(spawnY, currentFloorY - 36);
  }

  player = {
    species,
    lengthInches: startLength,
    girthScale: 1.0,
    trophyMastered: false,
    depthMilestoneIndex: startMilestone.index,
    x: WORLD_WIDTH * 0.5,
    y: spawnY,
    vx: 0,
    vy: 0,
    facing: 1,
    strikeCooldown: 0,
    chaseCooldown: 0,
    diveCooldown: 0,
    stunFrames: 0,
    schooling: false,
    camouflaged: false
  };
  score = 0;
  level = 1;
  maxStamina = species.stamina;
  stamina = maxStamina;
  cameraX = Math.max(0, Math.min(WORLD_WIDTH - WIDTH, player.x - WIDTH / 2));
  cameraY = Math.max(0, Math.min(WORLD_HEIGHT - HEIGHT, player.y - HEIGHT / 2));
  npcs = [];

  // Level 1: 9 edible prey + lake-specific shallow hazards
  const level1Prey =
    currentLake.id === 'blackfoot_reservoir'
      ? [
          'zooplankton',
          'midge_larvae',
          'utah_chub',
          'signal_crayfish',
          'zooplankton',
          'midge_larvae',
          'utah_chub',
          'signal_crayfish',
          'common_carp'
        ]
      : [
          'zooplankton',
          'midge_larvae',
          'zooplankton',
          'midge_larvae',
          'bonneville_cisco',
          'common_carp',
          'zooplankton',
          'midge_larvae',
          'bonneville_cisco'
        ];
  level1Prey.forEach((id, idx) => {
    spawnNpcById(id, id === 'common_carp' ? 6.0 : null, idx < 5 ? player.y : null);
  });
  if (currentLake.id === 'blackfoot_reservoir') {
    spawnNpcById('osprey');
  } else if (currentLake.id === 'snake_river') {
    spawnNpcById('osprey');
    spawnNpcById('smallmouth_bass', Number((11 + Math.random() * 5).toFixed(1)));
  } else if (currentLake.id === 'willard_bay') {
    ['gizzard_shad', 'fathead_minnow', 'bluegill', 'black_crappie', 'gizzard_shad'].forEach((id) =>
      spawnNpcById(id)
    );
    spawnNpcById('white_pelican');
    spawnNpcById(Math.random() < 0.5 ? 'wiper' : 'walleye');
  } else if (currentLake.id === 'flaming_gorge') {
    ['redside_shiner', 'utah_chub', 'signal_crayfish', 'redside_shiner'].forEach((id) => spawnNpcById(id));
    spawnNpcById('osprey');
  } else if (currentLake.id === 'strawberry_reservoir') {
    ['redside_shiner', 'utah_sucker', 'signal_crayfish', 'redside_shiner'].forEach((id) => spawnNpcById(id));
    spawnNpcById('osprey');
  } else {
    spawnNpcById('white_pelican');
    spawnNpcById('bear_lake_cutthroat', Number((11 + Math.random() * 5).toFixed(1)));
  }

  startOverlay.classList.add('hidden');
  gameoverOverlay.classList.add('hidden');
  switchFishBtn?.classList.add('hidden');
  hudEl.classList.remove('hidden');
  hudLakeEl.textContent = currentLake.name;
  hudSpeciesEl.textContent = species.name;
  state = 'playing';
  updateHud();
}

function spawnNpcById(speciesId, lengthOverride = null, nearY = null) {
  if (!currentLake.speciesIds.includes(speciesId)) return;
  const species = SPECIES_REGISTRY[speciesId];
  if (!species) return;
  const zone = getZoneById(species.preferredDepth);
  const fromLeft = Math.random() < 0.5;
  const stage = getActiveStage(level);
  const minL = species.minLengthInches || 2;
  let maxL = species.maxLengthInches || 12;
  if (stage.maxPredatorInches && species.role !== 'forage') {
    maxL = Math.min(maxL, stage.maxPredatorInches);
  }
  let lengthInches = lengthOverride;
  if (lengthInches === null) {
    if (speciesId === 'common_carp') {
      const band = Math.random();
      if (band < 0.45) lengthInches = 5 + Math.random() * 5;
      else if (band < 0.8) lengthInches = 12 + Math.random() * 6;
      else lengthInches = 20 + Math.random() * 8;
      lengthInches = Number(lengthInches.toFixed(1));
    } else if (level <= 2 && speciesId === 'bear_lake_cutthroat') {
      lengthInches = Number((11 + Math.random() * 5).toFixed(1));
    } else if (level <= 2 && speciesId === 'rainbow_trout') {
      lengthInches = Number((10 + Math.random() * 5).toFixed(1));
    } else if (level <= 2 && speciesId === 'bonneville_cisco') {
      lengthInches = Number((4 + Math.random() * 3).toFixed(1));
    } else if (level <= 2 && speciesId === 'bonneville_whitefish') {
      lengthInches = Number((5 + Math.random() * 4).toFixed(1));
    } else if (currentLake.id === 'willard_bay' && speciesId === 'wiper') {
      lengthInches = Number((14 + Math.random() * 4).toFixed(1));
    } else if (currentLake.id === 'willard_bay' && speciesId === 'walleye') {
      lengthInches = Number((15 + Math.random() * 6).toFixed(1));
    } else if (currentLake.id === 'snake_river' && speciesId === 'smallmouth_bass') {
      lengthInches = Number((11 + Math.random() * 6).toFixed(1));
    } else if (currentLake.id === 'snake_river' && speciesId === 'channel_catfish') {
      lengthInches = Number((22 + Math.random() * 10).toFixed(1));
    } else if (currentLake.id === 'snake_river' && speciesId === 'white_sturgeon') {
      lengthInches = Number((34 + Math.random() * 30).toFixed(1));
    } else {
      lengthInches = Number((minL + Math.random() * (maxL - minL)).toFixed(1));
    }
  }

  let spawnX =
    nearY !== null
      ? (fromLeft ? Math.max(40, cameraX - 40) : Math.min(WORLD_WIDTH - 40, cameraX + WIDTH + 40))
      : fromLeft
        ? 40
        : WORLD_WIDTH - 40;

  // Ensure predators never spawn within 360px of the player
  if (player && species.role !== 'forage' && Math.abs(spawnX - player.x) < 360) {
    spawnX = player.x < WORLD_WIDTH / 2 ? WORLD_WIDTH - 40 : 40;
  }
  let spawnY;
  if (speciesId === 'midge_larvae') {
    spawnY = currentFloorY - 40 + Math.random() * 18;
  } else if (speciesId === 'signal_crayfish') {
    spawnY = currentFloorY - 34 + Math.random() * 14;
  } else {
    const range = species.preferredDepthRange;
    const minY = Math.max(24, range ? range[0] * WORLD_HEIGHT + 16 : zone.minNorm * WORLD_HEIGHT + 24);
    const maxY = Math.min(
      currentFloorY - 32,
      range ? range[1] * WORLD_HEIGHT - 16 : zone.maxNorm * WORLD_HEIGHT - 24
    );
    const safeMaxY = Math.max(minY + 12, maxY);
    spawnY =
      nearY !== null
        ? Math.max(minY, Math.min(safeMaxY, nearY + (Math.random() - 0.5) * 220))
        : minY + Math.random() * Math.max(12, safeMaxY - minY);
    spawnY = Math.min(currentFloorY - 32, Math.max(24, spawnY));
  }

  npcs.push({
    species,
    lengthInches,
    seed: Math.random() * 100,
    x: spawnX,
    y: spawnY,
    vx: (fromLeft ? 1 : -1) * species.speed * (0.75 + Math.random() * 0.35),
    vy: (Math.random() - 0.5) * 0.4,
    facing: fromLeft ? 1 : -1,
    aiState: 'patrol',
    aiTimer: 0,
    turnCooldown: 0
  });
}

function isEdiblePrey(npc) {
  return (
    npc.species.role === 'forage' ||
    npc.species.id === 'bonneville_cisco' ||
    npc.species.id === 'bear_lake_sculpin' ||
    npc.species.id === 'mottled_sculpin' ||
    npc.species.id === 'utah_chub' ||
    npc.species.id === 'speckled_dace' ||
    npc.species.id === 'longnose_dace' ||
    npc.species.id === 'redside_shiner' ||
    npc.species.id === 'fathead_minnow' ||
    npc.species.id === 'utah_sucker' ||
    npc.species.id === 'gizzard_shad' ||
    npc.species.id === 'threadfin_shad' ||
    npc.species.id === 'yellow_perch' ||
    npc.species.id === 'bluegill' ||
    npc.species.id === 'black_crappie' ||
    npc.species.id === 'kokanee_salmon' ||
    npc.species.id === 'mountain_whitefish'
  );
}

function spawnCiscoSchool(centerY = null) {
  const fromLeft = Math.random() < 0.5;
  const baseX = fromLeft ? 40 : WORLD_WIDTH - 40;
  const baseY =
    centerY !== null
      ? centerY
      : Math.min(currentFloorY - 40, (0.2 + Math.random() * 0.45) * WORLD_HEIGHT);
  const ciscoSpecies = SPECIES_REGISTRY.bonneville_cisco;
  if (!ciscoSpecies) return;

  for (let i = 0; i < 3; i++) {
    const len = Number((4.5 + Math.random() * 4.0).toFixed(1));
    npcs.push({
      species: ciscoSpecies,
      lengthInches: len,
      seed: Math.random() * 100,
      x: Math.max(20, Math.min(WORLD_WIDTH - 20, baseX + (i - 1) * 44)),
      y: Math.max(30, Math.min(currentFloorY - 32, baseY + (i - 1) * 18)),
      vx: (fromLeft ? 1 : -1) * ciscoSpecies.speed * (0.85 + Math.random() * 0.2),
      vy: (Math.random() - 0.5) * 0.3,
      facing: fromLeft ? 1 : -1,
      aiState: 'patrol',
      aiTimer: 0
    });
  }
}

function maintainTrophicForage() {
  if (!player) return;
  const pid = player.species.id;

  // Cap zooplankton to 1 background cluster once player > 12.0 in (except planktivores like Kokanee)
  if (player.lengthInches > 12.0 && pid !== 'kokanee_salmon') {
    let seenPlankton = 0;
    npcs = npcs.filter((n) => {
      if (n.species.id !== 'zooplankton') return true;
      seenPlankton++;
      return seenPlankton <= 1;
    });
  }

  if (currentLake.id === 'willard_bay') {
    while (countActiveSpecies('gizzard_shad') < 6) {
      const isJuvenile = Math.random() < 0.65;
      const shadLen = isJuvenile ? 2.5 + Math.random() * 3.0 : 6.0 + Math.random() * 4.0;
      spawnNpcById('gizzard_shad', Number(shadLen.toFixed(1)));
    }
    while (countActiveSpecies('fathead_minnow') < 4) {
      spawnNpcById('fathead_minnow', Number((2.0 + Math.random() * 1.5).toFixed(1)));
    }
    while (countActiveSpecies('bluegill') < 3) {
      spawnNpcById('bluegill', Number((3.0 + Math.random() * 3.0).toFixed(1)));
    }
    while (countActiveSpecies('black_crappie') < 3) {
      spawnNpcById('black_crappie', Number((4.0 + Math.random() * 3.5).toFixed(1)));
    }
    while (countActiveSpecies('yellow_perch') < 2) {
      spawnNpcById('yellow_perch', Number((4.0 + Math.random() * 3.5).toFixed(1)));
    }
    while (countActiveSpecies('common_carp') < 2) {
      spawnNpcById('common_carp', Number((4.5 + Math.random() * 3.5).toFixed(1)));
    }
    const activeApex = countActiveSpecies('walleye') + countActiveSpecies('wiper');
    const targetApex = level <= 1 ? 1 : 2;
    if (activeApex < targetApex) {
      spawnNpcById(countActiveSpecies('wiper') <= countActiveSpecies('walleye') ? 'wiper' : 'walleye');
    }
    return;
  }

  if (currentLake.id === 'flaming_gorge') {
    const isTinyForager = pid === 'utah_chub' || pid === 'kokanee_salmon';
    const isApex = pid === 'lake_trout';
    const gapeMax = player.lengthInches * (player.species.gapeRatio || 0.48) * 0.9;

    // Dense thermocline zooplankton blooms (35-105 ft) + midge hatches
    if (isTinyForager || isApex || player.lengthInches <= 12.0) {
      if (isTinyForager || player.lengthInches <= 12.0) {
        while (countActiveSpecies('zooplankton') < 8) {
          const thermoY = (0.175 + Math.random() * 0.35) * WORLD_HEIGHT;
          spawnNpcById('zooplankton', null, Math.min(currentFloorY - 40, thermoY));
        }
      }
      while (countActiveSpecies('midge_larvae') < 3) {
        spawnNpcById('midge_larvae');
      }
    }
    while (countActiveSpecies('redside_shiner') < 3) {
      spawnNpcById('redside_shiner', Number((2.2 + Math.random() * 1.8).toFixed(1)));
    }
    const fgMinnows = ['speckled_dace', 'longnose_dace', 'fathead_minnow'];
    const activeFgMinnows = fgMinnows.reduce((sum, id) => sum + countActiveSpecies(id), 0);
    for (let m = activeFgMinnows; m < 5; m++) {
      spawnNpcById(fgMinnows[m % fgMinnows.length], Number((2.2 + Math.random() * 1.6).toFixed(1)));
    }
    while (countActiveSpecies('mottled_sculpin') < 3) {
      spawnNpcById('mottled_sculpin', Number((2.5 + Math.random() * 1.8).toFixed(1)));
    }
    while (countActiveSpecies('mountain_whitefish') < 2) {
      const mwMax = isApex ? Math.min(10.0, gapeMax) : 6.0;
      const mwMin = Math.min(3.5, mwMax - 0.8);
      spawnNpcById('mountain_whitefish', Number((mwMin + Math.random() * Math.max(0.5, mwMax - mwMin)).toFixed(1)));
    }
    while (countActiveSpecies('utah_sucker') < 2) {
      const usMax = isApex ? Math.min(10.0, gapeMax) : 6.0;
      const usMin = Math.min(3.5, usMax - 0.8);
      spawnNpcById('utah_sucker', Number((usMin + Math.random() * Math.max(0.5, usMax - usMin)).toFixed(1)));
    }
    const targetCrayfish = isApex ? 4 : 3;
    while (countActiveSpecies('signal_crayfish') < targetCrayfish) {
      const crayMax = isApex ? Math.min(3.5, gapeMax / 1.55) : 3.0;
      const crayLen = isTinyForager
        ? 1.5 + Math.random() * 1.5
        : Math.max(1.8, crayMax - 1.2) + Math.random() * 1.2;
      spawnNpcById('signal_crayfish', Number(Math.min(crayMax, crayLen).toFixed(1)));
    }
    while (countActiveSpecies('utah_chub') < 4) {
      const chubMax = isApex ? Math.min(11.0, gapeMax) : 6.5;
      const chubMin = Math.min(3.5, chubMax - 1.0);
      const chubLen = chubMin + Math.random() * Math.max(0.5, chubMax - chubMin);
      spawnNpcById('utah_chub', Number(chubLen.toFixed(1)));
    }
    while (countActiveSpecies('yellow_perch') < 3) {
      const perchMax = isApex ? Math.min(9.5, gapeMax) : 6.0;
      const perchMin = Math.min(3.2, perchMax - 1.0);
      const perchLen = perchMin + Math.random() * Math.max(0.5, perchMax - perchMin);
      spawnNpcById('yellow_perch', Number(perchLen.toFixed(1)));
    }
    if (level >= 2 || player.lengthInches >= 10.0) {
      while (countActiveSpecies('kokanee_salmon') < 4) {
        const kokMax = isApex ? Math.min(13.0, gapeMax) : 7.5;
        const kokMin = Math.min(3.5, kokMax - 1.0);
        const kokLen = kokMin + Math.random() * Math.max(0.5, kokMax - kokMin);
        spawnNpcById('kokanee_salmon', Number(kokLen.toFixed(1)));
      }
    }
    if (level >= 3) {
      if (isApex) {
        while (countActiveSpecies('burbot') < 2) {
          spawnNpcById('burbot', Number((6.0 + Math.random() * 5.0).toFixed(1)));
        }
        while (countActiveSpecies('rainbow_trout') < 2) {
          spawnNpcById('rainbow_trout', Number((7.0 + Math.random() * 6.0).toFixed(1)));
        }
      } else if (countActiveSpecies('burbot') < 1) {
        spawnNpcById('burbot', Number((18.0 + Math.random() * 10.0).toFixed(1)));
      }
    }
    return;
  }

  if (currentLake.id === 'strawberry_reservoir') {
    if (pid === 'kokanee_salmon' || pid === 'redside_shiner' || player.lengthInches <= 12.0) {
      while (countActiveSpecies('zooplankton') < 8) {
        const thermoY = (0.21 + Math.random() * 0.42) * WORLD_HEIGHT;
        spawnNpcById('zooplankton', null, Math.min(currentFloorY - 40, thermoY));
      }
      while (countActiveSpecies('midge_larvae') < 3) {
        spawnNpcById('midge_larvae');
      }
    }
    while (countActiveSpecies('redside_shiner') < 5) {
      spawnNpcById('redside_shiner', Number((2.2 + Math.random() * 2.4).toFixed(1)));
    }
    while (countActiveSpecies('utah_sucker') < 3) {
      spawnNpcById('utah_sucker', Number((4.5 + Math.random() * 3.5).toFixed(1)));
    }
    while (countActiveSpecies('signal_crayfish') < 3) {
      spawnNpcById('signal_crayfish');
    }
    if (player.lengthInches >= 10.0) {
      while (countActiveSpecies('kokanee_salmon') < 4) {
        spawnNpcById('kokanee_salmon', Number((6.0 + Math.random() * 4.0).toFixed(1)));
      }
    }
    return;
  }

  if (currentLake.id === 'blackfoot_reservoir' || currentLake.id === 'snake_river') {
    while (countActiveSpecies('utah_chub') < 5) {
      spawnNpcById('utah_chub', Number((4.0 + Math.random() * 4.5).toFixed(1)));
    }
    while (countActiveSpecies('signal_crayfish') < 5) {
      spawnNpcById('signal_crayfish');
    }
    if (currentLake.id === 'snake_river') {
      while (countActiveSpecies('mottled_sculpin') < 4) {
        spawnNpcById('mottled_sculpin', Number((2.8 + Math.random() * 2.0).toFixed(1)));
      }
      const minnowIds = ['speckled_dace', 'longnose_dace', 'redside_shiner', 'fathead_minnow'];
      const activeMinnows = minnowIds.reduce((sum, id) => sum + countActiveSpecies(id), 0);
      for (let m = activeMinnows; m < 6; m++) {
        const pick = minnowIds[m % minnowIds.length];
        spawnNpcById(pick, Number((2.2 + Math.random() * 2.0).toFixed(1)));
      }
      while (countActiveSpecies('utah_sucker') < 3) {
        spawnNpcById('utah_sucker', Number((4.5 + Math.random() * 3.0).toFixed(1)));
      }
    }
    while (countActiveSpecies('common_carp') < 3) {
      spawnNpcById('common_carp', Number((4.0 + Math.random() * 4.0).toFixed(1)));
    }
    if (player.lengthInches >= 12.0) {
      while (countActiveSpecies('rainbow_trout') < 2) {
        spawnNpcById('rainbow_trout', Number((4.5 + Math.random() * 3.5).toFixed(1)));
      }
      if (currentLake.speciesIds.includes('rapala_lure') && countActiveSpecies('rapala_lure') < 1) {
        spawnNpcById('rapala_lure');
      }
    }
    return;
  }

  // Bear Lake pelagic forage for >= 7.5 in piscivores & benthic carnivores
  const isPiscivore = [
    'bear_lake_cutthroat',
    'yellowstone_cutthroat',
    'rainbow_trout',
    'lake_trout',
    'channel_catfish',
    'smallmouth_bass',
    'largemouth_bass',
    'white_sturgeon',
    'cutbow',
    'walleye'
  ].includes(pid);
  if (isPiscivore && player.lengthInches >= 7.5) {
    const gapeMax = player.lengthInches * (player.species.gapeRatio || 0.48) * 0.9;
    if (countActiveSpecies('bonneville_cisco') < 6) {
      if (player.lengthInches < 12.0) {
        for (let i = 0; i < 3; i++) {
          spawnNpcById('bonneville_cisco', Number((3.0 + Math.random() * 0.8).toFixed(1)));
        }
      } else {
        spawnCiscoSchool();
      }
    }
    if (pid === 'lake_trout' && player.lengthInches < 14.0) {
      while (countActiveSpecies('bear_lake_sculpin') < 3) {
        spawnNpcById('bear_lake_sculpin', Number((2.2 + Math.random() * Math.min(1.6, gapeMax / 1.45 - 2.2)).toFixed(1)));
      }
      while (countActiveSpecies('midge_larvae') < 3) {
        spawnNpcById('midge_larvae');
      }
    }
    while (countActiveSpecies('bonneville_whitefish') < 2) {
      const wfMax = Math.min(8.5, gapeMax);
      const wfMin = Math.min(4.0, wfMax - 0.8);
      spawnNpcById('bonneville_whitefish', Number((wfMin + Math.random() * Math.max(0.5, wfMax - wfMin)).toFixed(1)));
    }
    if (player.lengthInches >= 11.0 && countActiveSpecies('rapala_lure') < 1) {
      spawnNpcById('rapala_lure');
    }
  }
}

function getPredatorCapForLevel(lvl) {
  if (lvl <= 1) return 1;
  if (lvl === 2) return 2;
  return 4;
}

function getPredatorCooldownMs(lvl) {
  if (lvl <= 1) return 8000 + Math.random() * 2000;
  if (lvl === 2) return 5000 + Math.random() * 1000;
  return 1500 + Math.random() * 1000;
}

function isSurfaceBird(sp) {
  return sp.id === 'white_pelican' || sp.id === 'osprey';
}

function spawnReplacementNpc(expiredNpc) {
  const milestone = getActiveDepthMilestone();
  const allowed = getAllowedSpeciesForDepth(milestone.maxFeet);
  if (isEdiblePrey(expiredNpc)) {
    let preyPool = [
      'zooplankton',
      'midge_larvae',
      'bonneville_cisco',
      'bear_lake_sculpin',
      'mottled_sculpin',
      'utah_chub',
      'speckled_dace',
      'longnose_dace',
      'redside_shiner',
      'fathead_minnow',
      'utah_sucker',
      'signal_crayfish'
    ].filter((id) => allowed.has(id) && currentLake.speciesIds.includes(id));
    if (player && player.lengthInches > 12.0) {
      preyPool = preyPool.filter((id) => id !== 'zooplankton');
      if (currentLake.speciesIds.includes('bonneville_cisco') && countActiveSpecies('bonneville_cisco') < 8) {
        preyPool.push('bonneville_cisco', 'bonneville_cisco');
      }
      if (currentLake.speciesIds.includes('utah_chub') && countActiveSpecies('utah_chub') < 5) {
        preyPool.push('utah_chub', 'utah_chub');
      }
    }
    const fallbackId = currentLake.id === 'blackfoot_reservoir' ? 'utah_chub' : 'bonneville_cisco';
    const id = preyPool[Math.floor(Math.random() * preyPool.length)] || fallbackId;
    const nearY = Math.random() < 0.55 && player ? player.y : null;
    setTimeout(() => {
      if (state === 'playing') spawnNpcById(id, null, nearY);
    }, 1200 + Math.random() * 800);
  } else if (allowed.has(expiredNpc.species.id) && currentLake.speciesIds.includes(expiredNpc.species.id)) {
    const expId = expiredNpc.species.id;
    const delayMs = getPredatorCooldownMs(level);
    setTimeout(() => {
      if (state !== 'playing') return;
      if (isSurfaceBird(expiredNpc.species)) {
        const activeBirds = npcs.filter((n) => isSurfaceBird(n.species)).length;
        if (activeBirds < (level <= 1 ? 1 : 2)) spawnNpcById(expId);
      } else {
        const activePredators = npcs.filter(
          (n) => !isEdiblePrey(n) && !isSurfaceBird(n.species) && !n.species.isLure
        ).length;
        if (activePredators < getPredatorCapForLevel(level)) spawnNpcById(expId);
      }
    }, delayMs);
  }
}

function countActiveSpecies(id) {
  return npcs.filter((n) => n.species.id === id).length;
}

function showUnlockAlert(speciesId) {
  const unlockedSp = SPECIES_REGISTRY[speciesId];
  if (!unlockedSp) return;
  unlockBannerEl.textContent = `Unlocked: ${unlockedSp.name}! Keep growing or switch anytime`;
  unlockBannerEl.classList.remove('hidden');
  if (switchFishBtn) {
    switchFishBtn.textContent = `Play ${unlockedSp.name} ➔`;
    switchFishBtn.classList.remove('hidden');
  }
  flashFrames = 14;
  clearTimeout(unlockBannerTimer);
  unlockBannerTimer = setTimeout(() => {
    unlockBannerEl.classList.add('hidden');
  }, 4200);
}

function checkUnlockProgress() {
  if (!player) return;
  const nextUnlock = getNextUnlockForSpecies(player.species.id);
  if (nextUnlock) {
    if (player.lengthInches >= nextUnlock.unlockInches - 0.001) {
      if (unlockSpeciesForCurrentLake(nextUnlock.nextSpeciesId)) {
        showUnlockAlert(nextUnlock.nextSpeciesId);
      }
    }
    return;
  }

  // Final apex species trophy mastery celebration
  const trophyMax = player.species.trophyMaxInches || player.species.maxLengthInches;
  if (!player.trophyMastered && player.lengthInches >= trophyMax - 0.01) {
    player.trophyMastered = true;
    showFeedback(`Trophy Mastered! You reached ${formatLength(trophyMax)} as ${player.species.name}!`);
    flashFrames = 14;
  }
}

function checkLevelUp() {
  const milestone = getActiveDepthMilestone();
  if (player && milestone.index > player.depthMilestoneIndex) {
    player.depthMilestoneIndex = milestone.index;
    targetFloorY = Math.round(HEIGHT * milestone.floorScreens);
    showFeedback(`Grew to ${player.lengthInches.toFixed(1)} in — Deeper Water Unlocked (Down to ${milestone.maxFeet} ft)!`);
    if (milestone.maxFeet >= 110 && countActiveSpecies('lake_trout') < 1) {
      spawnNpcById('lake_trout', 22.0);
    }
  }

  checkUnlockProgress();

  const nextThreshold = getNextLevelThreshold(level);
  if (score >= nextThreshold) {
    level++;
    targetFloorY = Math.round(HEIGHT * getActiveDepthMilestone().floorScreens);
    showLevelBanner(level);

    const allowed = getAllowedSpeciesForDepth(milestone.maxFeet);
    if (level === 2) {
      if (allowed.has('lake_trout') && countActiveSpecies('lake_trout') < 2) spawnNpcById('lake_trout', 24.0);
      if (allowed.has('white_pelican') && countActiveSpecies('white_pelican') < 2) spawnNpcById('white_pelican');
      if (allowed.has('bear_lake_cutthroat') && countActiveSpecies('bear_lake_cutthroat') < 2) spawnNpcById('bear_lake_cutthroat');
      if (allowed.has('rainbow_trout') && countActiveSpecies('rainbow_trout') < 2) spawnNpcById('rainbow_trout');
      if (allowed.has('white_sturgeon') && countActiveSpecies('white_sturgeon') < 1) spawnNpcById('white_sturgeon');
      if (allowed.has('channel_catfish') && countActiveSpecies('channel_catfish') < 1) spawnNpcById('channel_catfish');
      if (allowed.has('walleye') && countActiveSpecies('walleye') < 1) spawnNpcById('walleye');
      if (allowed.has('wiper') && countActiveSpecies('wiper') < 1) spawnNpcById('wiper');
    } else if (level === 3) {
      if (allowed.has('downrigger_lure')) spawnNpcById('downrigger_lure');
      if (allowed.has('white_sturgeon') && countActiveSpecies('white_sturgeon') < 2) spawnNpcById('white_sturgeon');
      spawnNpcById('common_carp');
    } else {
      const hazards = ['lake_trout', 'white_pelican', 'downrigger_lure', 'bear_lake_cutthroat', 'rainbow_trout', 'white_sturgeon', 'channel_catfish', 'walleye', 'wiper'].filter((id) =>
        allowed.has(id)
      );
      const pick = hazards[Math.floor(Math.random() * hazards.length)];
      if (pick && (pick === 'downrigger_lure' || countActiveSpecies(pick) < 2)) {
        spawnNpcById(pick);
      }
    }
  }
}

function formatLength(inches) {
  if (inches >= 36) {
    const ft = Math.floor(inches / 12);
    const rem = Math.round(inches % 12);
    return `${ft} ft ${rem} in (${inches.toFixed(1)} in)`;
  }
  return `${inches.toFixed(1)} in`;
}

function updateHud() {
  if (!player) return;
  const milestone = getActiveDepthMilestone();
  hudZoneEl.textContent = milestone.label;
  const nextUnlock = getNextUnlockForSpecies(player.species.id);
  const unlockedSet = getUnlockedSet();
  if (nextUnlock && !unlockedSet.has(nextUnlock.nextSpeciesId)) {
    const nextName = SPECIES_REGISTRY[nextUnlock.nextSpeciesId]?.name || nextUnlock.nextSpeciesId;
    hudSizeEl.textContent = `Length: ${formatLength(player.lengthInches)} / ${nextUnlock.unlockInches.toFixed(1)} in (Next: ${nextName})`;
    switchFishBtn?.classList.add('hidden');
  } else {
    const weightLbs =
      (player.species.weightCoeff || 0.0004) *
      Math.pow(player.lengthInches, 3) *
      (player.girthScale || 1.0);
    const girthTag = player.girthScale > 1.04 ? ' (Trophy Girth!)' : '';
    hudSizeEl.textContent = `Length: ${formatLength(player.lengthInches)} • ${weightLbs.toFixed(2)} lbs${girthTag}`;
    if (nextUnlock && unlockedSet.has(nextUnlock.nextSpeciesId) && switchFishBtn) {
      const nextName = SPECIES_REGISTRY[nextUnlock.nextSpeciesId]?.name || nextUnlock.nextSpeciesId;
      switchFishBtn.textContent = `Play ${nextName} ➔`;
      switchFishBtn.classList.remove('hidden');
    } else {
      switchFishBtn?.classList.add('hidden');
    }
  }
  hudLevelEl.textContent = `LVL ${level}`;
  hudScoreEl.textContent = `${score} / ${getNextLevelThreshold(level)} PTS`;
  const pct = Math.max(0, Math.min(100, (stamina / maxStamina) * 100));
  staminaFillEl.style.width = `${pct}%`;
}

function endGame(title, reason) {
  state = 'gameover';
  gameoverTitleEl.textContent = title;
  const regNote = player.species.regulation ? ` (${player.species.regulation})` : '';
  gameoverSummaryEl.textContent = `${reason} Level Reached: ${level} | Final Points: ${score} | Final Size: ${formatLength(player.lengthInches)}${regNote}.`;
  gameoverOverlay.classList.remove('hidden');
  updateHud();
}

function getBiteRange() {
  return getEntityDisplayWidth(player, player.species) * 1.35 + 36;
}

function evaluateBiteOutcome(target) {
  const tid = target.species.id;
  const pid = player.species.id;

  // Trophic graduation: >12 in predators get zero energy from tiny zooplankton
  if (
    tid === 'zooplankton' &&
    player.lengthInches > 12.0 &&
    (pid === 'bear_lake_cutthroat' || pid === 'rainbow_trout' || pid === 'lake_trout')
  ) {
    return { status: 'tiny', reason: 'Too tiny — zero energy!' };
  }

  // Spiny / unpalatable spit-out checks
  if (tid === 'bear_lake_sculpin' || tid === 'mottled_sculpin') {
    if (
      pid === 'rainbow_trout' ||
      (pid === 'bonneville_whitefish' && target.lengthInches >= 1.5) ||
      ((pid === 'bear_lake_cutthroat' || pid === 'yellowstone_cutthroat') && player.lengthInches < 18.0)
    ) {
      return { status: 'spiny', reason: target.species.rejectReason || 'Spiny! Spit out!' };
    }
  }

  if (tid === 'signal_crayfish') {
    if (pid !== 'smallmouth_bass' && pid !== 'largemouth_bass' && player.lengthInches < 16.0) {
      return { status: 'spiny', reason: target.species.rejectReason || 'Sharp pincers! Spit out!' };
    }
  }

  if (
    tid === 'common_carp' &&
    target.lengthInches > 7.0 &&
    target.species.unpalatableTo?.includes(pid)
  ) {
    return { status: 'spiny', reason: target.species.rejectReason || 'Too muddy/bony! Spit out!' };
  }

  const effectiveMult = pid === 'smallmouth_bass' && tid === 'signal_crayfish' ? 1.0 : target.species.gapeMultiplier || 1.0;
  const gapeRatio = player.species.gapeRatio ?? (pid === 'largemouth_bass' ? 0.56 : 0.48);
  const effectiveLen = target.lengthInches * effectiveMult;
  if (effectiveLen > player.lengthInches * gapeRatio) {
    return { status: 'too_big', reason: `Too big! (${target.lengthInches} in)` };
  }

  if (player.species.diet.includes(tid)) {
    return { status: 'edible', reason: '' };
  }

  return { status: 'too_big', reason: `${target.species.name} is not in your diet!` };
}

function performEatStrike() {
  if (state !== 'playing' || !player || player.strikeCooldown > 0 || player.stunFrames > 0 || stamina < 6) return;
  player.strikeCooldown = 22;
  stamina -= 6;
  player.x = Math.max(30, Math.min(WORLD_WIDTH - 30, player.x + player.facing * 26));

  const biteRange = getBiteRange();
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
  if (closest.species.id === 'rapala_lure') {
    endGame(
      'Hooked!',
      'Hooked on a Rainbow-Pattern Rapala Crankbait! Watch for the diving lip, treble hooks, and stiff crankbait wobble.'
    );
    return;
  }

  const outcome = evaluateBiteOutcome(closest);
  if (outcome.status === 'edible') {
    const gain = closest.species.energyValue || 20;
    let starterPts =
      closest.species.id === 'bonneville_cisco' || closest.species.id === 'bear_lake_sculpin'
        ? 30
        : closest.species.points || 20;
    if (
      player.species.id === 'kokanee_salmon' &&
      (closest.species.id === 'zooplankton' || closest.species.id === 'midge_larvae')
    ) {
      starterPts = 30 + (level - 1) * 5;
    }
    if (player.schooling && closest.species.id === 'zooplankton') {
      starterPts = Math.round(starterPts * 1.25);
    }
    stamina = Math.min(maxStamina, stamina + gain);
    score += starterPts;

    const isStarterSculpin =
      player.species.id === 'mottled_sculpin' || player.species.id === 'bear_lake_sculpin';
    const isKokaneePlankton =
      player.species.id === 'kokanee_salmon' &&
      (closest.species.id === 'zooplankton' || closest.species.id === 'midge_larvae');
    const baseGrowth = isKokaneePlankton
      ? 0.4
      : closest.lengthInches >= 4.0
        ? Math.max(0.45, closest.lengthInches * 0.14)
        : isStarterSculpin
          ? Math.max(0.22, closest.lengthInches * 0.15)
          : Math.max(0.15, closest.lengthInches * 0.08);
    const unlockThreshold =
      getNextUnlockForSpecies(player.species.id)?.unlockInches || player.species.maxLengthInches;
    const trophyMax =
      player.species.trophyMaxInches || Math.round(player.species.maxLengthInches * 1.3);

    if (player.lengthInches >= unlockThreshold) {
      const postRate = player.species.id === 'white_sturgeon' ? 0.55 : 0.38;
      player.lengthInches = Math.min(
        trophyMax,
        Number((player.lengthInches + baseGrowth * postRate).toFixed(2))
      );
      const girthStart =
        player.species.girthStartInches ?? unlockThreshold + (trophyMax - unlockThreshold) * 0.3;
      const maxGirthBonus =
        player.species.id === 'white_sturgeon'
          ? 0.32
          : player.species.id === 'wiper'
            ? 0.34
            : 0.36;
      if (player.lengthInches > girthStart) {
        const t = Math.max(0, Math.min(1, (player.lengthInches - girthStart) / Math.max(1, trophyMax - girthStart)));
        player.girthScale = Number((1.0 + t * maxGirthBonus).toFixed(3));
      } else {
        player.girthScale = 1.0;
      }
    } else {
      player.lengthInches = Math.min(
        trophyMax,
        Number((player.lengthInches + baseGrowth).toFixed(2))
      );
    }

    npcs = npcs.filter((n) => n !== closest);
    spawnReplacementNpc(closest);
    checkLevelUp();
    showFeedback(`Swallowed ${closest.species.name} (${closest.lengthInches} in)! +${starterPts} PTS`);
  } else if (outcome.status === 'spiny') {
    stamina = Math.max(1, stamina - 15);
    score = Math.max(0, score - 5);
    player.stunFrames = 33;
    player.x = Math.max(30, Math.min(WORLD_WIDTH - 30, player.x - player.facing * 20));
    showFeedback(outcome.reason);
  } else if (outcome.status === 'tiny') {
    showFeedback(outcome.reason);
  } else {
    player.x = Math.max(30, Math.min(WORLD_WIDTH - 30, player.x - player.facing * 14));
    showFeedback(outcome.reason);
  }
}

function performChaseDisplay() {
  if (state !== 'playing' || !player || player.chaseCooldown > 0 || stamina < 10) return;
  player.chaseCooldown = 36;
  stamina -= 10;
  player.x = Math.max(30, Math.min(WORLD_WIDTH - 30, player.x + player.facing * 18));

  let scared = 0;
  for (const npc of npcs) {
    if (npc.species.role === 'hazard') continue;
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
  player.y = Math.min(WORLD_HEIGHT - 36, player.y + 220);
  showFeedback('Dove deep toward the lakebed!');
}

function canPredatorEatPlayer(npc) {
  if (npc.species.id === 'downrigger_lure' || npc.species.id === 'rapala_lure') {
    return false;
  }
  if (npc.species.id === 'white_pelican' || npc.species.id === 'osprey') {
    const minPrey = npc.species.minPreyInches || 6.5;
    const maxPrey = npc.species.maxPreyInches || 22.0;
    return player.y < 240 && player.lengthInches >= minPrey && player.lengthInches <= maxPrey;
  }
  if (!npc.species.diet.includes(player.species.id)) {
    return false;
  }
  if (
    (player.species.id === 'bear_lake_sculpin' || player.species.id === 'mottled_sculpin') &&
    player.lengthInches >= 3.8 &&
    (npc.species.id === 'bear_lake_cutthroat' ||
      npc.species.id === 'yellowstone_cutthroat' ||
      npc.species.id === 'rainbow_trout' ||
      npc.species.id === 'smallmouth_bass')
  ) {
    return false;
  }
  const playerMult =
    player.species.id === 'channel_catfish' && player.lengthInches >= 14.0
      ? 1.0
      : player.species.gapeMultiplier || 1.0;
  const effectivePlayerLen = player.lengthInches * playerMult;
  return effectivePlayerLen <= npc.lengthInches * 0.48;
}

const portraitQuery = window.matchMedia('(pointer: coarse) and (orientation: portrait)');

function tryLockLandscape() {
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
    screen.orientation?.lock?.('landscape').catch(() => {});
  }
}
window.addEventListener('pointerdown', tryLockLandscape, { once: true, passive: true });
window.addEventListener('touchstart', tryLockLandscape, { once: true, passive: true });

function update() {
  if (state !== 'playing' || !player || portraitQuery.matches) return;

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

  // Merge virtual touch joystick if active
  if (touchControls.enabled && (touchControls.vector.dx !== 0 || touchControls.vector.dy !== 0)) {
    dx = touchControls.vector.dx;
    dy = touchControls.vector.dy;
  }

  if (player.stunFrames > 0) {
    player.stunFrames--;
    dx = 0;
    dy = 0;
  }

  const speedRatio = Math.hypot(dx, dy);
  const moving = speedRatio > 0.05;
  const sprinting =
    moving &&
    (keys.has('ShiftLeft') || keys.has('ShiftRight') || touchControls.vector.sprinting) &&
    stamina > 2;

  // Baitfish mechanics: Cisco schooling & Sculpin benthic camouflage
  player.schooling =
    player.species.id === 'bonneville_cisco' &&
    npcs.some(
      (n) =>
        n.species.id === 'bonneville_cisco' &&
        Math.hypot(n.x - player.x, n.y - player.y) < 140
    );
  const speedMult = (sprinting ? 1.75 : 1.0) * (player.schooling ? 1.15 : 1.0);

  currentFloorY += (targetFloorY - currentFloorY) * 0.04;

  const currentDrift = currentLake.id === 'snake_river' ? -0.25 : 0;
  player.vx = dx * player.species.speed * speedMult + currentDrift;
  player.vy = dy * player.species.speed * speedMult;
  const floorCeiling = Math.min(currentFloorY, WORLD_HEIGHT - 44);
  const playerHalfH = getEntityDisplayHeight(player, player.species, assetLoader) * 0.5;
  player.x = Math.max(30, Math.min(WORLD_WIDTH - 30, player.x + player.vx));
  player.y = Math.max(30, Math.min(floorCeiling - Math.max(18, playerHalfH) - 4, player.y + player.vy));
  if (Math.abs(dx) > 0.05) player.facing = dx > 0 ? 1 : -1;

  player.camouflaged =
    (player.species.id === 'bear_lake_sculpin' || player.species.id === 'mottled_sculpin') &&
    Math.hypot(player.vx, player.vy) < 0.8 &&
    player.y >= currentFloorY - 80;

  if (player.strikeCooldown > 0) player.strikeCooldown--;
  if (player.chaseCooldown > 0) player.chaseCooldown--;
  if (player.diveCooldown > 0) player.diveCooldown--;

  const targetCamX = Math.max(0, Math.min(WORLD_WIDTH - WIDTH, player.x - WIDTH / 2));
  const maxCamY = Math.max(0, currentFloorY - HEIGHT);
  const targetCamY = Math.max(0, Math.min(maxCamY, player.y - HEIGHT / 2));
  cameraX += (targetCamX - cameraX) * 0.12;
  cameraY += (targetCamY - cameraY) * 0.12;

  const drainMult = player.schooling ? 0.65 : 1.0;
  if (sprinting) {
    stamina -= 0.14 * drainMult;
  } else if (!moving) {
    stamina = Math.min(maxStamina, stamina + 0.06);
  } else if (speedRatio < 0.45) {
    stamina = Math.min(maxStamina, stamina + 0.02);
  } else {
    stamina -= 0.014 * Math.min(1, speedRatio) * drainMult;
  }

  if (stamina <= 0) {
    endGame('Out of Stamina!', `You ran out of energy as ${player.species.name}.`);
    return;
  }

  forageTick++;
  if (forageTick % 90 === 0) {
    maintainTrophicForage();
  }

  const lungeLevelMult = 1 + (level - 1) * 0.06;

  for (let i = npcs.length - 1; i >= 0; i--) {
    const npc = npcs[i];
    const distToPlayer = Math.hypot(player.x - npc.x, player.y - npc.y);
    const predator = canPredatorEatPlayer(npc);

    // Caridoid backward tail-flip escape for Signal Crayfish
    if (npc.species.backwardEscape) {
      if (npc.aiState === 'tailflip') {
        npc.aiTimer--;
        if (npc.aiTimer <= 0) {
          npc.aiState = 'patrol';
          npc.vx = npc.facing * npc.species.speed;
        }
      } else {
        let nearestThreat = distToPlayer < 135 ? player : null;
        if (!nearestThreat) {
          for (const other of npcs) {
            if (other !== npc && other.lengthInches > npc.lengthInches * 1.4 && Math.hypot(other.x - npc.x, other.y - npc.y) < 135) {
              nearestThreat = other;
              break;
            }
          }
        }
        if (nearestThreat) {
          npc.aiState = 'tailflip';
          npc.aiTimer = 42;
          // Face toward the threat with pincers raised while propelling backward
          npc.facing = nearestThreat.x >= npc.x ? 1 : -1;
          npc.vx = -npc.facing * (npc.species.speed * 2.8);
        }
      }
    }

    const aggroRadius = player.camouflaged ? 85 : 220;
    if (npc.aiState === 'flee') {
      npc.aiTimer--;
      if (npc.aiTimer <= 0) npc.aiState = 'patrol';
    } else if (npc.aiState === 'cooldown') {
      npc.aiTimer--;
      if (npc.aiTimer <= 0) npc.aiState = 'patrol';
    } else if (predator && npc.aiState === 'patrol' && distToPlayer < aggroRadius) {
      npc.aiState = 'telegraph';
      npc.aiTimer = 30;
    } else if (npc.aiState === 'telegraph') {
      npc.aiTimer--;
      if (npc.aiTimer <= 0) {
        npc.aiState = 'lunge';
        npc.aiTimer = 26;
        const angle = Math.atan2(player.y - npc.y, player.x - npc.x);
        const lungeSpeed = npc.species.speed * 2.2 * lungeLevelMult;
        const newVx = Math.cos(angle) * lungeSpeed;
        const newFacing = newVx >= 0 ? 1 : -1;
        if (newFacing !== npc.facing && (npc.turnCooldown || 0) <= 0) {
          npc.facing = newFacing;
          npc.turnCooldown = 24;
        }
        npc.vx = newVx;
        npc.vy = Math.sin(angle) * lungeSpeed * 0.65;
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

    if (npc.turnCooldown > 0) npc.turnCooldown--;
    npc.x += npc.vx;
    npc.y += npc.vy;

    // Enforce strict NPC water-column zoning without vertical bounce strobing
    const visualFloor = Math.min(currentFloorY, WORLD_HEIGHT - 44);
    let minY;
    let maxY;
    if (npc.species.id === 'midge_larvae' || npc.species.id === 'signal_crayfish') {
      minY = visualFloor - 40;
      maxY = visualFloor - 18;
    } else {
      const drawH = getEntityDisplayHeight(npc, npc.species, assetLoader);
      const floorLimit = visualFloor - Math.max(24, drawH * 0.48);
      const depthRange = npc.species.preferredDepthRange;
      minY = depthRange ? depthRange[0] * WORLD_HEIGHT + 16 : 24;
      maxY = Math.min(floorLimit, depthRange ? depthRange[1] * WORLD_HEIGHT - 16 : floorLimit);
    }
    const safeMaxY = Math.max(minY + 4, maxY);
    if (npc.y < minY) {
      npc.y = minY;
      if (npc.vy < 0) npc.vy = 0;
    } else if (npc.y > safeMaxY) {
      npc.y = safeMaxY;
      if (npc.vy > 0) npc.vy = 0;
    }

    if (npc.x < -100 || npc.x > WORLD_WIDTH + 100) {
      npcs.splice(i, 1);
      spawnReplacementNpc(npc);
    }
  }

  updateHud();
}

const lakebedTileCache = new Map();

function getLakebedTile() {
  const theme = currentLake.substrateTheme || 'sandy_marl';
  const key = `${theme}_${currentLake.id}`;
  if (lakebedTileCache.has(key)) return lakebedTileCache.get(key);

  const tile = document.createElement('canvas');
  tile.width = 96;
  tile.height = 144;
  const tctx = tile.getContext('2d');
  tctx.imageSmoothingEnabled = false;

  if (theme === 'weed_mud') {
    for (let y = 0; y < tile.height; y += 3) {
      if (y < 12) tctx.fillStyle = '#364237';
      else if (y < 30) tctx.fillStyle = '#283129';
      else if (y < 66) tctx.fillStyle = '#1f2620';
      else tctx.fillStyle = '#141a15';
      tctx.fillRect(0, y, tile.width, 3);
    }
    for (let x = 0; x < tile.width; x += 12) {
      tctx.fillStyle = x % 24 === 0 ? '#4b5563' : '#374151';
      tctx.fillRect(x, 3 + ((x * 5) % 9), 6, 3);
    }
  } else if (theme === 'river_cobble') {
    for (let y = 0; y < tile.height; y += 3) {
      if (y < 18) tctx.fillStyle = '#475569';
      else if (y < 42) tctx.fillStyle = '#334155';
      else tctx.fillStyle = '#1e293b';
      tctx.fillRect(0, y, tile.width, 3);
    }
    for (let x = 0; x < tile.width; x += 24) {
      tctx.fillStyle = '#64748b';
      tctx.fillRect(x + 3, 0, 18, 12);
      tctx.fillStyle = '#94a3b8';
      tctx.fillRect(x + 6, 0, 12, 3);
    }
  } else if (theme === 'willard_mud') {
    for (let y = 0; y < tile.height; y += 3) {
      if (y < 12) tctx.fillStyle = '#5c5346';
      else if (y < 36) tctx.fillStyle = '#443c32';
      else tctx.fillStyle = '#29241d';
      tctx.fillRect(0, y, tile.width, 3);
    }
    for (let x = 0; x < tile.width; x += 24) {
      tctx.fillStyle = '#78716c';
      tctx.fillRect(x + 3, 0, 15, 9);
    }
  } else if (theme === 'red_canyon') {
    for (let y = 0; y < tile.height; y += 3) {
      if (y < 12) tctx.fillStyle = '#c2410c';
      else if (y < 27) tctx.fillStyle = '#9a3412';
      else if (y < 54) tctx.fillStyle = '#7c2d12';
      else tctx.fillStyle = '#431407';
      tctx.fillRect(0, y, tile.width, 3);
    }
    for (let x = 0; x < tile.width; x += 24) {
      tctx.fillStyle = '#ea580c';
      tctx.fillRect(x, 0, 15, 6);
      tctx.fillStyle = '#fb923c';
      tctx.fillRect(x + 3, 0, 9, 3);
      tctx.fillStyle = '#57534e';
      tctx.fillRect((x + 12) % tile.width, 12, 9, 6);
    }
  } else if (theme === 'mountain_meadow') {
    for (let y = 0; y < tile.height; y += 3) {
      if (y < 12) tctx.fillStyle = '#4b5548';
      else if (y < 36) tctx.fillStyle = '#333b30';
      else tctx.fillStyle = '#1f241d';
      tctx.fillRect(0, y, tile.width, 3);
    }
    for (let x = 0; x < tile.width; x += 15) {
      tctx.fillStyle = '#6b7280';
      tctx.fillRect(x + 3, 3, 9, 6);
      tctx.fillStyle = '#9ca3af';
      tctx.fillRect(x + 6, 3, 3, 3);
    }
  } else {
    for (let y = 0; y < tile.height; y += 3) {
      if (y < 12) tctx.fillStyle = '#c4b189';
      else if (y < 27) tctx.fillStyle = '#8c7755';
      else if (y < 66) tctx.fillStyle = '#5e4e36';
      else tctx.fillStyle = '#382e20';
      tctx.fillRect(0, y, tile.width, 3);
    }
    for (let x = 0; x < tile.width; x += 3) {
      const wave = Math.sin((x / tile.width) * Math.PI * 2);
      tctx.fillStyle = wave > 0.2 ? '#d4c4a1' : wave < -0.2 ? '#b09b72' : '#c4b189';
      tctx.fillRect(x, 0, 3, 6);
      if (wave > 0.4) tctx.fillRect(x, 6, 3, 3);
    }
    for (let x = 3; x < tile.width; x += 15) {
      tctx.fillStyle = '#f1ece1';
      tctx.fillRect(x, 3 + ((x * 3) % 9), 3, 3);
      tctx.fillStyle = '#786648';
      tctx.fillRect((x + 6) % tile.width, 15 + ((x * 5) % 12), 3, 3);
    }
  }

  lakebedTileCache.set(key, tile);
  return tile;
}

function drawBackground(timeMs = 0) {
  for (const zone of currentLake.depthZones) {
    const yStart = zone.minNorm * WORLD_HEIGHT;
    const yEnd = zone.maxNorm * WORLD_HEIGHT;
    const grad = ctx.createLinearGradient(0, yStart, 0, yEnd);
    grad.addColorStop(0, zone.tintTop);
    grad.addColorStop(1, zone.tintBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, yStart, WORLD_WIDTH, yEnd - yStart);
  }

  const lakebedTile = getLakebedTile();
  const subBottomColors = {
    weed_mud: '#141a15',
    river_cobble: '#1e293b',
    willard_mud: '#29241d',
    red_canyon: '#431407',
    mountain_meadow: '#1f241d'
  };
  const subBottomColor = subBottomColors[currentLake.substrateTheme] || '#382e20';

  const visualFloorY = Math.min(Math.round(currentFloorY), WORLD_HEIGHT - 44);

  // Pixel-art textured lakebed substrate from visualFloorY to bottom
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const startTileX = Math.floor(cameraX / lakebedTile.width) * lakebedTile.width;
  for (let x = startTileX; x < cameraX + WIDTH + lakebedTile.width; x += lakebedTile.width) {
    ctx.drawImage(lakebedTile, x, visualFloorY);
    if (visualFloorY + lakebedTile.height < WORLD_HEIGHT) {
      ctx.fillStyle = subBottomColor;
      ctx.fillRect(x, visualFloorY + lakebedTile.height, lakebedTile.width, WORLD_HEIGHT - visualFloorY);
    }
  }

  // Subtle swaying pixel-art pondweed shoots in shallow water or weed_mud / mountain_meadow lakes
  const milestone = getActiveDepthMilestone();
  const isWeedLake =
    currentLake.substrateTheme === 'weed_mud' || currentLake.substrateTheme === 'mountain_meadow';
  if (milestone.maxFeet <= 50 || isWeedLake) {
    ctx.fillStyle = isWeedLake ? '#166534' : '#15803d';
    const spacing = isWeedLake ? 66 : 108;
    const maxH = isWeedLake ? 54 : 27;
    for (let x = startTileX + 18; x < cameraX + WIDTH + 60; x += spacing) {
      const sway = Math.round(Math.sin(timeMs * 0.003 + x * 0.05) * 3);
      for (let h = 0; h < maxH; h += 3) {
        ctx.fillRect(x + (h > 12 ? sway : 0), visualFloorY - h - 3, 3, 3);
      }
    }
  }
  ctx.restore();

  // Subtle depth caption on the solid bottom substrate
  if (visualFloorY < WORLD_HEIGHT - 16) {
    const floorLabel =
      currentLake.substrateTheme === 'weed_mud'
        ? 'Weed & Basalt Lakebed'
        : currentLake.substrateTheme === 'red_canyon'
          ? 'Red-Rock Canyon Floor'
          : milestone.maxFeet >= 150
            ? 'Profundal / Abyssal Floor'
            : 'Sandy Lakebed';
    const nextText = milestone.next
      ? milestone.next.minInches
        ? ` • Grow to ${milestone.next.minInches} in to descend`
        : ` • Reach Level ${milestone.next.level} (${milestone.next.maxFeet} ft)`
      : '';
    const caption = `${floorLabel}: ${milestone.maxFeet} ft${nextText}`;
    ctx.fillStyle = 'rgba(241, 236, 225, 0.9)';
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(caption, cameraX + WIDTH / 2, visualFloorY + 32);
  }
}

function drawDepthGauge() {
  if (!player) return;
  const gaugeX = 14;
  const gaugeTop = 108;
  const gaugeH = Math.max(120, HEIGHT - 140);
  const milestone = getActiveDepthMilestone();
  const currentFeet = Math.round((player.y / Math.max(1, currentFloorY)) * milestone.maxFeet);

  ctx.save();
  ctx.fillStyle = 'rgba(5, 19, 31, 0.72)';
  ctx.strokeStyle = 'rgba(94, 234, 212, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(gaugeX, gaugeTop, 46, gaugeH, 10);
  ctx.fill();
  ctx.stroke();

  const rawMarkerY = gaugeTop + 10 + (player.y / Math.max(1, WORLD_HEIGHT)) * (gaugeH - 32);
  const markerY = Math.max(gaugeTop + 10, Math.min(gaugeTop + gaugeH - 22, rawMarkerY));
  ctx.fillStyle = '#5eead4';
  ctx.beginPath();
  ctx.arc(gaugeX + 23, markerY, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f0f9ff';
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${currentFeet} ft`, gaugeX + 23, markerY - 8);
  ctx.fillText(`${milestone.maxFeet} ft`, gaugeX + 23, gaugeTop + gaugeH - 6);
  ctx.restore();
}

function render(timeMs) {
  ctx.save();
  ctx.translate(-Math.round(cameraX), -Math.round(cameraY));
  drawBackground(timeMs);

  const biteRange = player ? getBiteRange() : 0;
  for (const npc of npcs) {
    if (player) {
      const dist = Math.hypot(npc.x - player.x, npc.y - player.y);
      const radius = Math.min(95, getEntityDisplayWidth(npc, npc.species) * 0.45 + 6);
      const edible = evaluateBiteOutcome(npc).status === 'edible';
      const lethal = !npc.species.isLure && canPredatorEatPlayer(npc);

      if (edible && dist < biteRange) {
        ctx.save();
        ctx.strokeStyle = 'rgba(94, 234, 212, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(npc.x, npc.y, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (lethal && dist < 260) {
        ctx.save();
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(npc.x, npc.y, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1.0;
    drawAnimatedEntity(ctx, npc, npc.species, assetLoader, timeMs);
  }

  if (player) {
    ctx.save();
    ctx.globalAlpha = player.camouflaged ? 0.88 : 1.0;
    drawAnimatedEntity(ctx, player, player.species, assetLoader, timeMs);
    ctx.restore();
  }
  ctx.restore();

  drawDepthGauge();

  if (flashFrames > 0) {
    flashFrames--;
    ctx.save();
    ctx.fillStyle = `rgba(251, 191, 36, ${flashFrames * 0.025})`;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.restore();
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
  else if (e.code === 'KeyM' && state === 'playing') openSpeciesMenu();
});

window.addEventListener('keyup', (e) => keys.delete(e.code));

restartBtn.addEventListener('click', () => {
  gameoverOverlay.classList.add('hidden');
  hudEl.classList.add('hidden');
  startOverlay.classList.remove('hidden');
  renderSpeciesCards();
  state = 'menu';
});

boot();
