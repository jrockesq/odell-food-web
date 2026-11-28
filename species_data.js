export const DEPTH_ZONES = [
  {
    id: 'surface',
    name: 'Surface / Littoral',
    yStart: 0,
    yEnd: 240,
    colorTop: '#2b8cbe',
    colorBottom: '#1c6b96'
  },
  {
    id: 'midwater',
    name: 'Mid-Water / Pelagic',
    yStart: 240,
    yEnd: 520,
    colorTop: '#1c6b96',
    colorBottom: '#104366'
  },
  {
    id: 'benthic',
    name: 'Deep / Benthic',
    yStart: 520,
    yEnd: 768,
    colorTop: '#104366',
    colorBottom: '#082338'
  }
];

export const PLAYABLE_SPECIES = [
  {
    id: 'cutthroat',
    name: 'Bonneville Cutthroat Trout',
    preferredZone: 'surface',
    speed: 4.4,
    size: 28,
    color: '#d97736',
    accent: '#ef4444',
    diet: ['mayfly', 'zooplankton', 'sculpin_juvenile'],
    predators: ['pelican', 'lake_trout'],
    description: 'Agile native trout that hunts insects and small fish near the surface and mid-water.'
  },
  {
    id: 'whitefish',
    name: 'Mountain Whitefish',
    preferredZone: 'midwater',
    speed: 3.9,
    size: 26,
    color: '#94a3b8',
    accent: '#e2e8f0',
    diet: ['zooplankton', 'caddisfly', 'mayfly'],
    predators: ['lake_trout', 'pelican'],
    description: 'Streamlined mid-water feeder that grazes on drifting invertebrates and larvae.'
  },
  {
    id: 'sculpin',
    name: 'Mottled Sculpin',
    preferredZone: 'benthic',
    speed: 3.3,
    size: 22,
    color: '#786248',
    accent: '#a88b68',
    diet: ['caddisfly', 'amphipod'],
    predators: ['lake_trout', 'cutthroat_adult'],
    description: 'Bottom-dwelling ambush fish that hides among cobble and hunts benthic invertebrates.'
  }
];

export const ENCOUNTER_ENTITIES = [
  {
    id: 'mayfly',
    name: 'Mayfly Nymph',
    role: 'prey',
    zone: 'surface',
    size: 11,
    speed: 1.3,
    color: '#fde047',
    energyGain: 18,
    points: 20
  },
  {
    id: 'zooplankton',
    name: 'Zooplankton Swarm',
    role: 'prey',
    zone: 'midwater',
    size: 12,
    speed: 1.0,
    color: '#a7f3d0',
    energyGain: 15,
    points: 15
  },
  {
    id: 'caddisfly',
    name: 'Caddisfly Larva',
    role: 'prey',
    zone: 'benthic',
    size: 11,
    speed: 0.9,
    color: '#fdba74',
    energyGain: 20,
    points: 25
  },
  {
    id: 'amphipod',
    name: 'Benthic Amphipod',
    role: 'prey',
    zone: 'benthic',
    size: 10,
    speed: 1.1,
    color: '#fca5a5',
    energyGain: 16,
    points: 20
  },
  {
    id: 'sculpin_juvenile',
    name: 'Juvenile Sculpin',
    role: 'prey',
    zone: 'benthic',
    size: 14,
    speed: 1.6,
    color: '#a88b68',
    energyGain: 26,
    points: 35
  },
  {
    id: 'lake_trout',
    name: 'Large Lake Trout',
    role: 'predator',
    zone: 'midwater',
    size: 42,
    speed: 2.3,
    color: '#475569',
    energyGain: 0,
    points: 0
  },
  {
    id: 'pelican',
    name: 'White Pelican (Diving)',
    role: 'predator',
    zone: 'surface',
    size: 38,
    speed: 2.1,
    color: '#f8fafc',
    energyGain: 0,
    points: 0
  }
];
