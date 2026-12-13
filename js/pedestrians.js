import * as THREE from 'three';
import * as Track from './track.js';
import { buildVehicleMesh } from './vehicles.js';

const SHIRT_COLORS = [0x1e88e5, 0x6d4c41, 0x37474f, 0x2e7d32, 0xc62828];
const SKIN_COLORS = [0xf5cfa0, 0xd49b6a, 0x8d5524];

function buildPedestrianMesh(seedIdx) {
  const g = new THREE.Group();
  const shirt = SHIRT_COLORS[seedIdx % SHIRT_COLORS.length];
  const skin = SKIN_COLORS[seedIdx % SKIN_COLORS.length];

  const shirtMat = new THREE.MeshStandardMaterial({ color: shirt, roughness: 0.7 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x263238, roughness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x211812, roughness: 0.9 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.26), shirtMat);
  torso.position.y = 1.08;
  torso.castShadow = true;
  g.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), skinMat);
  head.position.y = 1.56;
  head.castShadow = true;
  g.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.178, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
  hair.position.y = 1.58;
  g.add(hair);

  // Backpack on half of pedestrians
  if (seedIdx % 2 === 0) {
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.42, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xd84315, roughness: 0.75 })
    );
    pack.position.set(0, 1.1, 0.19);
    g.add(pack);
  }

  // Articulated legs & arms
  const legGeo = new THREE.BoxGeometry(0.16, 0.72, 0.18);
  legGeo.translate(0, -0.36, 0);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.12, 0.78, 0);
  leftLeg.castShadow = true;
  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.12, 0.78, 0);
  rightLeg.castShadow = true;
  g.add(leftLeg, rightLeg);

  const armGeo = new THREE.BoxGeometry(0.13, 0.52, 0.14);
  armGeo.translate(0, -0.24, 0);
  const leftArm = new THREE.Mesh(armGeo, shirtMat);
  leftArm.position.set(-0.31, 1.3, 0);
  const rightArm = new THREE.Mesh(armGeo, shirtMat);
  rightArm.position.set(0.31, 1.3, 0);
  g.add(leftArm, rightArm);

  return { group: g, leftLeg, rightLeg, leftArm, rightArm };
}

export class PedestrianManager {
  constructor(scene) {
    this.scene = scene;
    this.pedestrians = [];
    this.spawnedCrosswalks = new Set();
    this.penalizedCrosswalks = new Set();
    this.policeMesh = null;
    this.sirenTimer = 0;
  }

  update(dt, playerZ, isRaceActive, trafficLights = null) {
    if (isRaceActive) {
      this.clearAll();
      return;
    }

    // Spawn pedestrians 30m to 180m ahead
    const kMin = Math.floor((Track.CROSSWALK_START_Z - (playerZ - 30)) / Track.CROSSWALK_INTERVAL);
    const kMax = Math.ceil((Track.CROSSWALK_START_Z - (playerZ - 180)) / Track.CROSSWALK_INTERVAL);
    for (let k = Math.max(0, kMin); k <= kMax; k++) {
      if (!this.spawnedCrosswalks.has(k)) {
        this.spawnedCrosswalks.add(k);
        const cwZ = Track.getCrosswalkZ(k);
        const meshData = buildPedestrianMesh(k);
        const dir = k % 2 === 0 ? 1 : -1;
        this.scene.add(meshData.group);
        this.pedestrians.push({
          crosswalkIdx: k,
          crosswalkZ: cwZ,
          direction: dir,
          walkProgress: dir > 0 ? -9.5 : 9.5,
          walkSpeed: 2.2 + Math.random() * 0.8,
          animTime: 0,
          isHit: false,
          meshData,
        });
      }
    }

    // Update walking pedestrians (wait on curb when light is green/yellow)
    for (let i = this.pedestrians.length - 1; i >= 0; i--) {
      const p = this.pedestrians[i];
      const phase = trafficLights ? trafficLights.getPhaseAt(p.crosswalkIdx, isRaceActive) : 'red';
      const onRoad = Math.abs(p.walkProgress) < 7.8;
      const canWalk = phase === 'red' || onRoad;

      if (canWalk) {
        const spd = onRoad && phase !== 'red' ? p.walkSpeed * 1.65 : p.walkSpeed;
        p.walkProgress += p.direction * spd * dt;
        p.animTime += dt * 7.5;
      }

      const cx = Track.getRoadCenterX(p.crosswalkZ);
      const n = Track.getRoadNormal(p.crosswalkZ);
      p.meshData.group.position.set(cx + n.x * p.walkProgress, 0, p.crosswalkZ + n.z * p.walkProgress);
      const walkYaw = Math.atan2(-n.x * p.direction, -n.z * p.direction);
      p.meshData.group.rotation.y = walkYaw;

      const swing = canWalk ? Math.sin(p.animTime) * 0.55 : 0;
      p.meshData.leftLeg.rotation.x = swing;
      p.meshData.rightLeg.rotation.x = -swing;
      p.meshData.leftArm.rotation.x = -swing * 0.7;
      p.meshData.rightArm.rotation.x = swing * 0.7;

      if (Math.abs(p.walkProgress) > 11.5 || p.crosswalkZ - playerZ > 45) {
        this.scene.remove(p.meshData.group);
        this.pedestrians.splice(i, 1);
      }
    }

    // Police strobe animation
    if (this.policeMesh) {
      this.sirenTimer += dt;
      const redOn = (this.sirenTimer % 0.24) < 0.12;
      if (this.policeMesh.sirenRed) this.policeMesh.sirenRed.material.color.setHex(redOn ? 0xff1744 : 0x330000);
      if (this.policeMesh.sirenBlue) this.policeMesh.sirenBlue.material.color.setHex(redOn ? 0x001133 : 0x00b0ff);
    }
  }

  clearAll() {
    for (const p of this.pedestrians) {
      this.scene.remove(p.meshData.group);
    }
    this.pedestrians = [];
  }

  summonPolice(playerX, playerZ, playerYaw) {
    this.dismissPolice();
    this.policeMesh = buildVehicleMesh({ color: 0x11161d, accent: 0xffffff, bodyType: 'police' });
    this.policeMesh.root.position.set(playerX + 3.2, 0, playerZ + 5.5);
    this.policeMesh.root.rotation.y = playerYaw - 0.25;
    this.scene.add(this.policeMesh.root);
    this.sirenTimer = 0;
    this.clearAll();
  }

  dismissPolice() {
    if (this.policeMesh) {
      this.scene.remove(this.policeMesh.root);
      this.policeMesh = null;
    }
  }
}
