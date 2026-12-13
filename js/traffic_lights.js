import * as THREE from 'three';
import * as Track from './track.js';

const CYCLE_SEC = 14.0;
const RED_END = 5.0;
const YELLOW_END = 6.8;

function buildTrafficLightMesh() {
  const g = new THREE.Group();

  const poleMat = new THREE.MeshStandardMaterial({ color: 0x37474f, metalness: 0.6, roughness: 0.35 });
  const boxMat = new THREE.MeshStandardMaterial({ color: 0x15191e, roughness: 0.5 });

  // Vertical pole on right shoulder
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 6.2, 10), poleMat);
  pole.position.y = 3.1;
  pole.castShadow = true;
  g.add(pole);

  // Cantilever arm extending over the highway
  const arm = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.22, 0.22), poleMat);
  arm.position.set(-3.2, 5.9, 0);
  arm.castShadow = true;
  g.add(arm);

  // Signal housing
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.35, 0.65), boxMat);
  housing.position.set(-5.2, 5.3, 0);
  housing.castShadow = true;
  g.add(housing);

  const lensGeo = new THREE.CircleGeometry(0.27, 16);
  const redMat = new THREE.MeshBasicMaterial({ color: 0x3a0000 });
  const yellowMat = new THREE.MeshBasicMaterial({ color: 0x3a2e00 });
  const greenMat = new THREE.MeshBasicMaterial({ color: 0x003a14 });

  const redLens = new THREE.Mesh(lensGeo, redMat);
  redLens.position.set(-5.2, 5.98, 0.34);
  const yellowLens = new THREE.Mesh(lensGeo, yellowMat);
  yellowLens.position.set(-5.2, 5.3, 0.34);
  const greenLens = new THREE.Mesh(lensGeo, greenMat);
  greenLens.position.set(-5.2, 4.62, 0.34);

  g.add(redLens, yellowLens, greenLens);
  return { group: g, redMat, yellowMat, greenMat };
}

export class TrafficLightManager {
  constructor(scene) {
    this.scene = scene;
    this.lights = new Map(); // crosswalkIdx -> { z, meshData }
    this.ticketedCrosswalks = new Set();
    this.time = 0;
  }

  getPhaseAt(crosswalkIdx, isRaceActive) {
    if (isRaceActive) return 'green';
    const offset = (crosswalkIdx * 4.7) % CYCLE_SEC;
    const t = (this.time + offset) % CYCLE_SEC;
    if (t < RED_END) return 'red';
    if (t < YELLOW_END) return 'yellow';
    return 'green';
  }

  update(dt, player, hud, sound, isRaceActive) {
    this.time += dt;

    const kMin = Math.max(0, Math.floor((Track.CROSSWALK_START_Z - (player.z + 40)) / Track.CROSSWALK_INTERVAL));
    const kMax = Math.max(0, Math.ceil((Track.CROSSWALK_START_Z - (player.z - 260)) / Track.CROSSWALK_INTERVAL));

    // Remove distant lights
    for (const [idx, item] of this.lights.entries()) {
      if (idx < kMin - 1 || idx > kMax + 1) {
        this.scene.remove(item.meshData.group);
        this.lights.delete(idx);
      }
    }

    // Spawn & update nearby lights
    let closestAhead = null;
    let closestDist = 9999;

    for (let k = kMin; k <= kMax; k++) {
      const z = Track.getCrosswalkZ(k);
      if (!this.lights.has(k)) {
        const meshData = buildTrafficLightMesh();
        const cx = Track.getRoadCenterX(z);
        const n = Track.getRoadNormal(z);
        const t = Track.getRoadTangent(z);
        meshData.group.position.set(cx + n.x * (Track.HALF_ROAD_WIDTH + 1.4), 0, z + n.z * (Track.HALF_ROAD_WIDTH + 1.4));
        meshData.group.rotation.y = Math.atan2(-t.x, -t.z);
        this.scene.add(meshData.group);
        this.lights.set(k, { idx: k, z, meshData });
      }

      const item = this.lights.get(k);
      const phase = this.getPhaseAt(k, isRaceActive);
      item.meshData.redMat.color.setHex(phase === 'red' ? 0xff1744 : 0x330505);
      item.meshData.yellowMat.color.setHex(phase === 'yellow' ? 0xffd600 : 0x332800);
      item.meshData.greenMat.color.setHex(phase === 'green' ? 0x00e676 : 0x053314);

      const distAhead = player.z - z;
      if (distAhead > -2 && distAhead < 65 && distAhead < closestDist) {
        closestDist = distAhead;
        closestAhead = { idx: k, z, phase, dist: distAhead };
      }

      // Red light violation check when crossing line at speed
      if (!isRaceActive && !player.isBeingTowed && !player.isBusted && player.graceTimer <= 0) {
        if (phase === 'red' && Math.abs(player.z - z) < 2.2 && Math.abs(player.speed) > 12 && !this.ticketedCrosswalks.has(k)) {
          this.ticketedCrosswalks.add(k);
          const fine = Math.min(player.wallet, 50);
          player.wallet = Math.max(0, player.wallet - fine);
          sound.playBeep(440, 0.25);
          hud.showToast(`🔴 RAN RED LIGHT! -$${fine} Ticket`, 2.5);
        }
      }
    }

    return closestAhead;
  }

  shouldTrafficStop(z, isRaceActive) {
    if (isRaceActive) return false;
    for (const [idx, item] of this.lights.entries()) {
      const dist = z - item.z;
      if (dist > 3.5 && dist < 34.0) {
        const phase = this.getPhaseAt(idx, isRaceActive);
        if (phase === 'red' || phase === 'yellow') return true;
      }
    }
    return false;
  }
}
