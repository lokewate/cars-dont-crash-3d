import * as THREE from 'three';

export const BIOME_INTERVAL = 3000.0; // Every 3 km

export const BIOMES = [
  {
    id: 'meadows',
    name: 'Sunny Meadows',
    icon: '🌱',
    subtitle: 'Rolling Green Pastures & Wildflowers',
    sky: 0x7ec8f8,
    fog: 0xa8dcf8,
    ground: 0x3b7a38,
    asphalt: 0x2a2f36,
    accent: '#81c784',
  },
  {
    id: 'forest',
    name: 'Pinewood Forest',
    icon: '🌲',
    subtitle: 'Dense Conifer Canopy & Deep Moss',
    sky: 0x5c9ead,
    fog: 0x7ab2b8,
    ground: 0x264e2b,
    asphalt: 0x24282e,
    accent: '#4caf50',
  },
  {
    id: 'desert',
    name: 'Sunset Desert',
    icon: '🏜️',
    subtitle: 'Golden Dunes & Red Sandstone Mesas',
    sky: 0xf4a261,
    fog: 0xf6bd85,
    ground: 0xc88d4f,
    asphalt: 0x3a322d,
    accent: '#ffb74d',
  },
  {
    id: 'mountains',
    name: 'Alpine Mountains',
    icon: '🏔️',
    subtitle: 'Crisp Snow Peaks & Granite Crags',
    sky: 0x90caf9,
    fog: 0xc5e1f5,
    ground: 0x607d8b,
    asphalt: 0x2b3138,
    accent: '#90caf9',
  },
  {
    id: 'autumn',
    name: 'Golden Autumn',
    icon: '🍂',
    subtitle: 'Crimson Maples & Crisp Fall Air',
    sky: 0xe69f66,
    fog: 0xf2c29b,
    ground: 0x78562b,
    asphalt: 0x2e2b29,
    accent: '#ff8a65',
  },
];

export function getBiomeIndex(distanceMeters) {
  return Math.max(0, Math.floor(distanceMeters / BIOME_INTERVAL));
}

export function getBiomeAtDistance(distanceMeters) {
  const idx = getBiomeIndex(distanceMeters) % BIOMES.length;
  return BIOMES[idx];
}

export function getBlendedBiomeColors(distanceMeters) {
  const idx = Math.max(0, Math.floor(distanceMeters / BIOME_INTERVAL));
  const nextIdx = idx + 1;
  const local = (Math.max(0, distanceMeters) % BIOME_INTERVAL) / BIOME_INTERVAL;
  const blendStart = 0.85;
  const t = local > blendStart ? (local - blendStart) / (1.0 - blendStart) : 0.0;

  const cur = BIOMES[idx % BIOMES.length];
  const nxt = BIOMES[nextIdx % BIOMES.length];

  return {
    sky: new THREE.Color(cur.sky).lerp(new THREE.Color(nxt.sky), t),
    fog: new THREE.Color(cur.fog).lerp(new THREE.Color(nxt.fog), t),
    ground: new THREE.Color(cur.ground).lerp(new THREE.Color(nxt.ground), t),
  };
}
