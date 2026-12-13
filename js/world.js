import * as THREE from 'three';
import * as Track from './track.js';
import { getBiomeAtDistance } from './biomes.js';

const CHUNK_LENGTH = 120.0;
const CHUNK_STEP = 6.0;
const CHUNKS_AHEAD = 5;
const CHUNKS_BEHIND = 2;

function createAsphaltTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Asphalt base
  ctx.fillStyle = '#2c3138';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle asphalt grain noise
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 36 + Math.floor(Math.random() * 26);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Outer solid white edge lines
  ctx.fillStyle = '#e8edf2';
  ctx.fillRect(18, 0, 10, 512);
  ctx.fillRect(484, 0, 10, 512);

  // Center dashed yellow/white lane divider
  ctx.fillStyle = '#ffd54f';
  for (let y = 16; y < 512; y += 128) {
    ctx.fillRect(252, y, 8, 72);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

export class WorldManager {
  constructor(scene) {
    this.scene = scene;
    this.chunks = new Map();
    this.chunkColliders = new Map();
    this.asphaltTex = createAsphaltTexture();
    this.roadMat = new THREE.MeshStandardMaterial({
      map: this.asphaltTex,
      roughness: 0.85,
      metalness: 0.05,
    });
    this.shoulderMat = new THREE.MeshStandardMaterial({ color: 0x5d646b, roughness: 0.95 });
    this.groundMat = new THREE.MeshStandardMaterial({ color: 0x3b7a38, roughness: 0.98 });

    // Large ground plane that follows the player
    this.groundPlane = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), this.groundMat);
    this.groundPlane.rotation.x = -Math.PI / 2;
    this.groundPlane.position.y = -0.05;
    this.groundPlane.receiveShadow = true;
    this.scene.add(this.groundPlane);
  }

  update(playerZ, groundColor) {
    this.groundPlane.position.z = playerZ - 120;
    this.groundPlane.position.x = Track.getRoadCenterX(playerZ);
    this.groundMat.color.copy(groundColor);

    const curChunkIdx = Math.floor(-playerZ / CHUNK_LENGTH);
    const minIdx = curChunkIdx - CHUNKS_BEHIND;
    const maxIdx = curChunkIdx + CHUNKS_AHEAD;

    // Remove old chunks
    for (const [idx, group] of this.chunks.entries()) {
      if (idx < minIdx || idx > maxIdx) {
        this.scene.remove(group);
        this.chunks.delete(idx);
        this.chunkColliders.delete(idx);
      }
    }

    // Create new chunks
    for (let idx = minIdx; idx <= maxIdx; idx++) {
      if (!this.chunks.has(idx)) {
        const colliders = [];
        const chunk = this._buildChunk(idx, colliders);
        this.chunks.set(idx, chunk);
        this.chunkColliders.set(idx, colliders);
        this.scene.add(chunk);
      }
    }
  }

  getNearbyColliders(playerZ) {
    const curIdx = Math.floor(-playerZ / CHUNK_LENGTH);
    const out = [];
    for (let idx = curIdx - 1; idx <= curIdx + 1; idx++) {
      const list = this.chunkColliders.get(idx);
      if (list) out.push(...list);
    }
    return out;
  }

  _buildChunk(chunkIdx, colliders) {
    const group = new THREE.Group();
    const zStart = -chunkIdx * CHUNK_LENGTH; // e.g. 0
    const zEnd = zStart - CHUNK_LENGTH; // e.g. -120

    // 1. Road Ribbon Geometry
    const steps = Math.round(CHUNK_LENGTH / CHUNK_STEP);
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i <= steps; i++) {
      const z = zStart - i * CHUNK_STEP;
      const cx = Track.getRoadCenterX(z);
      const n = Track.getRoadNormal(z);
      const hw = Track.HALF_ROAD_WIDTH;

      const lx = cx - n.x * hw;
      const lz = z - n.z * hw;
      const rx = cx + n.x * hw;
      const rz = z + n.z * hw;

      positions.push(lx, 0.02, lz, rx, 0.02, rz);
      const vCoord = (-z) / 24.0;
      uvs.push(0, vCoord, 1, vCoord);

      if (i < steps) {
        const base = i * 2;
        indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      }
    }

    const roadGeo = new THREE.BufferGeometry();
    roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    roadGeo.setIndex(indices);
    roadGeo.computeVertexNormals();

    const roadMesh = new THREE.Mesh(roadGeo, this.roadMat);
    roadMesh.receiveShadow = true;
    group.add(roadMesh);

    // 2. Roadside Scenery Props (Trees, Cacti, Rocks, Alpine Pines)
    const distM = Math.max(0, -zStart);
    const biome = getBiomeAtDistance(distM);
    for (let i = 0; i < steps; i += 2) {
      const z = zStart - i * CHUNK_STEP;
      const cx = Track.getRoadCenterX(z);
      const n = Track.getRoadNormal(z);
      const seed = Math.abs(Math.sin(z * 12.9898) * 43758.5453) % 1.0;

      for (const side of [-1, 1]) {
        const sideSeed = (seed + (side > 0 ? 0.37 : 0.0)) % 1.0;
        const offset = 13.5 + sideSeed * 22.0;
        const px = cx + n.x * side * offset;
        const pz = z + n.z * side * offset;

        // Keep clear of gas stations & dealerships on right side
        if (side > 0 && this._isNearLandmark(z)) continue;

        const prop = this._createBiomeProp(biome.id, sideSeed);
        prop.position.set(px, 0, pz);
        group.add(prop);
        if (offset < 22.0) {
          colliders.push({ type: 'circle', x: px, z: pz, r: 1.05 * (0.85 + sideSeed * 0.65) });
        }
      }
    }

    // 3. Crosswalks in this chunk
    const minCw = Math.ceil((Track.CROSSWALK_START_Z - zStart) / Track.CROSSWALK_INTERVAL);
    const maxCw = Math.floor((Track.CROSSWALK_START_Z - zEnd) / Track.CROSSWALK_INTERVAL);
    for (let k = Math.max(0, minCw); k <= maxCw; k++) {
      const cwZ = Track.getCrosswalkZ(k);
      if (cwZ <= zStart && cwZ > zEnd) {
        group.add(this._buildCrosswalk(cwZ));
      }
    }

    // 4. Gas Stations in this chunk
    const minGas = Math.ceil((Track.START_LINE_Z - zStart) / Track.GAS_STATION_INTERVAL);
    const maxGas = Math.floor((Track.START_LINE_Z - zEnd) / Track.GAS_STATION_INTERVAL);
    for (let k = Math.max(1, minGas); k <= maxGas; k++) {
      const gZ = Track.getGasStationZ(k);
      if (gZ <= zStart && gZ > zEnd) {
        group.add(this._buildGasStation(gZ, colliders));
      }
    }

    // 5. Dealerships in this chunk
    const minDeal = Math.ceil((Track.DEALERSHIP_FIRST_Z - zStart) / Track.DEALERSHIP_INTERVAL);
    const maxDeal = Math.floor((Track.DEALERSHIP_FIRST_Z - zEnd) / Track.DEALERSHIP_INTERVAL);
    for (let k = Math.max(0, minDeal); k <= maxDeal; k++) {
      const dZ = Track.getDealershipZ(k);
      if (dZ <= zStart && dZ > zEnd) {
        group.add(this._buildDealership(dZ, colliders));
      }
    }

    // 5b. Repair Garages in this chunk
    const minGar = Math.ceil((Track.GARAGE_FIRST_Z - zStart) / Track.GARAGE_INTERVAL);
    const maxGar = Math.floor((Track.GARAGE_FIRST_Z - zEnd) / Track.GARAGE_INTERVAL);
    for (let k = Math.max(0, minGar); k <= maxGar; k++) {
      const grZ = Track.getGarageZ(k);
      if (grZ <= zStart && grZ > zEnd) {
        group.add(this._buildGarage(grZ, colliders));
      }
    }

    // 6. Blue Milestone Signs (every 500 m)
    const minMs = Math.ceil(-zStart / 500.0);
    const maxMs = Math.floor(-zEnd / 500.0);
    for (let k = Math.max(1, minMs); k <= maxMs; k++) {
      const mZ = -k * 500.0;
      if (mZ <= zStart && mZ > zEnd) {
        group.add(this._buildMilestoneSign(mZ, colliders));
      }
    }

    // 7. 3 km Biome Welcome Gantry Arches
    const minArch = Math.ceil(-zStart / 3000.0);
    const maxArch = Math.floor(-zEnd / 3000.0);
    for (let k = Math.max(1, minArch); k <= maxArch; k++) {
      const aZ = -k * 3000.0;
      if (aZ <= zStart && aZ > zEnd) {
        group.add(this._buildWelcomeArch(aZ, getBiomeAtDistance(k * 3000.0), colliders));
      }
    }

    // 8. Distant Alpine Mountain Peaks in Mountains Biome
    if (biome.id === 'mountains') {
      const cxMid = Track.getRoadCenterX(zStart - CHUNK_LENGTH * 0.5);
      for (const side of [-1, 1]) {
        const peak = new THREE.Mesh(
          new THREE.ConeGeometry(28 + (chunkIdx % 3) * 8, 46 + (chunkIdx % 2) * 14, 6),
          new THREE.MeshStandardMaterial({ color: 0x546e7a, roughness: 0.95 })
        );
        peak.position.set(cxMid + side * 95, 22, zStart - CHUNK_LENGTH * 0.5);
        const cap = new THREE.Mesh(
          new THREE.ConeGeometry(13 + (chunkIdx % 3) * 3.5, 20, 6),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 })
        );
        cap.position.y = 14;
        peak.add(cap);
        group.add(peak);
      }
    }

    return group;
  }

  _isNearLandmark(z) {
    const kGas = Math.round((Track.START_LINE_Z - z) / Track.GAS_STATION_INTERVAL);
    if (kGas >= 1 && Math.abs(z - Track.getGasStationZ(kGas)) < 34) return true;
    const kGar = Math.round((Track.GARAGE_FIRST_Z - z) / Track.GARAGE_INTERVAL);
    if (kGar >= 0 && Math.abs(z - Track.getGarageZ(kGar)) < 36) return true;
    const kDeal = Math.round((Track.DEALERSHIP_FIRST_Z - z) / Track.DEALERSHIP_INTERVAL);
    if (kDeal >= 0 && Math.abs(z - Track.getDealershipZ(kDeal)) < 38) return true;
    return false;
  }

  _createBiomeProp(biomeId, seed) {
    const g = new THREE.Group();
    const scale = 0.85 + seed * 0.65;

    if (biomeId === 'desert') {
      if (seed > 0.38) {
        // Saguaro Cactus
        const mat = new THREE.MeshStandardMaterial({ color: 0x2d5a27, roughness: 0.8 });
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 4.2 * scale, 10), mat);
        trunk.position.y = 2.1 * scale;
        trunk.castShadow = true;
        g.add(trunk);

        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 1.8 * scale, 8), mat);
        arm.position.set(0.7, 2.3 * scale, 0);
        arm.castShadow = true;
        g.add(arm);

        const joint = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.36, 0.36), mat);
        joint.position.set(0.35, 1.55 * scale, 0);
        g.add(joint);
      } else {
        // Red Sandstone Rock
        const rock = new THREE.Mesh(
          new THREE.DodecahedronGeometry(1.7 * scale, 0),
          new THREE.MeshStandardMaterial({ color: 0xa04a32, roughness: 0.92 })
        );
        rock.position.y = 0.9 * scale;
        rock.scale.set(1.3, 0.8, 1.1);
        rock.castShadow = true;
        g.add(rock);
      }
      return g;
    }

    if (biomeId === 'forest' || biomeId === 'mountains') {
      if (seed > 0.28) {
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.4, 2.2 * scale, 8),
          new THREE.MeshStandardMaterial({ color: 0x3e2723, roughness: 0.95 })
        );
        trunk.position.y = 1.1 * scale;
        trunk.castShadow = true;
        g.add(trunk);

        const pineCol = biomeId === 'mountains' ? 0x1b4332 : 0x1e5627;
        const pineMat = new THREE.MeshStandardMaterial({ color: pineCol, roughness: 0.85 });
        for (let tier = 0; tier < 3; tier++) {
          const cone = new THREE.Mesh(
            new THREE.ConeGeometry((2.1 - tier * 0.45) * scale, (2.6 - tier * 0.3) * scale, 9),
            pineMat
          );
          cone.position.y = (2.6 + tier * 1.45) * scale;
          cone.castShadow = true;
          g.add(cone);
        }

        if (biomeId === 'mountains') {
          const snow = new THREE.Mesh(
            new THREE.ConeGeometry(1.25 * scale, 1.4 * scale, 9),
            new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 })
          );
          snow.position.y = 5.9 * scale;
          g.add(snow);
        }
      } else {
        const rock = new THREE.Mesh(
          new THREE.DodecahedronGeometry(1.8 * scale, 0),
          new THREE.MeshStandardMaterial({ color: biomeId === 'mountains' ? 0x546e7a : 0x37474f, roughness: 0.9 })
        );
        rock.position.y = 0.95 * scale;
        rock.castShadow = true;
        g.add(rock);
      }
      return g;
    }

    // Meadows or Autumn deciduous tree
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.38, 2.4 * scale, 8),
      new THREE.MeshStandardMaterial({ color: 0x4e342e, roughness: 0.95 })
    );
    trunk.position.y = 1.2 * scale;
    trunk.castShadow = true;
    g.add(trunk);

    let leafCol = 0x2e7d32;
    if (biomeId === 'autumn') {
      leafCol = seed < 0.35 ? 0xc62828 : seed < 0.7 ? 0xef6c00 : 0xfbc02d;
    } else if (seed > 0.6) {
      leafCol = 0x388e3c;
    }
    const leafMat = new THREE.MeshStandardMaterial({ color: leafCol, roughness: 0.85 });
    for (const [ox, oy, oz, r] of [
      [0, 3.3, 0, 1.65],
      [-0.85, 2.9, 0.4, 1.2],
      [0.85, 2.95, -0.35, 1.25],
    ]) {
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(r * scale, 1), leafMat);
      crown.position.set(ox * scale, oy * scale, oz * scale);
      crown.castShadow = true;
      g.add(crown);
    }

    return g;
  }

  _buildCrosswalk(z) {
    const g = new THREE.Group();
    const cx = Track.getRoadCenterX(z);
    const n = Track.getRoadNormal(z);
    const angle = Math.atan2(n.z, n.x);
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (let sx = -6.0; sx <= 6.0; sx += 2.0) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 4.2), stripeMat);
      stripe.rotation.x = -Math.PI / 2;
      stripe.rotation.z = -angle;
      stripe.position.set(cx + n.x * sx, 0.04, z + n.z * sx);
      g.add(stripe);
    }
    return g;
  }

  _buildGasStation(z, colliders) {
    const g = new THREE.Group();
    const cx = Track.getRoadCenterX(z);
    const n = Track.getRoadNormal(z);
    const yaw = -Math.atan2(n.z, n.x);

    g.position.set(cx + n.x * 16.5, 0, z + n.z * 16.5);
    g.rotation.y = yaw;

    // Concrete apron
    const apron = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.08, 34),
      new THREE.MeshStandardMaterial({ color: 0x455a64, roughness: 0.9 })
    );
    apron.position.y = 0.02;
    apron.receiveShadow = true;
    g.add(apron);

    // Canopy roof
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(11, 0.55, 14),
      new THREE.MeshStandardMaterial({ color: 0x00c853, roughness: 0.35 })
    );
    canopy.position.set(0, 5.2, 0);
    canopy.castShadow = true;
    g.add(canopy);

    // Pillars & Fuel Pumps (solid colliders)
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0xeceff1, roughness: 0.4 });
    const pumpMat = new THREE.MeshStandardMaterial({ color: 0xd32f2f, roughness: 0.4 });
    for (const pz of [-4.5, 4.5]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5.2, 0.55), pillarMat);
      pillar.position.set(2.5, 2.6, pz);
      pillar.castShadow = true;
      g.add(pillar);
      colliders.push({ type: 'circle', x: cx + n.x * 19.0, z: z + n.z * 19.0 + pz, r: 0.65 });

      const pump = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.7, 0.7), pumpMat);
      pump.position.set(0.5, 0.85, pz);
      pump.castShadow = true;
      g.add(pump);
      colliders.push({ type: 'circle', x: cx + n.x * 17.0, z: z + n.z * 17.0 + pz, r: 0.75 });
    }

    return g;
  }

  _buildDealership(z, colliders) {
    const g = new THREE.Group();
    const cx = Track.getRoadCenterX(z);
    const n = Track.getRoadNormal(z);
    const yaw = -Math.atan2(n.z, n.x);

    g.position.set(cx + n.x * 18.0, 0, z + n.z * 18.0);
    g.rotation.y = yaw;

    // Showroom lot
    const lot = new THREE.Mesh(
      new THREE.BoxGeometry(18, 0.08, 38),
      new THREE.MeshStandardMaterial({ color: 0x37474f, roughness: 0.85 })
    );
    lot.position.y = 0.02;
    lot.receiveShadow = true;
    g.add(lot);

    // Glass Showroom Building
    const building = new THREE.Mesh(
      new THREE.BoxGeometry(10, 6.0, 18),
      new THREE.MeshPhysicalMaterial({ color: 0x1a2634, roughness: 0.15, metalness: 0.4 })
    );
    building.position.set(3.5, 3.0, 0);
    building.castShadow = true;
    g.add(building);
    colliders.push({ type: 'box', x: cx + n.x * 21.5, z: z + n.z * 21.5, hw: 5.0, hd: 9.0 });

    // Gold Dealership Sign Trim
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(10.4, 0.7, 18.4),
      new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.7, roughness: 0.2 })
    );
    sign.position.set(3.5, 6.2, 0);
    g.add(sign);

    return g;
  }

  _buildGarage(z, colliders) {
    const g = new THREE.Group();
    const cx = Track.getRoadCenterX(z);
    const n = Track.getRoadNormal(z);
    const yaw = -Math.atan2(n.z, n.x);

    g.position.set(cx + n.x * 17.5, 0, z + n.z * 17.5);
    g.rotation.y = yaw;

    // Concrete service apron
    const apron = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.08, 32),
      new THREE.MeshStandardMaterial({ color: 0x455a64, roughness: 0.9 })
    );
    apron.position.y = 0.02;
    apron.receiveShadow = true;
    g.add(apron);

    // Garage Building
    const bldg = new THREE.Mesh(
      new THREE.BoxGeometry(9.5, 5.2, 16),
      new THREE.MeshStandardMaterial({ color: 0x263238, roughness: 0.65 })
    );
    bldg.position.set(3.8, 2.6, 0);
    bldg.castShadow = true;
    g.add(bldg);
    colliders.push({ type: 'box', x: cx + n.x * 21.3, z: z + n.z * 21.3, hw: 4.8, hd: 8.0 });

    // Open Service Bay Frame (orange safety trim)
    const bay = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 3.6, 8.0),
      new THREE.MeshStandardMaterial({ color: 0x101418, roughness: 0.9 })
    );
    bay.position.set(-0.9, 1.8, 0);
    g.add(bay);

    const roofSign = new THREE.Mesh(
      new THREE.BoxGeometry(9.9, 0.75, 16.4),
      new THREE.MeshStandardMaterial({ color: 0xff6d00, roughness: 0.35 })
    );
    roofSign.position.set(3.8, 5.4, 0);
    g.add(roofSign);

    return g;
  }

  _buildMilestoneSign(z, colliders) {
    const g = new THREE.Group();
    const cx = Track.getRoadCenterX(z);
    const n = Track.getRoadNormal(z);
    const sx = cx + n.x * (Track.HALF_ROAD_WIDTH + 2.0);
    const sz = z + n.z * (Track.HALF_ROAD_WIDTH + 2.0);
    g.position.set(sx, 0, sz);
    colliders.push({ type: 'circle', x: sx, z: sz, r: 0.45 });

    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 2.8, 8),
      new THREE.MeshStandardMaterial({ color: 0xcfd8dc, metalness: 0.5 })
    );
    post.position.y = 1.4;
    g.add(post);

    const board = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 1.0, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x1e88e5, roughness: 0.3 })
    );
    board.position.y = 2.6;
    board.castShadow = true;
    g.add(board);
    return g;
  }

  _buildWelcomeArch(z, biome, colliders) {
    const g = new THREE.Group();
    const cx = Track.getRoadCenterX(z);
    const n = Track.getRoadNormal(z);
    const t = Track.getRoadTangent(z);
    g.position.set(cx, 0, z);
    g.rotation.y = Math.atan2(-t.x, -t.z);

    const col = new THREE.Color(biome.accent || '#00e5ff');
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x263238, metalness: 0.5, roughness: 0.4 });
    const bannerMat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.25, roughness: 0.3 });

    for (const sx of [-Track.HALF_ROAD_WIDTH - 1.0, Track.HALF_ROAD_WIDTH + 1.0]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.8, 7.2, 0.8), pillarMat);
      post.position.set(sx, 3.6, 0);
      post.castShadow = true;
      g.add(post);
      colliders.push({ type: 'circle', x: cx + n.x * sx, z: z + n.z * sx, r: 0.65 });
    }

    const beam = new THREE.Mesh(new THREE.BoxGeometry(Track.ROAD_WIDTH + 3.2, 1.5, 1.0), bannerMat);
    beam.position.set(0, 6.9, 0);
    beam.castShadow = true;
    g.add(beam);
    return g;
  }
}
