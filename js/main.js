import * as THREE from 'three';
import * as Track from './track.js';
import { getBiomeAtDistance, getBiomeIndex, getBlendedBiomeColors } from './biomes.js';
import { getVehicleById, buildVehicleMesh } from './vehicles.js';
import { WorldManager } from './world.js?v=3';
import { TrafficManager } from './traffic.js?v=3';
import { PedestrianManager } from './pedestrians.js?v=3';
import { SoundEngine } from './audio.js?v=3';
import { RaceManager } from './race.js?v=3';
import { TaxiManager } from './taxi.js?v=3';
import { TrafficLightManager } from './traffic_lights.js?v=1';
import { HudController } from './hud.js?v=3';

const SAVE_KEY_PREFIX = 'cars_dont_crash_3d_save_';
let currentAccount = 'Nevantha';
let knownAccounts = ['Nevantha'];

// Three.js Setup
const canvas = document.getElementById('game-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x7ec8f8);
scene.fog = new THREE.FogExp2(0xa8dcf8, 0.0042);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.2, 650);

// Lighting
const hemiLight = new THREE.HemisphereLight(0xdff4ff, 0x3b5e38, 0.85);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff7e6, 1.85);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 5;
sunLight.shadow.camera.far = 180;
sunLight.shadow.camera.left = -55;
sunLight.shadow.camera.right = 55;
sunLight.shadow.camera.top = 55;
sunLight.shadow.camera.bottom = -55;
scene.add(sunLight);
scene.add(sunLight.target);

// Game Subsystems
const sound = new SoundEngine();
const world = new WorldManager(scene);
const traffic = new TrafficManager(scene);
const peds = new PedestrianManager(scene);
const race = new RaceManager(scene, traffic, sound);
const taxi = new TaxiManager(scene, sound);
const trafficLights = new TrafficLightManager(scene);

const CAM_MODES = ['Chase', 'Hood', 'Top'];
let camModeIdx = 0;

// Player State
const player = {
  x: 0,
  z: 0,
  yaw: 0, // 0 faces -Z
  speed: 0,
  steer: 0,
  carId: 'starter_red',
  ownedCars: ['starter_red'],
  spec: getVehicleById('starter_red'),
  meshData: null,
  wallet: 100,
  fuel: 2000,
  maxFuel: 2000,
  isRefueling: false,
  hasRefueledAtStation: false,
  isOutOfGas: false,
  isBeingTowed: false,
  towReason: '',
  towPhase: '',
  repairTimer: 0,
  towTruckMesh: null,
  towTruckZ: 0,
  towTargetZ: 0,
  isBusted: false,
  bustedTimer: 0,
  graceTimer: 0,
  dismissedDealership: false,
  lastBiomeIdx: 0,
};

function getLocalSaveKey(name) {
  return SAVE_KEY_PREFIX + name.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '_');
}

async function loadSave() {
  try {
    const accRes = await fetch('/api/accounts');
    if (accRes.ok) {
      const accData = await accRes.json();
      if (accData.active) currentAccount = accData.active;
      if (Array.isArray(accData.accounts) && accData.accounts.length > 0) knownAccounts = accData.accounts;
    }
  } catch {
    // fallback to localStorage account
  }
  hud.setAccountName(currentAccount);

  let data = null;
  try {
    const res = await fetch(`/api/save?account=${encodeURIComponent(currentAccount)}`);
    if (res.ok) {
      const disk = await res.json();
      if (disk && typeof disk.wallet === 'number') data = disk;
    }
  } catch {
    // Fallback to localStorage if server doesn't support /api/save
  }

  if (!data) {
    try {
      const raw = localStorage.getItem(getLocalSaveKey(currentAccount));
      if (raw) data = JSON.parse(raw);
    } catch {
      // ignore corrupt save
    }
  }

  if (!data) return;
  if (typeof data.wallet === 'number') player.wallet = data.wallet;
  if (Array.isArray(data.ownedCars) && data.ownedCars.length > 0) player.ownedCars = data.ownedCars;
  if (typeof data.carId === 'string') player.carId = data.carId;
  if (typeof data.z === 'number') {
    player.z = data.z;
    player.x = Track.getRoadCenterX(player.z);
  }
  if (typeof data.fuel === 'number') player.fuel = data.fuel;
}

