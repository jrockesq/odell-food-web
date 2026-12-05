export const LAKE_REGISTRY = {
  bear_lake: {
    id: 'bear_lake',
    name: 'Bear Lake (UT / ID)',
    subtitle: 'Turquoise limestone-rich alpine lake with 4 endemic fish species',
    worldWidth: 2400,
    worldHeight: 1800,
    maxDepthFeet: 200,
    fullDepthScreens: 1.85,
    levelThresholds: [0, 100, 260, 480],
    levelStepAfter4: 250,
    stages: [
      {
        level: 1,
        floorScreens: 0.5,
        maxFeet: 45,
        label: 'Littoral Cobble & Shallows',
        allowedSpecies: ['zooplankton', 'midge_larvae', 'bonneville_cisco', 'bonneville_whitefish', 'common_carp', 'rainbow_trout', 'bear_lake_cutthroat', 'white_pelican']
      },
      {
        level: 2,
        floorScreens: 0.8,
        maxFeet: 90,
        label: 'Upper Pelagic Slope',
        allowedSpecies: ['zooplankton', 'midge_larvae', 'bonneville_cisco', 'bonneville_whitefish', 'common_carp', 'rainbow_trout', 'bear_lake_cutthroat', 'white_pelican']
      },
      {
        level: 3,
        floorScreens: 1.15,
        maxFeet: 135,
        label: 'Thermocline & Mid-Lake',
        maxPredatorInches: 20,
        allowedSpecies: ['zooplankton', 'midge_larvae', 'bonneville_cisco', 'bonneville_whitefish', 'common_carp', 'rainbow_trout', 'bear_lake_cutthroat', 'downrigger_lure', 'lake_trout', 'white_pelican']
      },
      {
        level: 4,
        floorScreens: 1.85,
        maxFeet: 200,
        label: 'Profundal & Abyssal Cobble',
        maxPredatorInches: 32,
        allowedSpecies: ['zooplankton', 'midge_larvae', 'bonneville_cisco', 'bonneville_whitefish', 'bear_lake_sculpin', 'common_carp', 'rainbow_trout', 'bear_lake_cutthroat', 'downrigger_lure', 'lake_trout', 'white_pelican']
      }
    ],
    levelSubtitles: {
      1: 'Calm Shallows — Few Predators',
      2: 'Pelican Dives & Second Lake Trout',
      3: 'Downrigger Trolling & Invasive Carp',
      4: 'Apex Gauntlet — High Predator Density'
    },
    backgrounds: {
      skyline: 'assets/backgrounds/bear_lake_skyline.png',
      midwater: 'assets/backgrounds/bear_lake_midwater.png',
      lakebed: 'assets/backgrounds/bear_lake_lakebed.png'
    },
    depthZones: [
      {
        id: 'surface',
        name: 'Littoral Shallows (0–40 ft)',
        minNorm: 0.0,
        maxNorm: 0.2,
        tintTop: '#38bdf8',
        tintBottom: '#14b8a6'
      },
      {
        id: 'littoral',
        name: 'Upper Pelagic (40–90 ft)',
        minNorm: 0.2,
        maxNorm: 0.45,
        tintTop: '#14b8a6',
        tintBottom: '#0d9488'
      },
      {
        id: 'pelagic',
        name: 'Lower Pelagic / Thermocline (90–140 ft)',
        minNorm: 0.45,
        maxNorm: 0.7,
        tintTop: '#0d9488',
        tintBottom: '#0f4c6c'
      },
      {
        id: 'profundal',
        name: 'Profundal & Abyssal Cobble (140–200 ft)',
        minNorm: 0.7,
        maxNorm: 1.0,
        tintTop: '#0f4c6c',
        tintBottom: '#072236'
      }
    ],
    speciesIds: [
      'bear_lake_cutthroat',
      'lake_trout',
      'bonneville_cisco',
      'bonneville_whitefish',
      'bear_lake_sculpin',
      'rainbow_trout',
      'common_carp',
      'zooplankton',
      'midge_larvae',
      'white_pelican',
      'downrigger_lure'
    ]
  }
};

export function getLakes() {
  return Object.values(LAKE_REGISTRY);
}
