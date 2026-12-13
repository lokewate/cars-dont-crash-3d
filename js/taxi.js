import * as THREE from 'three';
import * as Track from './track.js';

const PASSENGER_NAMES = [
  'Sarah 🎒',
  'Alex 💼',
  'Emma 🎧',
  'David ☕',
  'Lisa 🕶️',
  'Marcus 📱',
  'Maya 🎨',
];

const MILESTONE_INTERVAL = 500.0; // Every 500 m

function buildWaitingPassengerMesh(seed) {
  const g = new THREE.Group();
  const shirtCols = [0x1e88e5, 0x8e24aa, 0x00897b, 0xf4511e, 0x3949ab];
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtCols[seed % shirtCols.length], roughness: 0.7 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x263238, roughness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf5cfa0, roughness: 0.65 });

  const legs = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.78, 0.22), pantsMat);
  legs.position.y = 0.39;
  legs.castShadow = true;
  g.add(legs);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.62, 0.28), shirtMat);
  torso.position.y = 1.09;
  torso.castShadow = true;
  g.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), skinMat);
  head.position.y = 1.6;
  head.castShadow = true;
  g.add(head);

  // Raised waving arm so player spots them easily
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.14), shirtMat);
  arm.position.set(-0.32, 1.48, 0);
  arm.rotation.z = 0.45;
  g.add(arm);

  // Glowing pickup ring on the shoulder
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.45, 24),
    new THREE.MeshBasicMaterial({ color: 0x00e676, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.06;
  g.add(ring);

  // Floating yellow taxi-hail diamond above head
  const beacon = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.35, 0),
    new THREE.MeshBasicMaterial({ color: 0xffd600 })
  );
  beacon.position.y = 2.45;
  g.add(beacon);

  return { group: g, beacon, arm };
}

export class TaxiManager {
  constructor(scene, sound) {
    this.scene = scene;
    this.sound = sound;
    this.pickups = [];
    this.nextSpawnZ = -120.0;
    this.spawnCount = 0;

    this.hasPassenger = false;
    this.passengerName = '';
    this.tripStartZ = 0;
    this.destinationZ = 0;
    this.destinationName = '';
    this.hadBump = false;
    this.celebrationTimer = 0;
    this.lastFare = 0;

    this.destBeacon = this._createDestBeacon();
    this.scene.add(this.destBeacon);
  }

