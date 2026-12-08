import * as THREE from 'three';
import * as Track from './track.js';

export const RACE_STATE = {
  IDLE: 0,
  CHALLENGED: 1,
  COUNTDOWN: 2,
  RACING: 3,
  FINISHED: 4,
};

export const RACE_DISTANCE_M = 1000.0;

export class RaceManager {
  constructor(scene, trafficMgr, sound) {
    this.scene = scene;
    this.trafficMgr = trafficMgr;
    this.sound = sound;

    this.state = RACE_STATE.IDLE;
    this.nearbyRival = null;
    this.activeRival = null;

    this.startZ = 0;
    this.finishZ = 0;
    this.playerLane = -1;
    this.rivalLane = 1;

    this.playerStaged = false;
    this.rivalStaged = false;
    this.countdownTimer = 0;
    this.lastCountInt = -1;
    this.elapsedTime = 0;
    this.postTimer = 0;
    this.playerWon = false;

    this.rivalRaceTopSpeed = 30;
    this.rivalNaturalMax = 38;

    this.startGantry = null;
    this.finishGantry = null;
    this.barricadeArms = [];
  }

  isRaceActive() {
    return this.state !== RACE_STATE.IDLE;
  }

  isPlayerBlockedByBarricade(z) {
    if (this.state === RACE_STATE.CHALLENGED || this.state === RACE_STATE.COUNTDOWN) {
      return z <= this.startZ + 4.5 && z >= this.startZ - 3.0;
    }
    return false;
  }

  tryChallenge(player) {
    if (this.state !== RACE_STATE.IDLE || !this.nearbyRival) return false;
    this.activeRival = this.nearbyRival;
    this.activeRival.isInRace = true;

    const leadZ = Math.min(player.z, this.activeRival.z);
    this.startZ = leadZ - 140;
    this.finishZ = this.startZ - RACE_DISTANCE_M;

    const lat = Track.getDistanceToCenter(player.x, player.z);
    this.playerLane = lat < 0 ? -1 : 1;
    this.rivalLane = -this.playerLane;
    this.activeRival.laneSide = this.rivalLane;

    this.playerStaged = false;
    this.rivalStaged = false;
    this.countdownTimer = 0;
    this.lastCountInt = -1;
    this.elapsedTime = 0;
    this.playerWon = false;

    this.trafficMgr.clearTrackForRace(this.finishZ);
    this._buildGantries();

    this.state = RACE_STATE.CHALLENGED;
    this.sound.playBeep(660, 0.2);
    return true;
  }

