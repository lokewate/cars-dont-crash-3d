import * as THREE from 'three';

export const VEHICLES_CATALOG = [
  {
    id: 'starter_red',
    name: 'Red GT Cruiser',
    emoji: '🚗',
    color: 0xd32f2f,
    accent: 0x212121,
    bodyType: 'coupe',
    price: 0,
    maxSpeed: 45,
    reverseSpeed: 18,
    acceleration: 20,
    turnSpeed: 1.45,
    maxFuel: 2000,
    perk: 'Balanced standard handling',
    fareMultiplier: 1.0,
  },
  {
    id: 'yellow_taxi',
    name: 'Yellow City Cab 🚖',
    emoji: '🚖',
    color: 0xfbc02d,
    accent: 0x1a1a1a,
    bodyType: 'taxi',
    price: 200,
    maxSpeed: 50,
    reverseSpeed: 20,
    acceleration: 24,
    turnSpeed: 1.5,
    maxFuel: 2200,
    perk: '⭐ +30% Passenger Fare Tips',
    fareMultiplier: 1.3,
  },
  {
    id: 'blue_sedan',
    name: 'Blue Executive Sedan 🚙',
    emoji: '🚙',
    color: 0x1976d2,
    accent: 0x37474f,
    bodyType: 'sedan',
    price: 450,
    maxSpeed: 54,
    reverseSpeed: 22,
    acceleration: 27,
    turnSpeed: 1.45,
    maxFuel: 2600,
    perk: '🛡️ Extended 2.6 km Range & Smooth Glide',
    fareMultiplier: 1.15,
  },
  {
    id: 'toyota_supra',
    name: 'Toyota GR Supra 🏁',
    emoji: '🏁',
    color: 0xf5f5f5,
    accent: 0xd50000,
    bodyType: 'sport',
    price: 650,
    maxSpeed: 60,
    reverseSpeed: 24,
    acceleration: 32,
    turnSpeed: 1.6,
    maxFuel: 2700,
    perk: '🔥 Tuned Twin-Scroll Turbo Response',
    fareMultiplier: 1.2,
  },
  {
    id: 'byd_sealion_6',
    name: 'BYD Sealion 6 🌊',
    emoji: '🌊',
    color: 0x0288d1,
    accent: 0xe1f5fe,
    bodyType: 'suv',
    price: 750,
    maxSpeed: 57,
    reverseSpeed: 22,
    acceleration: 34,
    turnSpeed: 1.45,
    maxFuel: 3600,
    perk: '🔋 3.6 km Super Hybrid Range & +35% Tips',
    fareMultiplier: 1.35,
  },
  {
    id: 'police_interceptor',
    name: 'Police Interceptor 🚓',
    emoji: '🚓',
    color: 0x11161d,
    accent: 0xffffff,
    bodyType: 'police',
    price: 900,
    maxSpeed: 64,
    reverseSpeed: 25,
    acceleration: 36,
    turnSpeed: 1.55,
    maxFuel: 2800,
    perk: '🚨 High Pursuit Speed & Immunity Shield',
    fareMultiplier: 1.25,
  },
  {
    id: 'denza_b8',
    name: 'Denza B8 🚙',
    emoji: '🚙',
    color: 0x1b4332,
    accent: 0xffd54f,
    bodyType: 'box_suv',
    price: 1100,
    maxSpeed: 61,
    reverseSpeed: 24,
    acceleration: 38,
    turnSpeed: 1.48,
    maxFuel: 3800,
    perk: '👑 3.8 km Executive Range & +40% Tips',
    fareMultiplier: 1.4,
  },
  {
    id: 'porsche_911',
    name: 'Porsche 911 GT3 🏎️',
    emoji: '🏎️',
    color: 0xe0e6eb,
    accent: 0x151515,
    bodyType: 'gt3',
    price: 1400,
    maxSpeed: 70,
    reverseSpeed: 27,
    acceleration: 44,
    turnSpeed: 1.82,
    maxFuel: 3000,
    perk: '🎯 Precision Cornering & GT3 Aero',
    fareMultiplier: 1.45,
  },
  {
    id: 'gold_hypercar',
    name: 'Gold Apex Hypercar 🏎️',
    emoji: '🏎️',
    color: 0xffb300,
    accent: 0x1c1c1c,
    bodyType: 'hypercar',
    price: 1800,
    maxSpeed: 77,
    reverseSpeed: 28,
    acceleration: 49,
    turnSpeed: 1.72,
    maxFuel: 3200,
    perk: '⚡ 277 km/h Top Speed & Laser Aero',
    fareMultiplier: 1.5,
  },
  {
    id: 'lamborghini_aventador',
    name: 'Lamborghini 🐂',
    emoji: '🐂',
    color: 0x76ff03,
    accent: 0x121212,
    bodyType: 'wedge',
    price: 2200,
    maxSpeed: 82,
    reverseSpeed: 30,
    acceleration: 54,
    turnSpeed: 1.75,
    maxFuel: 3200,
    perk: '🚀 V12 Launch & +55% VIP Tips',
    fareMultiplier: 1.55,
  },
  {
    id: 'f1_car',
    name: 'Formula 1 🏁',
    emoji: '🏁',
    color: 0xff1744,
    accent: 0x151515,
    bodyType: 'f1',
    price: 3000,
    maxSpeed: 92,
    reverseSpeed: 32,
    acceleration: 64,
    turnSpeed: 1.98,
    maxFuel: 2900,
    perk: '🏆 Ultimate Speed, DRS & Grip',
    fareMultiplier: 1.65,
  },
];

