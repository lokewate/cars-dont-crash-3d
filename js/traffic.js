import * as THREE from 'three';
import * as Track from './track.js';
import { buildVehicleMesh } from './vehicles.js';

const TRAFFIC_TYPES = [
  { name: 'Green Cargo Truck 🚚', color: 0x2e7d32, bodyType: 'truck', speedMin: 20, speedMax: 24, raceTop: 26, radius: 2.2, isTruck: true },
  { name: 'Yellow Taxi 🚕', color: 0xfbc02d, bodyType: 'taxi', speedMin: 24, speedMax: 28, raceTop: 36, radius: 1.6, isTruck: false },
  { name: 'Blue Sedan 🚗', color: 0x1976d2, bodyType: 'sedan', speedMin: 25, speedMax: 30, raceTop: 40, radius: 1.6, isTruck: false },
];

export class TrafficManager {
  constructor(scene) {
    this.scene = scene;
    this.vehicles = [];
    this._spawnInitial();
  }

  _spawnInitial() {
    for (let i = 0; i < 6; i++) {
      // Put rivals first so a racer is immediately visible ahead
      const order = [1, 2, 0, 1, 2, 0];
      const t = TRAFFIC_TYPES[order[i % order.length]];
      const meshData = buildVehicleMesh({ color: t.color, accent: 0x151515, bodyType: t.bodyType });
      this.scene.add(meshData.root);

      const spd = t.speedMin + Math.random() * (t.speedMax - t.speedMin);
      const lane = i % 2 === 0 ? -1.0 : 1.0;
      const z = -32 - i * 55 - Math.random() * 15;
      const isRival = !t.isTruck;

      let rivalBeacon = null;
      if (isRival) {
        rivalBeacon = new THREE.Group();
        const diamond = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.72, 0),
          new THREE.MeshBasicMaterial({ color: 0xff1744 })
        );
        const halo = new THREE.Mesh(
          new THREE.RingGeometry(0.9, 1.25, 20),
          new THREE.MeshBasicMaterial({ color: 0xffd600, side: THREE.DoubleSide })
        );
        halo.rotation.x = Math.PI / 2;
        halo.position.y = -0.6;
        rivalBeacon.add(diamond, halo);
        rivalBeacon.position.set(0, 3.2, 0);
        meshData.root.add(rivalBeacon);
      }