function saveGame(showMsg = false) {
  const payload = JSON.stringify({
    wallet: player.wallet,
    ownedCars: player.ownedCars,
    carId: player.carId,
    z: player.z,
    fuel: player.fuel,
  });
  localStorage.setItem(getLocalSaveKey(currentAccount), payload);
  fetch(`/api/save?account=${encodeURIComponent(currentAccount)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: payload,
    keepalive: true,
  }).catch(() => {});
  if (showMsg) hud.showToast(`💾 Saved (${currentAccount})!`);
}

function applyVehicle(carId) {
  const spec = getVehicleById(carId);
  player.carId = spec.id;
  player.spec = spec;
  player.maxFuel = spec.maxFuel;
  player.fuel = Math.min(player.maxFuel, Math.max(player.fuel, spec.maxFuel * 0.5));

  if (player.meshData) scene.remove(player.meshData.root);
  player.meshData = buildVehicleMesh(spec);
  scene.add(player.meshData.root);
  saveGame(false);
}

const hud = new HudController({
  onOpenAccounts: async () => {
    try {
      const res = await fetch('/api/accounts');
      if (res.ok) {
        const d = await res.json();
        if (d.active) currentAccount = d.active;
        if (Array.isArray(d.accounts)) knownAccounts = d.accounts;
      }
    } catch {}
    hud.openAccounts(currentAccount, knownAccounts);
  },
  onSwitchAccount: async (targetName) => {
    saveGame(false);
    try {
      await fetch('/api/accounts/switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account: targetName }),
      });
    } catch {}
    location.reload();
  },
  onToggleStorage: () => {
    sound.resume();
    if (hud.isStorageOpen) {
      hud.closeStorage();
    } else if (race.isRaceActive()) {
      hud.showToast('🏁 Finish the race before swapping cars!');
    } else {
      hud.openStorage(player);
    }
  },
  onToggleCamera: () => {
    camModeIdx = (camModeIdx + 1) % CAM_MODES.length;
    hud.setCamText(CAM_MODES[camModeIdx]);
  },
  onHorn: () => sound.playHorn(),
  onToggleMute: () => {
    sound.resume();
    hud.setMuteText(sound.toggleMute());
  },
  onSave: () => saveGame(true),
  onReset: async () => {
    localStorage.removeItem(getLocalSaveKey(currentAccount));
    await fetch(`/api/save?account=${encodeURIComponent(currentAccount)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ wallet: 100, ownedCars: ['starter_red'], carId: 'starter_red', z: 0, fuel: 2000 }),
    }).catch(() => {});
    location.reload();
  },
  onSelectCar: (id) => {
    applyVehicle(id);
    sound.playBeep(880, 0.12);
    hud.showToast(`🚗 Switched to ${player.spec.name}!`);
    if (hud.isDealershipOpen) hud.renderDealership(player);
    if (hud.isStorageOpen) hud.renderStorage(player);
  },
  onBuyCar: (id) => {
    const spec = getVehicleById(id);
    if (player.ownedCars.includes(id)) {
      applyVehicle(id);
    } else if (player.wallet >= spec.price) {
      player.wallet -= spec.price;
      player.ownedCars.push(id);
      applyVehicle(id);
      sound.playCash();
      hud.showToast(`🎉 Purchased ${spec.name}!`);
    }
    if (hud.isDealershipOpen) hud.renderDealership(player);
  },
});

await loadSave();
applyVehicle(player.carId);
if (typeof traffic.resetAheadOf === 'function') {
  traffic.resetAheadOf(player.z);
}