  _buildGantries() {
    this._clearGantries();
    this.barricadeArms = [];

    const mkGantry = (z, isFinish) => {
      const g = new THREE.Group();
      const cx = Track.getRoadCenterX(z);
      const t = Track.getRoadTangent(z);
      g.position.set(cx, 0, z);
      g.rotation.y = Math.atan2(-t.x, -t.z);

      const postMat = new THREE.MeshStandardMaterial({ color: isFinish ? 0xffd600 : 0xd50000, metalness: 0.4, roughness: 0.4 });
      for (const sx of [-Track.HALF_ROAD_WIDTH - 0.6, Track.HALF_ROAD_WIDTH + 0.6]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.6, 6.2, 0.6), postMat);
        post.position.set(sx, 3.1, 0);
        post.castShadow = true;
        g.add(post);
      }

      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(Track.ROAD_WIDTH + 2.0, 1.1, 0.9),
        new THREE.MeshStandardMaterial({ color: 0x151a22 })
      );
      beam.position.set(0, 5.8, 0);
      g.add(beam);

      const strip = new THREE.Mesh(
        new THREE.PlaneGeometry(Track.ROAD_WIDTH, 0.9),
        new THREE.MeshBasicMaterial({ color: isFinish ? 0xffd600 : 0xff1744, side: THREE.DoubleSide })
      );
      strip.rotation.x = -Math.PI / 2;
      strip.position.set(0, 0.05, 0);
      g.add(strip);

      if (!isFinish) {
        const armMat = new THREE.MeshStandardMaterial({ color: 0xff5252 });
        for (const sx of [-Track.LANE_OFFSET, Track.LANE_OFFSET]) {
          const arm = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.28, 0.24), armMat);
          arm.position.set(sx, 1.1, 0);
          g.add(arm);
          this.barricadeArms.push(arm);
        }
      }

      this.scene.add(g);
      return g;
    };

    this.startGantry = mkGantry(this.startZ, false);
    this.finishGantry = mkGantry(this.finishZ, true);
  }

  _clearGantries() {
    if (this.startGantry) {
      this.scene.remove(this.startGantry);
      this.startGantry = null;
    }
    if (this.finishGantry) {
      this.scene.remove(this.finishGantry);
      this.finishGantry = null;
    }
    this.barricadeArms = [];
  }

  update(dt, player, hud, saveFn = null) {
    if (this.state === RACE_STATE.IDLE) {
      this.nearbyRival = null;
      let bestDist = 65;
      for (const v of this.trafficMgr.vehicles) {
        if (v.isRival && !v.isInRace) {
          const d = Math.abs(v.z - player.z);
          if (d < bestDist) {
            bestDist = d;
            this.nearbyRival = v;
          }
        }
      }
      hud.setRacePrompt(this.nearbyRival ? this.nearbyRival.name : null);
      return;
    }

    hud.setRacePrompt(null);

    if (this.state === RACE_STATE.CHALLENGED) {
      const r = this.activeRival;
      r.laneSide = this.rivalLane;
      const distR = r.z - this.startZ;
      if (!this.rivalStaged) {
        if (distR <= 4.5) {
          this.rivalStaged = true;
          r.z = this.startZ + 4.0;
          r.currentSpeed = 0;
          r.speed = 0;
        } else {
          r.speed = Math.min(42, Math.max(20, distR * 0.8));
        }
      } else {
        r.z = this.startZ + 4.0;
        r.currentSpeed = 0;
        r.speed = 0;
      }

      const distP = player.z - this.startZ;
      if (!this.playerStaged) {
        if (distP <= 4.5 && distP >= -4.0) {
          this.playerStaged = true;
          player.z = this.startZ + 4.0;
          player.speed = 0;
        }
      } else {
        player.z = Math.max(player.z, this.startZ + 4.0);
        player.speed = Math.min(0, player.speed);
      }

      if (this.playerStaged && this.rivalStaged) {
        this.state = RACE_STATE.COUNTDOWN;
        this.countdownTimer = 3.5;
        this.lastCountInt = -1;
        this.sound.playBeep(780, 0.16);
      }
    } else if (this.state === RACE_STATE.COUNTDOWN) {
      this.countdownTimer -= dt;
      player.z = Math.max(player.z, this.startZ + 4.0);
      player.speed = 0;
      this.activeRival.z = this.startZ + 4.0;
      this.activeRival.currentSpeed = 0;

      const cur = Math.ceil(this.countdownTimer);
      if ([1, 2, 3].includes(cur) && cur !== this.lastCountInt) {
        this.lastCountInt = cur;
        hud.showCountdown(String(cur));
        this.sound.playBeep(880, 0.14);
      }

      if (this.countdownTimer <= 0) {
        this.state = RACE_STATE.RACING;
        hud.showCountdown('GO!');
        this.sound.playHorn();
        for (const arm of this.barricadeArms) {
          arm.position.y = 4.2;
        }

        // Fair rival launch capped by rival's own natural top speed
        this.rivalNaturalMax = this.activeRival.normalTopSpeed || 38;
        const roll = 0.95 + Math.random() * 0.06;
        this.rivalRaceTopSpeed = Math.min(player.spec.maxSpeed * roll, this.rivalNaturalMax);
        this.activeRival.raceAccel = Math.min(34, Math.max(18, player.spec.acceleration * (0.93 + Math.random() * 0.1)));
        this.activeRival.speed = this.rivalRaceTopSpeed;
        this.activeRival.currentSpeed = 0;
      }
    } else if (this.state === RACE_STATE.RACING) {
      this.elapsedTime += dt;
      const r = this.activeRival;

      let targetSpd = this.rivalRaceTopSpeed;
      if (r.z > player.z + 20) {
        targetSpd = Math.min(this.rivalRaceTopSpeed * 1.03, this.rivalNaturalMax);
      } else if (r.z < player.z - 20) {
        targetSpd = this.rivalRaceTopSpeed * 0.97;
      }
      r.speed = targetSpd;
      if (r.laneChangeCooldown <= 0) r.laneSide = this.rivalLane;

      const prog = Math.min(RACE_DISTANCE_M, Math.max(0, this.startZ - player.z));
      const gap = Math.round(r.z - player.z);
      hud.updateRaceHud(player.z <= r.z ? '1ST' : '2ND', prog, gap);

      if (player.z <= this.finishZ || r.z <= this.finishZ) {
        this.state = RACE_STATE.FINISHED;
        this.postTimer = 4.5;
        this.playerWon = player.z <= r.z;
        const prize = this.playerWon ? 500 : 50;
        player.wallet += prize;
        if (this.playerWon) this.sound.playCash();
        hud.showRaceResult(this.playerWon, this.elapsedTime, prize);
        if (saveFn) saveFn(false);
      }
    } else if (this.state === RACE_STATE.FINISHED) {
      this.postTimer -= dt;
      if (this.postTimer <= 0) {
        this._resetToIdle(hud);
      }
    }
  }

  _resetToIdle(hud) {
    if (this.activeRival) {
      this.activeRival.isInRace = false;
      this.activeRival.raceAccel = 0;
      this.activeRival.speed = 30 + Math.random() * 6;
      this.activeRival = null;
    }
    this._clearGantries();
    this.state = RACE_STATE.IDLE;
    hud.hideRaceUi();
  }
}