      this.vehicles.push({
        name: t.name,
        isTruck: t.isTruck,
        isRival,
        rivalBeacon,
        isInRace: false,
        meshData,
        z,
        laneSide: lane,
        currentLaneSide: lane,
        speed: spd,
        normalTopSpeed: t.raceTop,
        currentSpeed: spd,
        raceAccel: 0,
        radius: t.radius,
        laneChangeCooldown: 0,
      });
    }
  }

  update(dt, player, pedestrians, isRaceActive, trafficLights = null) {
    for (const v of this.vehicles) {
      if (v.laneChangeCooldown > 0) v.laneChangeCooldown -= dt;

      const steerRate = v.isInRace ? 4.2 : 2.5;
      v.currentLaneSide += Math.sign(v.laneSide - v.currentLaneSide) * Math.min(Math.abs(v.laneSide - v.currentLaneSide), steerRate * dt);

      let desiredSpeed = v.speed;
      let closestGap = 9999;
      let otherSpeed = v.speed;

      // 1. Yield to pedestrians at crosswalks (unless racing)
      let mustStop = false;
      if (!v.isInRace) {
        for (const ped of pedestrians) {
          if (ped.isHit) continue;
          const distToCw = v.z - ped.crosswalkZ; // positive = car south of crosswalk
          if (distToCw > 4.5 && distToCw < 42.0 && Math.abs(ped.walkProgress) < 10.5) {
            desiredSpeed = 0;
            mustStop = true;
            break;
          }
        }
      }

      // 1b. Obey red/yellow traffic lights (unless racing)
      if (!v.isInRace && trafficLights && trafficLights.shouldTrafficStop(v.z, isRaceActive)) {
        desiredSpeed = 0;
        mustStop = true;
      }

      // 2. Check traffic & player car ahead in same lane (so AI never rear-ends player!)
      for (const other of this.vehicles) {
        if (other === v) continue;
        const gap = v.z - other.z;
        if (gap > 0 && gap < 32 && Math.abs(other.currentLaneSide - v.currentLaneSide) < 0.75) {
          if (gap < closestGap) {
            closestGap = gap;
            otherSpeed = other.currentSpeed;
          }
        }
      }

      // Check player ahead in same lane
      const playerLane = Track.getDistanceToCenter(player.x, player.z) / Track.LANE_OFFSET;
      const playerGap = v.z - player.z;
      if (!v.isInRace && playerGap > 0 && playerGap < 34 && Math.abs(playerLane - v.currentLaneSide) < 0.8) {
        if (playerGap < closestGap) {
          closestGap = playerGap;
          otherSpeed = Math.max(0, player.speed);
        }
      }

      if (closestGap < 34) {
        desiredSpeed = closestGap < 13 ? Math.min(desiredSpeed, Math.max(0, otherSpeed * 0.35)) : Math.min(desiredSpeed, otherSpeed * 0.9);
        if (closestGap < 9.5) desiredSpeed = 0;
        if (!mustStop && v.laneChangeCooldown <= 0) {
          this._tryLaneChange(v, player);
        }
      }

      const accel = v.isInRace ? (v.raceAccel > 0 ? v.raceAccel : 24) : 22;
      const decel = v.isInRace ? 65 : 42;
      if (desiredSpeed < v.currentSpeed) {
        v.currentSpeed = Math.max(desiredSpeed, v.currentSpeed - decel * dt);
      } else {
        v.currentSpeed = Math.min(desiredSpeed, v.currentSpeed + accel * dt);
      }
      v.currentSpeed = Math.max(0, v.currentSpeed);

      v.z -= v.currentSpeed * dt;

      // Update 3D transform
      const cx = Track.getRoadCenterX(v.z);
      const n = Track.getRoadNormal(v.z);
      const t = Track.getRoadTangent(v.z);
      const lat = v.currentLaneSide * Track.LANE_OFFSET;
      v.meshData.root.position.set(cx + n.x * lat, 0, v.z + n.z * lat);
      v.meshData.root.rotation.y = Math.atan2(-t.x, -t.z);

      // Spin wheels & brake lights
      const wheelSpin = v.currentSpeed * dt * 2.5;
      for (const w of v.meshData.wheels) {
        w.spinMesh.rotation.x -= wheelSpin;
      }
      const braking = desiredSpeed < v.currentSpeed - 1.5;
      for (const bl of v.meshData.brakeLights) {
        bl.material.color.setHex(braking ? 0xff1744 : 0x550000);
      }
      if (v.rivalBeacon) {
        v.rivalBeacon.visible = !isRaceActive || v.isInRace;
        v.rivalBeacon.rotation.y += dt * 3.0;
        v.rivalBeacon.position.y = 3.2 + Math.sin(performance.now() * 0.005) * 0.28;
      }

      // Recycle when behind player or way too far ahead
      if (!isRaceActive && (v.z - player.z > 90 || player.z - v.z > 260)) {
        v.z = player.z - (55 + Math.random() * 110);
        v.laneSide = Math.random() < 0.5 ? -1.0 : 1.0;
        v.currentLaneSide = v.laneSide;
        v.currentSpeed = v.speed;
      }
    }
  }

  _tryLaneChange(v, player = null) {
    const targetLane = -v.laneSide;
    if (player) {
      const pLane = Track.getDistanceToCenter(player.x, player.z) / Track.LANE_OFFSET;
      if (Math.abs(pLane - targetLane) < 0.85 && Math.abs(player.z - v.z) < 20) {
        return;
      }
    }
    const clear = this.vehicles.every((other) => {
      if (other === v) return true;
      return Math.abs(other.currentLaneSide - targetLane) > 0.7 || Math.abs(other.z - v.z) > 22;
    });
    if (clear) {
      v.laneSide = targetLane;
      v.laneChangeCooldown = v.isInRace ? 1.6 : 3.5;
    }
  }

  clearTrackForRace(finishZ) {
    for (const v of this.vehicles) {
      if (!v.isInRace) {
        v.z = finishZ - (80 + Math.random() * 180);
        v.currentSpeed = 24;
      }
    }
  }

  resetAheadOf(playerZ) {
    this.vehicles.forEach((v, i) => {
      v.z = playerZ - 32 - i * 55 - Math.random() * 15;
      v.currentSpeed = v.speed;
    });
  }
}
