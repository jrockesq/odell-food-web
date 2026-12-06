export const LAKE_REGISTRY = {
  bear_lake: {
    id: 'bear_lake',
    name: 'Bear Lake (ID/UT — Deep 200 ft Tectonic Lake)',
    subtitle: 'Turquoise limestone-rich alpine lake with 4 endemic fish species',
    unlockStorageKey: 'odell_bear_lake_unlocks_v2',
    starterIds: ['bear_lake_sculpin', 'bear_lake_whitefish'],
    unlockChain: {
      bear_lake_sculpin: { nextSpeciesId: 'bonneville_cisco', unlockInches: 6.0 },
      bonneville_cisco: { nextSpeciesId: 'bonneville_whitefish', unlockInches: 9.5 },
      bonneville_whitefish: { nextSpeciesId: 'rainbow_trout', unlockInches: 14.0 },
      rainbow_trout: { nextSpeciesId: 'bear_lake_cutthroat', unlockInches: 18.0 },
      bear_lake_cutthroat: { nextSpeciesId: 'lake_trout', unlockInches: 22.0 }
    },
    substrateTheme: 'sandy_marl',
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
        allowedSpecies: ['zooplankton', 'midge_larvae', 'bonneville_cisco', 'bonneville_whitefish', 'bear_lake_whitefish', 'common_carp', 'rainbow_trout', 'bear_lake_cutthroat', 'white_pelican']
      },
      {
        level: 3,
        floorScreens: 1.15,
        maxFeet: 135,
        label: 'Thermocline & Mid-Lake',
        maxPredatorInches: 20,
        allowedSpecies: ['zooplankton', 'midge_larvae', 'bonneville_cisco', 'bonneville_whitefish', 'bear_lake_whitefish', 'common_carp', 'rainbow_trout', 'bear_lake_cutthroat', 'downrigger_lure', 'rapala_lure', 'lake_trout', 'white_pelican']
      },
      {
        level: 4,
        floorScreens: 1.85,
        maxFeet: 200,
        label: 'Profundal & Abyssal Cobble',
        maxPredatorInches: 32,
        allowedSpecies: ['zooplankton', 'midge_larvae', 'bonneville_cisco', 'bonneville_whitefish', 'bear_lake_whitefish', 'bear_lake_sculpin', 'common_carp', 'rainbow_trout', 'bear_lake_cutthroat', 'downrigger_lure', 'rapala_lure', 'lake_trout', 'white_pelican']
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
      'bear_lake_whitefish',
      'bear_lake_sculpin',
      'rainbow_trout',
      'common_carp',
      'zooplankton',
      'midge_larvae',
      'white_pelican',
      'downrigger_lure',
      'rapala_lure'
    ]
  },
  blackfoot_reservoir: {
    id: 'blackfoot_reservoir',
    name: 'Blackfoot Reservoir (ID — Shallow 40 ft Weed & Rock Basin)',
    subtitle: 'Warm productive weedbeds, rocky points, signal crayfish, and bass',
    unlockStorageKey: 'odell_blackfoot_unlocks_v1',
    starterIds: ['utah_chub', 'yellow_perch'],
    unlockChain: {
      utah_chub: { nextSpeciesId: 'smallmouth_bass', unlockInches: 8.0 },
      smallmouth_bass: { nextSpeciesId: 'rainbow_trout', unlockInches: 13.5 },
      rainbow_trout: { nextSpeciesId: 'yellowstone_cutthroat', unlockInches: 17.5 },
      yellowstone_cutthroat: { nextSpeciesId: 'largemouth_bass', unlockInches: 21.0 }
    },
    substrateTheme: 'weed_mud',
    worldWidth: 2400,
    worldHeight: 768,
    maxDepthFeet: 40,
    fullDepthScreens: 0.9,
    levelThresholds: [0, 100, 260, 480],
    levelStepAfter4: 250,
    stages: [
      {
        level: 1,
        floorScreens: 0.65,
        maxFeet: 12,
        label: 'Shoreline Weedbeds (0–12 ft)',
        allowedSpecies: ['zooplankton', 'midge_larvae', 'utah_chub', 'yellow_perch', 'utah_sucker', 'signal_crayfish', 'common_carp', 'osprey']
      },
      {
        level: 2,
        floorScreens: 0.78,
        maxFeet: 18,
        label: 'Macrophyte Flats (0–18 ft)',
        allowedSpecies: ['zooplankton', 'midge_larvae', 'utah_chub', 'yellow_perch', 'utah_sucker', 'signal_crayfish', 'common_carp', 'smallmouth_bass', 'rainbow_trout', 'rapala_lure', 'osprey']
      },
      {
        level: 3,
        floorScreens: 0.88,
        maxFeet: 22,
        label: 'Main Basin (0–22 ft)',
        maxPredatorInches: 18,
        allowedSpecies: ['zooplankton', 'midge_larvae', 'utah_chub', 'yellow_perch', 'utah_sucker', 'signal_crayfish', 'common_carp', 'smallmouth_bass', 'rainbow_trout', 'yellowstone_cutthroat', 'rapala_lure', 'osprey']
      },
      {
        level: 4,
        floorScreens: 0.9,
        maxFeet: 40,
        label: 'Dam / Old River Channel (0–40 ft)',
        maxPredatorInches: 24,
        allowedSpecies: ['zooplankton', 'midge_larvae', 'utah_chub', 'yellow_perch', 'utah_sucker', 'signal_crayfish', 'common_carp', 'smallmouth_bass', 'rainbow_trout', 'yellowstone_cutthroat', 'rapala_lure', 'osprey']
      }
    ],
    backgrounds: {
      skyline: 'assets/backgrounds/bear_lake_skyline.png',
      midwater: 'assets/backgrounds/bear_lake_midwater.png',
      lakebed: 'assets/backgrounds/bear_lake_lakebed.png'
    },
    depthZones: [
      {
        id: 'surface',
        name: 'Shoreline Weedbeds (0–14 ft)',
        minNorm: 0.0,
        maxNorm: 0.35,
        tintTop: '#2dd4bf',
        tintBottom: '#0f766e'
      },
      {
        id: 'littoral',
        name: 'Macrophyte Flats (14–24 ft)',
        minNorm: 0.35,
        maxNorm: 0.65,
        tintTop: '#0f766e',
        tintBottom: '#115e59'
      },
      {
        id: 'pelagic',
        name: 'Rocky Points (24–32 ft)',
        minNorm: 0.65,
        maxNorm: 0.85,
        tintTop: '#115e59',
        tintBottom: '#134e4a'
      },
      {
        id: 'profundal',
        name: 'Main Reservoir Channel (32–40 ft)',
        minNorm: 0.85,
        maxNorm: 1.0,
        tintTop: '#134e4a',
        tintBottom: '#042f2e'
      }
    ],
    speciesIds: [
      'utah_chub',
      'smallmouth_bass',
      'rainbow_trout',
      'yellowstone_cutthroat',
      'yellow_perch',
      'utah_sucker',
      'common_carp',
      'zooplankton',
      'midge_larvae',
      'signal_crayfish',
      'osprey',
      'rapala_lure'
    ]
  },
  snake_river: {
    id: 'snake_river',
    name: 'Snake River — American Falls / Massacre Rocks',
    subtitle: '35 ft Basalt Boulders, River Current & White Sturgeon',
    unlockStorageKey: 'odell_snake_river_unlocks_v3',
    starterIds: ['mottled_sculpin'],
    unlockChain: {
      mottled_sculpin: { nextSpeciesId: 'utah_chub', unlockInches: 5.5 },
      utah_chub: { nextSpeciesId: 'smallmouth_bass', unlockInches: 8.5 },
      smallmouth_bass: { nextSpeciesId: 'channel_catfish', unlockInches: 13.0 },
      channel_catfish: { nextSpeciesId: 'rainbow_trout', unlockInches: 16.5 },
      rainbow_trout: { nextSpeciesId: 'cutbow', unlockInches: 18.0 },
      cutbow: { nextSpeciesId: 'white_sturgeon', unlockInches: 22.0 }
    },
    substrateTheme: 'river_cobble',
    worldWidth: 2400,
    worldHeight: 768,
    maxDepthFeet: 35,
    fullDepthScreens: 0.9,
    levelThresholds: [0, 100, 260, 480],
    levelStepAfter4: 250,
    stages: [
      {
        level: 1,
        floorScreens: 0.62,
        maxFeet: 12,
        label: 'Slackwater Eddies (0–12 ft)',
        allowedSpecies: ['zooplankton', 'midge_larvae', 'mottled_sculpin', 'utah_chub', 'speckled_dace', 'longnose_dace', 'redside_shiner', 'fathead_minnow', 'utah_sucker', 'signal_crayfish', 'smallmouth_bass', 'channel_catfish', 'rainbow_trout', 'osprey', 'white_pelican']
      },
      {
        level: 2,
        floorScreens: 0.75,
        maxFeet: 20,
        label: 'Riffle & Boulder Seams (0–20 ft)',
        allowedSpecies: ['zooplankton', 'midge_larvae', 'mottled_sculpin', 'utah_chub', 'speckled_dace', 'longnose_dace', 'redside_shiner', 'fathead_minnow', 'utah_sucker', 'signal_crayfish', 'common_carp', 'smallmouth_bass', 'channel_catfish', 'rainbow_trout', 'cutbow', 'white_sturgeon', 'rapala_lure', 'osprey', 'white_pelican']
      },
      {
        level: 3,
        floorScreens: 0.85,
        maxFeet: 28,
        label: 'Main Current Channel (0–28 ft)',
        maxPredatorInches: 24,
        allowedSpecies: ['zooplankton', 'midge_larvae', 'mottled_sculpin', 'utah_chub', 'speckled_dace', 'longnose_dace', 'redside_shiner', 'fathead_minnow', 'utah_sucker', 'signal_crayfish', 'common_carp', 'smallmouth_bass', 'channel_catfish', 'rainbow_trout', 'cutbow', 'white_sturgeon', 'rapala_lure', 'osprey', 'white_pelican']
      },
      {
        level: 4,
        floorScreens: 0.9,
        maxFeet: 35,
        label: 'Deep Sturgeon Hole (0–35 ft)',
        maxPredatorInches: 60,
        allowedSpecies: ['zooplankton', 'midge_larvae', 'mottled_sculpin', 'utah_chub', 'speckled_dace', 'longnose_dace', 'redside_shiner', 'fathead_minnow', 'utah_sucker', 'signal_crayfish', 'common_carp', 'smallmouth_bass', 'channel_catfish', 'rainbow_trout', 'cutbow', 'white_sturgeon', 'rapala_lure', 'osprey', 'white_pelican']
      }
    ],
    backgrounds: {
      skyline: 'assets/backgrounds/bear_lake_skyline.png',
      midwater: 'assets/backgrounds/bear_lake_midwater.png',
      lakebed: 'assets/backgrounds/bear_lake_lakebed.png'
    },
    depthZones: [
      { id: 'surface', name: 'Slackwater Eddies (0–12 ft)', minNorm: 0.0, maxNorm: 0.35, tintTop: '#22d3ee', tintBottom: '#0e7490' },
      { id: 'littoral', name: 'Riffle & Boulder Seams (12–20 ft)', minNorm: 0.35, maxNorm: 0.65, tintTop: '#0e7490', tintBottom: '#155e75' },
      { id: 'pelagic', name: 'Main Current Channel (20–28 ft)', minNorm: 0.65, maxNorm: 0.85, tintTop: '#155e75', tintBottom: '#164e63' },
      { id: 'profundal', name: 'Deep Sturgeon Hole (28–35 ft)', minNorm: 0.85, maxNorm: 1.0, tintTop: '#164e63', tintBottom: '#083344' }
    ],
    speciesIds: [
      'mottled_sculpin',
      'utah_chub',
      'speckled_dace',
      'longnose_dace',
      'redside_shiner',
      'fathead_minnow',
      'utah_sucker',
      'smallmouth_bass',
      'channel_catfish',
      'rainbow_trout',
      'cutbow',
      'white_sturgeon',
      'common_carp',
      'zooplankton',
      'midge_larvae',
      'signal_crayfish',
      'rapala_lure',
      'osprey',
      'white_pelican'
    ]
  },
  willard_bay: {
    id: 'willard_bay',
    name: 'Willard Bay (Utah — Shallow 16 ft Diked Freshwater Bay)',
    subtitle: 'Warm Great Salt Lake shoreline reservoir with gizzard shad, panfish, catfish, walleye & wipers',
    unlockStorageKey: 'odell_willard_bay_unlocks_v2',
    starterIds: ['bluegill'],
    playableIds: ['bluegill', 'black_crappie', 'yellow_perch', 'channel_catfish', 'walleye', 'wiper'],
    unlockChain: {
      bluegill: { nextSpeciesId: 'black_crappie', unlockInches: 6.5 },
      black_crappie: { nextSpeciesId: 'yellow_perch', unlockInches: 9.5 },
      yellow_perch: { nextSpeciesId: 'channel_catfish', unlockInches: 11.0 },
      channel_catfish: { nextSpeciesId: 'walleye', unlockInches: 17.5 },
      walleye: { nextSpeciesId: 'wiper', unlockInches: 21.0 }
    },
    substrateTheme: 'willard_mud',
    worldWidth: 2400,
    worldHeight: 768,
    maxDepthFeet: 16,
    fullDepthScreens: 0.88,
    levelThresholds: [0, 100, 260, 480],
    levelStepAfter4: 250,
    stages: [
      {
        level: 1,
        floorScreens: 0.6,
        maxFeet: 6,
        label: 'Riprap Dike & Shallows (0–6 ft)',
        allowedSpecies: ['zooplankton', 'midge_larvae', 'fathead_minnow', 'gizzard_shad', 'bluegill', 'black_crappie', 'yellow_perch', 'walleye', 'wiper', 'common_carp', 'osprey', 'white_pelican']
      },
      {
        level: 2,
        floorScreens: 0.76,
        maxFeet: 12,
        label: 'Open Mud Flats (0–12 ft)',
        allowedSpecies: ['zooplankton', 'midge_larvae', 'fathead_minnow', 'gizzard_shad', 'bluegill', 'black_crappie', 'yellow_perch', 'channel_catfish', 'walleye', 'wiper', 'common_carp', 'rapala_lure', 'osprey', 'white_pelican']
      },
      {
        level: 3,
        floorScreens: 0.88,
        maxFeet: 16,
        label: 'Deep Dredge Channels (0–16 ft)',
        allowedSpecies: ['zooplankton', 'midge_larvae', 'fathead_minnow', 'gizzard_shad', 'bluegill', 'black_crappie', 'yellow_perch', 'channel_catfish', 'walleye', 'wiper', 'common_carp', 'rapala_lure', 'osprey', 'white_pelican']
      }
    ],
    backgrounds: {
      skyline: 'assets/backgrounds/bear_lake_skyline.png',
      midwater: 'assets/backgrounds/bear_lake_midwater.png',
      lakebed: 'assets/backgrounds/bear_lake_lakebed.png'
    },
    depthZones: [
      { id: 'surface', name: 'Riprap Dike & Shallows (0–6 ft)', minNorm: 0.0, maxNorm: 0.38, tintTop: '#4d7c0f', tintBottom: '#3f6212' },
      { id: 'littoral', name: 'Open Mud Flats (6–12 ft)', minNorm: 0.38, maxNorm: 0.75, tintTop: '#3f6212', tintBottom: '#365314' },
      { id: 'profundal', name: 'Deep Dredge Channels (12–16 ft)', minNorm: 0.75, maxNorm: 1.0, tintTop: '#365314', tintBottom: '#1a2e05' }
    ],
    speciesIds: [
      'bluegill',
      'black_crappie',
      'yellow_perch',
      'channel_catfish',
      'walleye',
      'wiper',
      'gizzard_shad',
      'fathead_minnow',
      'common_carp',
      'zooplankton',
      'midge_larvae',
      'rapala_lure',
      'osprey',
      'white_pelican'
    ]
  },
  flaming_gorge: {
    id: 'flaming_gorge',
    name: 'Flaming Gorge Reservoir (UT/WY — Deep 200 ft Red-Rock Canyon)',
    subtitle: 'Deep sandstone canyon reservoir with kokanee schools, trophy Mackinaw & burbot',
    unlockStorageKey: 'odell_flaming_gorge_unlocks_v2',
    starterIds: ['utah_chub'],
    playableIds: ['utah_chub', 'mottled_sculpin', 'yellow_perch', 'mountain_whitefish', 'smallmouth_bass', 'kokanee_salmon', 'rainbow_trout', 'burbot', 'lake_trout'],
    unlockChain: {
      utah_chub: { nextSpeciesId: 'mottled_sculpin', unlockInches: 7.5 },
      mottled_sculpin: { nextSpeciesId: 'yellow_perch', unlockInches: 4.5 },
      yellow_perch: { nextSpeciesId: 'mountain_whitefish', unlockInches: 8.5 },
      mountain_whitefish: { nextSpeciesId: 'smallmouth_bass', unlockInches: 12.5 },
      smallmouth_bass: { nextSpeciesId: 'kokanee_salmon', unlockInches: 14.5 },
      kokanee_salmon: { nextSpeciesId: 'rainbow_trout', unlockInches: 16.0 },
      rainbow_trout: { nextSpeciesId: 'burbot', unlockInches: 20.0 },
      burbot: { nextSpeciesId: 'lake_trout', unlockInches: 24.0 }
    },
    substrateTheme: 'red_canyon',
    worldWidth: 2400,
    worldHeight: 1800,
    maxDepthFeet: 200,
    fullDepthScreens: 1.85,
    levelThresholds: [0, 100, 240, 420],
    levelStepAfter4: 220,
    stages: [
      {
        level: 1,
        floorScreens: 0.52,
        maxFeet: 40,
        label: 'Red-Rock Cobble Points (0–40 ft)',
        allowedSpecies: ['zooplankton', 'midge_larvae', 'redside_shiner', 'speckled_dace', 'longnose_dace', 'fathead_minnow', 'mottled_sculpin', 'utah_chub', 'utah_sucker', 'mountain_whitefish', 'signal_crayfish', 'smallmouth_bass', 'yellow_perch', 'osprey', 'white_pelican']
      },
      {
        level: 2,
        floorScreens: 1.0,
        maxFeet: 100,
        label: 'Open Canyon Pelagic Zone (0–100 ft)',
        allowedSpecies: ['zooplankton', 'midge_larvae', 'redside_shiner', 'speckled_dace', 'longnose_dace', 'fathead_minnow', 'mottled_sculpin', 'utah_chub', 'utah_sucker', 'mountain_whitefish', 'signal_crayfish', 'smallmouth_bass', 'yellow_perch', 'kokanee_salmon', 'rainbow_trout', 'downrigger_lure', 'osprey', 'white_pelican']
      },
      {
        level: 3,
        floorScreens: 1.85,
        maxFeet: 200,
        label: 'Deep Dam & Canyon Abyss (0–200 ft)',
        allowedSpecies: ['zooplankton', 'midge_larvae', 'redside_shiner', 'speckled_dace', 'longnose_dace', 'fathead_minnow', 'mottled_sculpin', 'utah_chub', 'utah_sucker', 'mountain_whitefish', 'signal_crayfish', 'smallmouth_bass', 'yellow_perch', 'kokanee_salmon', 'rainbow_trout', 'burbot', 'lake_trout', 'downrigger_lure', 'osprey', 'white_pelican']
      }
    ],
    backgrounds: {
      skyline: 'assets/backgrounds/bear_lake_skyline.png',
      midwater: 'assets/backgrounds/bear_lake_midwater.png',
      lakebed: 'assets/backgrounds/bear_lake_lakebed.png'
    },
    depthZones: [
      { id: 'surface', name: 'Red-Rock Cobble Points (0–35 ft)', minNorm: 0.0, maxNorm: 0.25, tintTop: '#0284c7', tintBottom: '#0369a1' },
      { id: 'littoral', name: 'Open Canyon Pelagic Zone (35–100 ft)', minNorm: 0.25, maxNorm: 0.6, tintTop: '#0369a1', tintBottom: '#075985' },
      { id: 'profundal', name: 'Deep Dam & Canyon Abyss (100–200 ft)', minNorm: 0.6, maxNorm: 1.0, tintTop: '#075985', tintBottom: '#082f49' }
    ],
    speciesIds: [
      'utah_chub',
      'smallmouth_bass',
      'kokanee_salmon',
      'rainbow_trout',
      'lake_trout',
      'burbot',
      'yellow_perch',
      'redside_shiner',
      'speckled_dace',
      'longnose_dace',
      'fathead_minnow',
      'mottled_sculpin',
      'mountain_whitefish',
      'utah_sucker',
      'signal_crayfish',
      'zooplankton',
      'midge_larvae',
      'downrigger_lure',
      'osprey',
      'white_pelican'
    ]
  },
  strawberry_reservoir: {
    id: 'strawberry_reservoir',
    name: 'Strawberry Reservoir (Utah — High-Mountain 95 ft Trout Basin)',
    subtitle: 'Productive 7,600 ft alpine reservoir famous for trophy Cutbow & Bear Lake/Bonneville Cutthroat',
    unlockStorageKey: 'odell_strawberry_unlocks_v1',
    starterIds: ['redside_shiner'],
    playableIds: ['redside_shiner', 'kokanee_salmon', 'rainbow_trout', 'cutbow', 'bonneville_cutthroat'],
    unlockChain: {
      redside_shiner: { nextSpeciesId: 'kokanee_salmon', unlockInches: 5.0 },
      kokanee_salmon: { nextSpeciesId: 'rainbow_trout', unlockInches: 13.5 },
      rainbow_trout: { nextSpeciesId: 'cutbow', unlockInches: 17.5 },
      cutbow: { nextSpeciesId: 'bonneville_cutthroat', unlockInches: 21.0 }
    },
    substrateTheme: 'mountain_meadow',
    worldWidth: 2400,
    worldHeight: 1000,
    maxDepthFeet: 95,
    fullDepthScreens: 1.3,
    levelThresholds: [0, 100, 260, 480],
    levelStepAfter4: 250,
    stages: [
      {
        level: 1,
        floorScreens: 0.55,
        maxFeet: 25,
        label: 'Submerged Sage & Weed Shallows (0–25 ft)',
        allowedSpecies: ['zooplankton', 'midge_larvae', 'redside_shiner', 'utah_sucker', 'signal_crayfish', 'osprey', 'white_pelican']
      },
      {
        level: 2,
        floorScreens: 0.9,
        maxFeet: 55,
        label: 'Open Reservoir Basin (0–55 ft)',
        allowedSpecies: ['zooplankton', 'midge_larvae', 'redside_shiner', 'utah_sucker', 'signal_crayfish', 'kokanee_salmon', 'rainbow_trout', 'rapala_lure', 'osprey', 'white_pelican']
      },
      {
        level: 3,
        floorScreens: 1.3,
        maxFeet: 95,
        label: 'Old Strawberry Channel (0–95 ft)',
        allowedSpecies: ['zooplankton', 'midge_larvae', 'redside_shiner', 'utah_sucker', 'signal_crayfish', 'kokanee_salmon', 'rainbow_trout', 'cutbow', 'bonneville_cutthroat', 'downrigger_lure', 'rapala_lure', 'osprey', 'white_pelican']
      }
    ],
    backgrounds: {
      skyline: 'assets/backgrounds/bear_lake_skyline.png',
      midwater: 'assets/backgrounds/bear_lake_midwater.png',
      lakebed: 'assets/backgrounds/bear_lake_lakebed.png'
    },
    depthZones: [
      { id: 'surface', name: 'Submerged Sage & Weed Shallows (0–25 ft)', minNorm: 0.0, maxNorm: 0.3, tintTop: '#0ea5e9', tintBottom: '#0d9488' },
      { id: 'littoral', name: 'Open Reservoir Basin (25–55 ft)', minNorm: 0.3, maxNorm: 0.65, tintTop: '#0d9488', tintBottom: '#0f766e' },
      { id: 'profundal', name: 'Old Strawberry Channel (55–95 ft)', minNorm: 0.65, maxNorm: 1.0, tintTop: '#0f766e', tintBottom: '#115e59' }
    ],
    speciesIds: [
      'redside_shiner',
      'kokanee_salmon',
      'rainbow_trout',
      'cutbow',
      'bonneville_cutthroat',
      'utah_sucker',
      'signal_crayfish',
      'midge_larvae',
      'zooplankton',
      'downrigger_lure',
      'rapala_lure',
      'osprey',
      'white_pelican'
    ]
  }
};

export function getLakes() {
  return Object.values(LAKE_REGISTRY);
}