  _createDestBeacon() {
    const g = new THREE.Group();
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0xffd600, transparent: true, opacity: 0.45 })
    );
    beam.position.y = 7;
    g.add(beam);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.8, 2.5, 24),
      new THREE.MeshBasicMaterial({ color: 0xffd600, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.08;
    g.add(ring);

    g.visible = false;
    return g;
  }

  update(dt, player, hud, saveFn, isRaceActive) {
    if (this.celebrationTimer > 0) this.celebrationTimer -= dt;

    // If resuming from a saved distance, jump spawn cursor ahead of player
    if (this.nextSpawnZ > player.z - 40) {
      this.nextSpawnZ = player.z - 95;
    }

    // Spawn waiting passengers 95m to 450m ahead
    while (this.nextSpawnZ > player.z - 450) {
      const z = this.nextSpawnZ;
      const cx = Track.getRoadCenterX(z);
      const n = Track.getRoadNormal(z);
      const px = cx + n.x * (Track.HALF_ROAD_WIDTH + 2.2);
      const pz = z + n.z * (Track.HALF_ROAD_WIDTH + 2.2);

      const meshData = buildWaitingPassengerMesh(this.spawnCount);
      meshData.group.position.set(px, 0, pz);
      meshData.group.rotation.y = Math.atan2(-n.x, -n.z) + Math.PI;
      this.scene.add(meshData.group);

      this.pickups.push({
        z,
        x: px,
        pz,
        name: PASSENGER_NAMES[this.spawnCount % PASSENGER_NAMES.length],
        meshData,
      });

      this.spawnCount++;
      this.nextSpawnZ -= 280 + Math.random() * 140;
    }

    // Animate & clean up waiting passengers
    const tNow = performance.now() * 0.004;
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.meshData.beacon.rotation.y = tNow;
      p.meshData.beacon.position.y = 2.4 + Math.sin(tNow * 1.6) * 0.22;
      p.meshData.arm.rotation.z = 0.45 + Math.sin(tNow * 3.0) * 0.25;

      if (p.z - player.z > 80) {
        this.scene.remove(p.meshData.group);
        this.pickups.splice(i, 1);
      }
    }

    // Pickup / Dropoff logic (paused during active race; drop-off still works while being towed!)
    if (!isRaceActive) {
      if (!this.hasPassenger && !player.isBusted && !player.isBeingTowed) {
        for (let i = this.pickups.length - 1; i >= 0; i--) {
          const p = this.pickups[i];
          const d = Math.hypot(player.x - p.x, player.z - p.pz);
          if (d < 14.0 && Math.abs(player.speed) < 18.0) {
            this._boardPassenger(p, i, player);
            break;
          }
        }
      } else if (this.hasPassenger) {
        const dz = Math.abs(player.z - this.destinationZ);
        if ((dz <= 28.0 && (Math.abs(player.speed) < 24.0 || player.isBeingTowed)) || (player.isBeingTowed && player.z <= this.destinationZ)) {
          this._completeDropoff(player, hud, saveFn);
        }
      }
    }

    // Destination beacon visibility
    if (this.hasPassenger) {
      const cx = Track.getRoadCenterX(this.destinationZ);
      const n = Track.getRoadNormal(this.destinationZ);
      this.destBeacon.position.set(cx + n.x * (Track.HALF_ROAD_WIDTH + 2.0), 0, this.destinationZ + n.z * (Track.HALF_ROAD_WIDTH + 2.0));
      this.destBeacon.visible = true;
    } else {
      this.destBeacon.visible = false;
    }

    // Update HUD taxi status banner
    if (this.hasPassenger) {
      const rem = Math.max(0, Math.round(player.z - this.destinationZ));
      hud.setTaxiStatus(`🚖 PASSENGER: ${this.passengerName}  •  Drop-off: ${this.destinationName} (${rem} m left)`, '#ffd600');
    } else if (this.celebrationTimer > 0) {
      hud.setTaxiStatus(`💵 TRIP COMPLETE! Earned +$${this.lastFare} Fare!`, '#00e676');
    } else {
      hud.setTaxiStatus(null);
    }
  }

  _boardPassenger(pickup, idx, player) {
    this.hasPassenger = true;
    this.passengerName = pickup.name;
    this.tripStartZ = player.z;
    this.hadBump = false;

    const kCur = Math.floor(-this.tripStartZ / MILESTONE_INTERVAL);
    let kTarget = kCur + 1;
    let candZ = -kTarget * MILESTONE_INTERVAL;
    if (this.tripStartZ - candZ < 240) {
      kTarget += 1;
      candZ = -kTarget * MILESTONE_INTERVAL;
    }
    this.destinationZ = candZ;
    this.destinationName = `${Math.round(-candZ)} m Milestone`;

    this.scene.remove(pickup.meshData.group);
    this.pickups.splice(idx, 1);
    this.sound.playBeep(740, 0.16);
  }

  _completeDropoff(player, hud, saveFn) {
    const distM = Math.round(Math.abs(this.tripStartZ - player.z));
    const baseFare = 45;
    const distFare = Math.floor(distM / 15);
    const safeBonus = this.hadBump ? 0 : 30;
    const mult = player.spec.fareMultiplier || 1.0;
    const total = Math.round((baseFare + distFare + safeBonus) * mult);

    player.wallet += total;
    this.lastFare = total;
    this.celebrationTimer = 4.0;
    this.hasPassenger = false;
    this.sound.playCash();
    hud.showToast(`🎉 Dropped off ${this.passengerName}! +$${total}`, 3.0);
    saveFn(false);
  }
}
