export const LAKE_REGISTRY = {
  bear_lake: {
    id: 'bear_lake',
    name: 'Bear Lake (UT / ID)',
    subtitle: 'Turquoise limestone-rich alpine lake with 4 endemic fish species',
    worldWidth: 2400,
    worldHeight: 1800,
    maxDepthFeet: 150,
    levelThresholds: [0, 100, 260, 480],
    levelStepAfter4: 250,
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
        name: 'Surface / Sunlit',
        yStart: 0,
        yEnd: 380,
        tintTop: '#38bdf8',
        tintBottom: '#14b8a6'
      },
      {
        id: 'littoral',
        name: 'Littoral / Shallows',
        yStart: 380,
        yEnd: 820,
        tintTop: '#14b8a6',
        tintBottom: '#0d9488'
      },
      {
        id: 'pelagic',
        name: 'Pelagic / Open Turquoise',
        yStart: 820,
        yEnd: 1320,
        tintTop: '#0d9488',
        tintBottom: '#0f4c6c'
      },
      {
        id: 'profundal',
        name: 'Profundal & Abyssal Cobble',
        yStart: 1320,
        yEnd: 1800,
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