export function getVehicleById(id) {
  return VEHICLES_CATALOG.find((v) => v.id === id) || VEHICLES_CATALOG[0];
}

// Builds a detailed 3D car mesh facing -Z (forward)
export function buildVehicleMesh(spec) {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: spec.color,
    metalness: spec.bodyType === 'hypercar' ? 0.85 : 0.45,
    roughness: spec.bodyType === 'hypercar' ? 0.18 : 0.28,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: spec.accent ?? 0x1b1b1b,
    metalness: 0.3,
    roughness: 0.5,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0d1b2a,
    metalness: 0.2,
    roughness: 0.08,
    transparent: true,
    opacity: 0.85,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xcfd8dc, metalness: 0.8, roughness: 0.25 });
  const headMat = new THREE.MeshBasicMaterial({ color: 0xe0f7fa });
  const brakeMat = new THREE.MeshBasicMaterial({ color: 0x550000 });

  const wheels = [];
  const brakeLights = [];
  let sirenRed = null;
  let sirenBlue = null;

  const isSuv = spec.bodyType === 'suv' || spec.bodyType === 'box_suv';
  const isF1 = spec.bodyType === 'f1';
  const isLow = spec.bodyType === 'hypercar' || spec.bodyType === 'wedge' || spec.bodyType === 'gt3';
  const isTruck = spec.bodyType === 'truck';

  const length = isTruck ? 7.2 : isF1 ? 5.1 : 4.5;
  const width = isTruck ? 2.35 : isF1 ? 2.0 : isSuv ? 2.05 : 1.92;
  const wheelR = isTruck ? 0.52 : isSuv ? 0.42 : 0.36;
  const wheelW = isF1 ? 0.42 : 0.28;

  if (isF1) {
    // Open-wheel Formula 1 monocoque + wings + halo
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.46, 4.3), paintMat);
    chassis.position.set(0, 0.42, 0);
    chassis.castShadow = true;
    bodyGroup.add(chassis);

    const sidepods = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.42, 2.0), paintMat);
    sidepods.position.set(0, 0.42, 0.2);
    sidepods.castShadow = true;
    bodyGroup.add(sidepods);

    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 1.4), paintMat);
    nose.position.set(0, 0.36, -2.15);
    bodyGroup.add(nose);

    const frontWing = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.1, 0.55), trimMat);
    frontWing.position.set(0, 0.2, -2.55);
    frontWing.castShadow = true;
    bodyGroup.add(frontWing);

    const rearWing = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.52), trimMat);
    rearWing.position.set(0, 1.08, 2.15);
    rearWing.castShadow = true;
    bodyGroup.add(rearWing);

    const wingPillar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.65, 0.35), trimMat);
    wingPillar.position.set(0, 0.75, 2.15);
    bodyGroup.add(wingPillar);

    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 16, 12),
      new THREE.MeshStandardMaterial({ color: 0xffd600, roughness: 0.2, metalness: 0.5 })
    );
    helmet.position.set(0, 0.78, 0.05);
    bodyGroup.add(helmet);

    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 8, 16, Math.PI), trimMat);
    halo.rotation.x = Math.PI / 2;
    halo.rotation.z = Math.PI;
    halo.position.set(0, 0.84, -0.05);
    bodyGroup.add(halo);
  } else if (isTruck) {
    // Cargo truck cab + box trailer
    const cab = new THREE.Mesh(new THREE.BoxGeometry(width, 1.65, 2.1), paintMat);
    cab.position.set(0, 1.15, -2.35);
    cab.castShadow = true;
    bodyGroup.add(cab);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(width * 0.86, 0.75, 0.1), glassMat);
    windshield.position.set(0, 1.45, -3.4);
    bodyGroup.add(windshield);

    const cargo = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.12, 2.25, 4.8),
      new THREE.MeshStandardMaterial({ color: 0xeceff1, roughness: 0.65 })
    );
    cargo.position.set(0, 1.5, 1.15);
    cargo.castShadow = true;
    bodyGroup.add(cargo);
  } else {
    // Main sculpted lower body
    const bodyH = isSuv ? 0.85 : isLow ? 0.56 : 0.68;
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(width, bodyH, length), paintMat);
    lowerBody.position.set(0, wheelR + bodyH * 0.45, 0);
    lowerBody.castShadow = true;
    lowerBody.receiveShadow = true;
    bodyGroup.add(lowerBody);

    // Cabin / Greenhouse
    const cabinW = width * 0.84;
    const cabinH = isSuv ? 0.68 : isLow ? 0.44 : 0.54;
    const cabinL = spec.bodyType === 'box_suv' ? 2.65 : isSuv ? 2.35 : 2.05;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(cabinW, cabinH, cabinL), glassMat);
    cabin.position.set(0, wheelR + bodyH + cabinH * 0.35 - 0.08, isLow ? 0.18 : 0.1);
    cabin.castShadow = true;
    bodyGroup.add(cabin);

    // Roof cap
    const roof = new THREE.Mesh(new THREE.BoxGeometry(cabinW * 0.94, 0.08, cabinL * 0.82), paintMat);
    roof.position.set(0, wheelR + bodyH + cabinH * 0.7 - 0.06, isLow ? 0.2 : 0.12);
    bodyGroup.add(roof);

    // Rear GT wing for sport/gt3/hypercar/wedge
    if (['sport', 'gt3', 'hypercar', 'wedge'].includes(spec.bodyType)) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, 0.08, 0.36), trimMat);
      wing.position.set(0, wheelR + bodyH + 0.36, length * 0.44);
      wing.castShadow = true;
      bodyGroup.add(wing);

      for (const sx of [-0.55, 0.55]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.22), trimMat);
        strut.position.set(sx, wheelR + bodyH + 0.18, length * 0.44);
        bodyGroup.add(strut);
      }
    }

    // Taxi roof sign
    if (spec.bodyType === 'taxi') {
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 0.22, 0.28),
        new THREE.MeshBasicMaterial({ color: 0xfff59d })
      );
      sign.position.set(0, wheelR + bodyH + cabinH * 0.7 + 0.08, -0.05);
      bodyGroup.add(sign);
    }

    // Police lightbar & white doors
    if (spec.bodyType === 'police') {
      const doors = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.02, bodyH * 0.88, 1.8),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
      );
      doors.position.set(0, wheelR + bodyH * 0.45, 0.05);
      bodyGroup.add(doors);

      sirenRed = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.16, 0.26),
        new THREE.MeshBasicMaterial({ color: 0xff1744 })
      );
      sirenRed.position.set(-0.32, wheelR + bodyH + cabinH * 0.7 + 0.06, 0.05);
      bodyGroup.add(sirenRed);

      sirenBlue = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.16, 0.26),
        new THREE.MeshBasicMaterial({ color: 0x00b0ff })
      );
      sirenBlue.position.set(0.32, wheelR + bodyH + cabinH * 0.7 + 0.06, 0.05);
      bodyGroup.add(sirenBlue);
    }
  }

  // Headlights (-Z front)
  const frontZ = -length * 0.5 - 0.01;
  const backZ = length * 0.5 + 0.01;
  if (!isF1) {
    for (const sx of [-width * 0.34, width * 0.34]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.06), headMat);
      hl.position.set(sx, wheelR + 0.28, frontZ);
      bodyGroup.add(hl);

      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.18, 0.06), brakeMat.clone());
      bl.position.set(sx, wheelR + 0.34, backZ);
      bodyGroup.add(bl);
      brakeLights.push(bl);
    }
  } else {
    const rainLight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.06), brakeMat.clone());
    rainLight.position.set(0, 0.46, 2.22);
    bodyGroup.add(rainLight);
    brakeLights.push(rainLight);
  }

  // 4 Wheels
  const wheelGeo = new THREE.CylinderGeometry(wheelR, wheelR, wheelW, 18);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(wheelR * 0.58, wheelR * 0.58, wheelW + 0.02, 12);
  rimGeo.rotateZ(Math.PI / 2);

  const axleX = isF1 ? width * 0.52 : width * 0.48;
  const frontAxleZ = isTruck ? -2.3 : -length * 0.32;
  const rearAxleZ = isTruck ? 2.1 : length * 0.32;

  for (const [wx, wz, isFront] of [
    [-axleX, frontAxleZ, true],
    [axleX, frontAxleZ, true],
    [-axleX, rearAxleZ, false],
    [axleX, rearAxleZ, false],
  ]) {
    const wPivot = new THREE.Group();
    wPivot.position.set(wx, wheelR, wz);
    const wMesh = new THREE.Mesh(wheelGeo, tireMat);
    wMesh.castShadow = true;
    const rMesh = new THREE.Mesh(rimGeo, rimMat);
    wPivot.add(wMesh, rMesh);
    root.add(wPivot);
    wheels.push({ pivot: wPivot, spinMesh: wMesh, isFront });
  }

  return { root, bodyGroup, wheels, brakeLights, sirenRed, sirenBlue };
}