// Keyboard Input
const keys = new Set();
window.addEventListener('keydown', (e) => {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
  sound.resume();
  keys.add(e.code);
  if (e.code === 'KeyH') sound.playHorn();
  if (e.code === 'KeyM') hud.setMuteText(sound.toggleMute());
  if (e.code === 'KeyC') {
    camModeIdx = (camModeIdx + 1) % CAM_MODES.length;
    hud.setCamText(CAM_MODES[camModeIdx]);
  }
  if (e.code === 'KeyG') {
    if (hud.isStorageOpen) hud.closeStorage();
    else if (!race.isRaceActive()) hud.openStorage(player);
    else hud.showToast('🏁 Finish the race before swapping cars!');
  }
  if (e.code === 'KeyR') race.tryChallenge(player);
  if (e.code === 'KeyT' && player.isOutOfGas && !player.isBeingTowed && player.wallet >= 50) {
    player.wallet -= 50;
    player.isBeingTowed = true;
    player.towReason = 'gas';
    player.towPhase = 'approaching';
    player.towTruckZ = player.z + 40;
    const kNextGas = Math.max(1, Math.ceil((Track.START_LINE_Z - player.z) / Track.GAS_STATION_INTERVAL));
    player.towTargetZ = Track.getGasStationZ(kNextGas);
    player.towTruckMesh = buildVehicleMesh({ color: 0xff8f00, accent: 0x263238, bodyType: 'tow_truck' });
    scene.add(player.towTruckMesh.root);
    hud.showToast('🚚 Tow Truck dispatched (-$50)...');
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.code));

window.addEventListener('beforeunload', () => saveGame(false));

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

let lastTime = performance.now();
let totalTime = 0;
let autoSaveTimer = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  totalTime += dt;
  autoSaveTimer += dt;
  if (autoSaveTimer >= 10.0) {
    autoSaveTimer = 0;
    saveGame(false);
  }

  if (player.graceTimer > 0) player.graceTimer -= dt;

  // 1. Animated 3D Tow Truck Recovery
  if (player.isBeingTowed) {
    player.speed = 0;
    if (player.towPhase === 'approaching') {
      player.towTruckZ -= 26 * dt;
      if (player.towTruckZ <= player.z - 6.5) {
        player.towTruckZ = player.z - 6.5;
        player.towPhase = 'towing';
        sound.playBeep(520, 0.15);
      }
    } else if (player.towPhase === 'towing') {
      const towSpeed = 38;
      player.z -= towSpeed * dt;
      player.towTruckZ = player.z - 6.5;
      const cxTow = Track.getRoadCenterX(player.z);
      player.x = THREE.MathUtils.lerp(player.x, cxTow, 5 * dt);
      const tTow = Track.getRoadTangent(player.z);
      player.yaw = Math.atan2(-tTow.x, -tTow.z);

      if (player.z <= player.towTargetZ) {
        player.z = player.towTargetZ;
        player.x = Track.getRoadCenterX(player.z) + 12.0;
        if (player.towTruckMesh) {
          scene.remove(player.towTruckMesh.root);
          player.towTruckMesh = null;
        }
        if (player.towReason === 'repair') {
          player.towPhase = 'repairing';
          player.repairTimer = 2.4;
          sound.playBeep(620, 0.16);
        } else {
          player.isBeingTowed = false;
          player.isOutOfGas = false;
          player.towReason = '';
          player.fuel = player.maxFuel;
          hud.showToast('⛽ Towed to Gas Station & refueled to 100%!');
          saveGame(false);
        }
      }
    } else if (player.towPhase === 'repairing') {
      player.repairTimer -= dt;
      if (player.repairTimer <= 0) {
        player.isBeingTowed = false;
        player.towReason = '';
        player.towPhase = '';
        player.x = Track.getRoadCenterX(player.z);
        player.graceTimer = 3.5;
        sound.playBeep(1046, 0.22);
        hud.showToast('🔧 Vehicle fixed at the Repair Garage! Drive safely!');
        saveGame(false);
      }
    }
    if (player.towTruckMesh) {
      const cxT = Track.getRoadCenterX(player.towTruckZ);
      const tT = Track.getRoadTangent(player.towTruckZ);
      player.towTruckMesh.root.position.set(cxT, 0, player.towTruckZ);
      player.towTruckMesh.root.rotation.y = Math.atan2(-tT.x, -tT.z);
      for (const w of player.towTruckMesh.wheels) {
        w.spinMesh.rotation.x -= 32 * dt * 2.0;
      }
      if (player.towTruckMesh.sirenRed && player.towTruckMesh.sirenBlue) {
        const flash = (totalTime % 0.3) < 0.15;
        player.towTruckMesh.sirenRed.material.color.setHex(flash ? 0xffd600 : 0x4a2800);
        player.towTruckMesh.sirenBlue.material.color.setHex(flash ? 0x4a2800 : 0xff6d00);
      }
    }
  }

  // 2. Busted Penalty
  if (player.isBusted) {
    player.bustedTimer -= dt;
    player.speed = Math.max(0, player.speed - 35 * dt);
    sound.setSiren(true, totalTime);
    if (player.bustedTimer <= 0) {
      player.isBusted = false;
      player.graceTimer = 4.5;
      peds.dismissPolice();
      sound.setSiren(false);
    }
  } else {
    sound.setSiren(false);
  }

  // 3. Gas Station Proximity & Refueling
  const kGas = Math.round((Track.START_LINE_Z - player.z) / Track.GAS_STATION_INTERVAL);
  let inRefuelZone = false;
  if (kGas >= 1) {
    const gZ = Track.getGasStationZ(kGas);
    const dz = player.z - gZ;
    if (Math.abs(dz) > 40) player.hasRefueledAtStation = false;
    if (Math.abs(dz) < 16) {
      const lat = Track.getDistanceToCenter(player.x, player.z);
      if (lat > 9.5 && lat < 24.0) inRefuelZone = true;
    }
  }

  if (inRefuelZone && !player.hasRefueledAtStation && Math.abs(player.speed) < 18) {
    player.isRefueling = true;
    player.speed = Math.max(0, player.speed - 30 * dt);
    player.fuel = Math.min(player.maxFuel, player.fuel + 850 * dt);
    if (player.fuel >= player.maxFuel) {
      player.isRefueling = false;
      player.hasRefueledAtStation = true;
      player.isOutOfGas = false;
      sound.playBeep(1046, 0.25);
      hud.showToast('⛽ Tank Full!');
      saveGame(false);
    }
  } else {
    player.isRefueling = false;
  }

  // 4. Dealership Proximity
  const kDeal = Math.round((Track.DEALERSHIP_FIRST_Z - player.z) / Track.DEALERSHIP_INTERVAL);
  let atDealership = false;
  if (kDeal >= 0) {
    const dZ = Track.getDealershipZ(kDeal);
    if (Math.abs(player.z - dZ) < 20) {
      const lat = Track.getDistanceToCenter(player.x, player.z);
      if (lat > 9.5 && lat < 26.0 && Math.abs(player.speed) < 8) atDealership = true;
    } else {
      player.dismissedDealership = false;
    }
  }
  if (atDealership && !hud.isDealershipOpen && !player.dismissedDealership) {
    hud.openDealership(player);
  } else if (!atDealership && hud.isDealershipOpen) {
    hud.closeDealership();
  }

  // 5. Player Driving Physics
  const gasDown = (keys.has('KeyW') || keys.has('ArrowUp')) && !player.isOutOfGas && !player.isRefueling && !player.isBusted && !player.isBeingTowed;
  const brakeDown = (keys.has('KeyS') || keys.has('ArrowDown')) && !player.isRefueling && !player.isBusted && !player.isBeingTowed;
  const leftDown = keys.has('KeyA') || keys.has('ArrowLeft');
  const rightDown = keys.has('KeyD') || keys.has('ArrowRight');

  if (gasDown) {
    player.speed = Math.min(player.spec.maxSpeed, player.speed + player.spec.acceleration * dt);
  } else if (brakeDown) {
    const dec = player.speed > 0 ? 44 : player.spec.acceleration * 0.7;
    player.speed = Math.max(-player.spec.reverseSpeed, player.speed - dec * dt);
  } else {
    // Smooth coasting friction
    const f = 11.0 * dt;
    player.speed = Math.abs(player.speed) <= f ? 0 : player.speed - Math.sign(player.speed) * f;
  }

  const steerTarget = (leftDown ? 1 : 0) - (rightDown ? 1 : 0);
  player.steer += (steerTarget - player.steer) * Math.min(1, 7.5 * dt);

  if (Math.abs(player.speed) > 0.5) {
    const dir = player.speed >= 0 ? 1 : -1;
    const speedFactor = Math.min(1, Math.abs(player.speed) / 14);
    player.yaw += player.steer * player.spec.turnSpeed * speedFactor * dir * dt;
  }

  // Gentle highway auto-align when not steering
  if (steerTarget === 0 && Math.abs(player.speed) > 5) {
    const t = Track.getRoadTangent(player.z);
    const roadYaw = Math.atan2(-t.x, -t.z);
    let diff = roadYaw - player.yaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    player.yaw += diff * Math.min(1, 1.4 * dt);
  }

  // Advance position
  player.x -= Math.sin(player.yaw) * player.speed * dt;
  player.z -= Math.cos(player.yaw) * player.speed * dt;

  // Starting barricade block
  if (race.isPlayerBlockedByBarricade(player.z)) {
    player.z = race.startZ + 4.5;
    player.speed = Math.min(0, player.speed);
  }

  // Off-road grass driving & drag, with outer fence clamp at 16m (or 22m at aprons)
  const cx = Track.getRoadCenterX(player.z);
  const lat = Track.getDistanceToCenter(player.x, player.z);
  const nearApron = Math.abs(player.z - Track.getGasStationZ(Math.max(1, kGas))) < 24 ||
                    Math.abs(player.z - Track.getDealershipZ(Math.max(0, kDeal))) < 26;
  const maxRight = nearApron ? 22.0 : 16.0;
  const maxLeft = -16.0;

  if (!nearApron && Math.abs(lat) > Track.MAX_TRACK_OFFSET) {
    // Grass drag: cap speed to 55% and slow down gently
    const grassMax = player.spec.maxSpeed * 0.55;
    if (player.speed > grassMax) {
      player.speed = Math.max(grassMax, player.speed - 28 * dt);
    }
  }

  if (lat < maxLeft) {
    player.x = cx + maxLeft;
    player.speed *= 0.96;
  } else if (lat > maxRight) {
    player.x = cx + maxRight;
    player.speed *= 0.96;
  }

  // Fuel consumption
  if (player.speed > 0 && !player.isRefueling && !player.isBeingTowed) {
    player.fuel = Math.max(0, player.fuel - player.speed * dt);
    if (player.fuel <= 0) player.isOutOfGas = true;
  }

  // 6. Update Player 3D Mesh (suspension roll/pitch, wheels, brake lights)
  if (player.meshData) {
    player.meshData.root.position.set(player.x, 0, player.z);
    player.meshData.root.rotation.y = player.yaw;
    player.meshData.bodyGroup.rotation.z = THREE.MathUtils.lerp(player.meshData.bodyGroup.rotation.z, -player.steer * 0.055 * Math.min(1, Math.abs(player.speed) / 40), 10 * dt);
    const pitchTarget = gasDown ? -0.025 : brakeDown && player.speed > 2 ? 0.035 : 0;
    player.meshData.bodyGroup.rotation.x = THREE.MathUtils.lerp(player.meshData.bodyGroup.rotation.x, pitchTarget, 10 * dt);

    const spin = player.speed * dt * 2.6;
    for (const w of player.meshData.wheels) {
      w.spinMesh.rotation.x -= spin;
      if (w.isFront) w.pivot.rotation.y = player.steer * 0.42;
    }

    const brakingNow = brakeDown && player.speed > 1.5;
    for (const bl of player.meshData.brakeLights) {
      bl.material.color.setHex(brakingNow ? 0xff1744 : 0x550000);
    }

    if (player.meshData.sirenRed) {
      const rOn = (totalTime % 0.24) < 0.12;
      player.meshData.sirenRed.material.color.setHex(rOn ? 0xff1744 : 0x330000);
      player.meshData.sirenBlue.material.color.setHex(rOn ? 0x001133 : 0x00b0ff);
    }
  }

  // 7. Traffic, Traffic Lights, Pedestrians, Race, Taxi, World & Biome Colors
  const closestLight = trafficLights.update(dt, player, hud, sound, race.isRaceActive());
  hud.setTrafficLightSignal(race.isRaceActive() ? null : closestLight);
  traffic.update(dt, player, peds.pedestrians, race.isRaceActive(), trafficLights);
  peds.update(dt, player.z, race.isRaceActive(), trafficLights);
  race.update(dt, player, hud, saveGame);
  taxi.update(dt, player, hud, saveGame, race.isRaceActive());

  // Solid World Object Collisions (trees, rocks, buildings, pillars, signs)
  if (!player.isBeingTowed && typeof world.getNearbyColliders === 'function') {
    const playerR = 1.25;
    let hitSolid = false;
    for (const c of world.getNearbyColliders(player.z)) {
      if (c.type === 'circle') {
        const dx = player.x - c.x;
        const dz = player.z - c.z;
        const dist = Math.hypot(dx, dz);
        const minDist = playerR + c.r;
        if (dist < minDist) {
          const nx = dist > 0.001 ? dx / dist : 1;
          const nz = dist > 0.001 ? dz / dist : 0;
          player.x = c.x + nx * minDist;
          player.z = c.z + nz * minDist;
          hitSolid = true;
        }
      } else if (c.type === 'box') {
        const nearX = Math.max(c.x - c.hw, Math.min(player.x, c.x + c.hw));
        const nearZ = Math.max(c.z - c.hd, Math.min(player.z, c.z + c.hd));
        const dx = player.x - nearX;
        const dz = player.z - nearZ;
        const dist = Math.hypot(dx, dz);
        if (dist < playerR) {
          if (dist > 0.001) {
            player.x = nearX + (dx / dist) * playerR;
            player.z = nearZ + (dz / dist) * playerR;
          } else {
            player.x = c.x - c.hw - playerR;
          }
          hitSolid = true;
        }
      }
    }
    if (hitSolid) {
      if (Math.abs(player.speed) > 14 && !race.isRaceActive() && player.graceTimer <= 0) {
        sound.playCrash();
        player.speed = 0;
        player.isBeingTowed = true;
        player.towReason = 'repair';
        player.towPhase = 'approaching';
        player.towTruckZ = player.z + 36;
        const kNextGar = Math.max(0, Math.ceil((Track.GARAGE_FIRST_Z - player.z) / Track.GARAGE_INTERVAL));
        player.towTargetZ = Track.getGarageZ(kNextGar);
        if (player.towTruckMesh) scene.remove(player.towTruckMesh.root);
        player.towTruckMesh = buildVehicleMesh({ color: 0xff8f00, accent: 0x263238, bodyType: 'tow_truck' });
        scene.add(player.towTruckMesh.root);
        hud.showToast('💥 CRASHED! Tow Truck taking you to the Repair Garage...');
      } else if (Math.abs(player.speed) > 2) {
        sound.playCrash();
        player.speed *= -0.25;
      } else {
        player.speed = 0;
      }
    }
  }

  // Solid Traffic Collision Resolution (can never pass through traffic or race rivals)
  if (!player.isBeingTowed) {
    for (const v of traffic.vehicles) {
      const vx = v.meshData.root.position.x;
      const vz = v.meshData.root.position.z;
      const halfW = v.isTruck ? 2.15 : 1.95;
      const halfL = v.isTruck ? 5.2 : 4.25;
      const dx = player.x - vx;
      const dz = player.z - vz;
      if (Math.abs(dx) < halfW && Math.abs(dz) < halfL) {
        const penX = halfW - Math.abs(dx);
        const penZ = halfL - Math.abs(dz);
        if (penX < penZ) {
          player.x += (dx >= 0 ? 1 : -1) * penX;
        } else {
          player.z += (dz >= 0 ? 1 : -1) * penZ;
        }

        if (!player.isBusted && player.graceTimer <= 0) {
          sound.playCrash();
          taxi.hadBump = true;
          if (Math.abs(player.speed) > 10 && !race.isRaceActive()) {
            player.speed = 0;
            player.isBeingTowed = true;
            player.towReason = 'repair';
            player.towPhase = 'approaching';
            player.towTruckZ = player.z + 36;
            const kNextGar = Math.max(0, Math.ceil((Track.GARAGE_FIRST_Z - player.z) / Track.GARAGE_INTERVAL));
            player.towTargetZ = Track.getGarageZ(kNextGar);
            if (player.towTruckMesh) scene.remove(player.towTruckMesh.root);
            player.towTruckMesh = buildVehicleMesh({ color: 0xff8f00, accent: 0x263238, bodyType: 'tow_truck' });
            scene.add(player.towTruckMesh.root);
            hud.showToast('💥 CRASHED! Tow Truck taking you to the Repair Garage...');
          } else {
            player.speed = Math.min(player.speed * 0.45, v.currentSpeed * 0.9);
          }
        }
        break;
      }
    }
  }

  // Pedestrian Collision Check
  if (player.graceTimer <= 0 && !player.isBusted && !race.isRaceActive()) {
    for (const p of peds.pedestrians) {
      const px = p.meshData.group.position.x;
      const pz = p.meshData.group.position.z;
      if (Math.hypot(player.x - px, player.z - pz) < 1.8 && Math.abs(player.speed) > 2.5) {
        if (player.carId === 'police_interceptor') {
          hud.showToast('🚨 Police Interceptor Immunity!');
          player.graceTimer = 2.0;
        } else {
          player.isBusted = true;
          player.bustedTimer = 10.0;
          sound.playCrash();
          peds.summonPolice(player.x, player.z, player.yaw);
        }
        break;
      }
    }
  }

  // Biome & Lighting
  const distM = Math.max(0, -player.z);
  const colors = getBlendedBiomeColors(distM);
  scene.background.copy(colors.sky);
  scene.fog.color.copy(colors.fog);
  world.update(player.z, colors.ground);

  const curBiomeIdx = getBiomeIndex(distM);
  if (curBiomeIdx > player.lastBiomeIdx) {
    player.lastBiomeIdx = curBiomeIdx;
    hud.showBiomeBanner(getBiomeAtDistance(distM));
  }

  // Sun follows player for crisp shadows
  sunLight.position.set(player.x + 35, 65, player.z - 25);
  sunLight.target.position.set(player.x, 0, player.z - 20);

  // 8. Audio Updates (engine, brake/cornering tire scrub, refuel pump)
  const hardCornering = Math.abs(player.steer) > 0.45 && Math.abs(player.speed) > 22;
  sound.updateEngine(player.speed, player.spec.maxSpeed, gasDown, player.isOutOfGas || player.isBusted);
  sound.setBraking((brakeDown && player.speed > 4) || hardCornering, Math.abs(player.speed) / player.spec.maxSpeed);
  sound.setRefueling(player.isRefueling, totalTime);

  // 9. Camera Update (Chase / Hood / Top-Down)
  const mode = CAM_MODES[camModeIdx];
  const fwdX = -Math.sin(player.yaw);
  const fwdZ = -Math.cos(player.yaw);

  if (mode === 'Chase') {
    const distBack = 9.5 + (Math.abs(player.speed) / player.spec.maxSpeed) * 2.2;
    const targetCamPos = new THREE.Vector3(player.x - fwdX * distBack, 4.1, player.z - fwdZ * distBack);
    camera.position.lerp(targetCamPos, Math.min(1, 10 * dt));
    camera.lookAt(player.x + fwdX * 14, 1.3, player.z + fwdZ * 14);
    camera.fov = THREE.MathUtils.lerp(camera.fov, 60 + (Math.abs(player.speed) / player.spec.maxSpeed) * 16, 6 * dt);
  } else if (mode === 'Hood') {
    camera.position.set(player.x + fwdX * 0.6, 1.45, player.z + fwdZ * 0.6);
    camera.lookAt(player.x + fwdX * 30, 1.1, player.z + fwdZ * 30);
    camera.fov = THREE.MathUtils.lerp(camera.fov, 70 + (Math.abs(player.speed) / player.spec.maxSpeed) * 14, 6 * dt);
  } else {
    // Top-Down
    camera.position.set(player.x, 38, player.z + 8);
    camera.lookAt(player.x, 0, player.z - 12);
    camera.fov = THREE.MathUtils.lerp(camera.fov, 55, 6 * dt);
  }
  camera.updateProjectionMatrix();

  hud.update(dt, {
    speed: player.speed,
    distance: distM,
    fuel: player.fuel,
    maxFuel: player.maxFuel,
    wallet: player.wallet,
    isBusted: player.isBusted,
    bustedTimer: player.bustedTimer,
    isRefueling: player.isRefueling,
    isOutOfGas: player.isOutOfGas,
    isBeingTowed: player.isBeingTowed,
    towReason: player.towReason,
    towPhase: player.towPhase,
    repairTimer: player.repairTimer,
  });

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
