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
    id: 'nissan_gtr',
    name: 'Nissan GT-R R35 🔥',
    emoji: '🔥',
    color: 0x1565c0,
    accent: 0x111111,
    bodyType: 'sport',
    price: 950,
    maxSpeed: 66,
    reverseSpeed: 25,
    acceleration: 41,
    turnSpeed: 1.66,
    maxFuel: 3000,
    perk: '🌀 AWD Twin-Turbo Launch & +35% Tips',
    fareMultiplier: 1.35,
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
    id: 'bmw_m4',
    name: 'BMW M4 Competition 🏁',
    emoji: '🏁',
    color: 0x1b6b46,
    accent: 0x151515,
    bodyType: 'sport',
    price: 1200,
    maxSpeed: 68,
    reverseSpeed: 26,
    acceleration: 42,
    turnSpeed: 1.7,
    maxFuel: 3100,
    perk: '⚡ Carbon Roof & Precision M-Drift',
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
    id: 'mercedes_amg_gt',
    name: 'Mercedes-AMG GT 🏁',
    emoji: '🏁',
    color: 0xb0bec5,
    accent: 0x1c1c1c,
    bodyType: 'gt3',
    price: 1550,
    maxSpeed: 73,
    reverseSpeed: 27,
    acceleration: 46,
    turnSpeed: 1.74,
    maxFuel: 3200,
    perk: '⭐ Biturbo V8 Torque & +45% Tips',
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
    id: 'audi_r8',
    name: 'Audi R8 V10 ⚡',
    emoji: '⚡',
    color: 0x455a64,
    accent: 0xd50000,
    bodyType: 'wedge',
    price: 1950,
    maxSpeed: 79,
    reverseSpeed: 29,
    acceleration: 51,
    turnSpeed: 1.78,
    maxFuel: 3100,
    perk: '🔥 Quattro V10 Grip & +50% Tips',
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
    id: 'bugatti_chiron',
    name: 'Bugatti Chiron 💎',
    emoji: '💎',
    color: 0x0277bd,
    accent: 0x111111,
    bodyType: 'hypercar',
    price: 2600,
    maxSpeed: 87,
    reverseSpeed: 31,
    acceleration: 59,
    turnSpeed: 1.8,
    maxFuel: 3400,
    perk: '💎 Quad-Turbo W16 & +60% VIP Tips',
    fareMultiplier: 1.6,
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

function createExtrudedProfile(pts, width, bevelSize = 0.08) {
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    shape.lineTo(pts[i][0], pts[i][1]);
  }
  shape.closePath();

  const innerW = Math.max(0.2, width - bevelSize * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: innerW,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize: bevelSize * 0.8,
    bevelSegments: 3,
    curveSegments: 10,
  });
  geo.translate(0, 0, -innerW * 0.5);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function getLowerBodyProfile(bodyType, length) {
  const hL = length * 0.5;
  switch (bodyType) {
    case 'wedge':
      return [
        [-hL, 0.28], [-hL * 0.94, 0.82], [-hL * 0.25, 0.86],
        [hL * 0.4, 0.72], [hL, 0.36], [hL * 0.96, 0.24], [-hL * 0.92, 0.24],
      ];
    case 'hypercar':
      return [
        [-hL, 0.32], [-hL * 0.95, 0.80], [-hL * 0.25, 0.82],
        [hL * 0.38, 0.74], [hL, 0.38], [hL * 0.96, 0.24], [-hL * 0.94, 0.24],
      ];
    case 'gt3':
      return [
        [-hL, 0.36], [-hL * 0.94, 0.88], [-hL * 0.25, 0.90],
        [hL * 0.45, 0.82], [hL * 0.96, 0.62], [hL, 0.34], [hL * 0.92, 0.25], [-hL * 0.92, 0.25],
      ];
    case 'suv':
    case 'box_suv':
      return [
        [-hL, 0.44], [-hL * 0.95, 1.06], [hL * 0.45, 1.06],
        [hL * 0.96, 0.96], [hL, 0.46], [hL * 0.92, 0.32], [-hL * 0.94, 0.32],
      ];
    default:
      return [
        [-hL, 0.36], [-hL * 0.94, 0.88], [-hL * 0.2, 0.90],
        [hL * 0.48, 0.84], [hL * 0.95, 0.70], [hL, 0.36], [hL * 0.92, 0.26], [-hL * 0.92, 0.26],
      ];
  }
}

function getCabinProfile(bodyType, length) {
  const hL = length * 0.5;
  switch (bodyType) {
    case 'wedge':
      return [[-hL * 0.42, 0.80], [-hL * 0.08, 1.15], [hL * 0.24, 1.12], [hL * 0.62, 0.72]];
    case 'hypercar':
      return [[-hL * 0.46, 0.78], [-hL * 0.14, 1.16], [hL * 0.22, 1.14], [hL * 0.58, 0.72]];
    case 'gt3':
      return [[-hL * 0.58, 0.84], [-hL * 0.12, 1.30], [hL * 0.20, 1.28], [hL * 0.52, 0.80]];
    case 'sport':
      return [[-hL * 0.60, 0.86], [-hL * 0.26, 1.26], [hL * 0.12, 1.26], [hL * 0.44, 0.84]];
    case 'suv':
      return [[-hL * 0.86, 1.02], [-hL * 0.66, 1.56], [hL * 0.18, 1.58], [hL * 0.54, 1.02]];
    case 'box_suv':
      return [[-hL * 0.92, 1.02], [-hL * 0.82, 1.72], [hL * 0.24, 1.72], [hL * 0.52, 1.04]];
    default:
      return [[-hL * 0.62, 0.86], [-hL * 0.32, 1.33], [hL * 0.18, 1.33], [hL * 0.50, 0.84]];
  }
}

// Builds a multi-layered, realistic 3D car model facing -Z (forward)
export function buildVehicleMesh(spec) {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: spec.color,
    metalness: spec.bodyType === 'hypercar' ? 0.88 : 0.52,
    roughness: spec.bodyType === 'hypercar' ? 0.14 : 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: spec.accent ?? 0x181818,
    metalness: 0.35,
    roughness: 0.42,
  });
  const carbonMat = new THREE.MeshStandardMaterial({ color: 0x161a1e, metalness: 0.3, roughness: 0.5 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.15 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a141f,
    metalness: 0.1,
    roughness: 0.05,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.9,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.86 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xd8e0e8, metalness: 0.88, roughness: 0.2 });
  const caliperMat = new THREE.MeshStandardMaterial({
    color: ['gt3', 'sport', 'f1', 'wedge'].includes(spec.bodyType) ? 0xe53935 : 0xffb300,
    roughness: 0.32,
  });
  const headMat = new THREE.MeshBasicMaterial({ color: 0xecfeff });
  const drlMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const brakeMat = new THREE.MeshBasicMaterial({ color: 0x660000 });

  const wheels = [];
  const brakeLights = [];
  let sirenRed = null;
  let sirenBlue = null;

  const isSuv = spec.bodyType === 'suv' || spec.bodyType === 'box_suv';
  const isF1 = spec.bodyType === 'f1';
  const isLow = ['hypercar', 'wedge', 'gt3'].includes(spec.bodyType);
  const isTruck = spec.bodyType === 'truck' || spec.bodyType === 'tow_truck';
  const isTow = spec.bodyType === 'tow_truck';

  const length = isTruck ? 7.2 : isF1 ? 5.2 : 4.65;
  const width = isTruck ? 2.35 : isF1 ? 2.02 : isSuv ? 2.06 : 1.96;
  const wheelR = isTruck ? 0.52 : isSuv ? 0.43 : 0.36;
  const wheelW = isF1 ? 0.42 : 0.29;

  if (isF1) {
    const chassisGeo = createExtrudedProfile(
      [[-2.1, 0.22], [-1.6, 0.72], [-0.4, 0.82], [0.5, 0.68], [2.2, 0.34], [2.45, 0.22]],
      0.86,
      0.06
    );
    const chassis = new THREE.Mesh(chassisGeo, paintMat);
    chassis.castShadow = true;
    bodyGroup.add(chassis);

    const sidepodGeo = createExtrudedProfile(
      [[-1.1, 0.22], [-0.8, 0.62], [0.5, 0.66], [0.95, 0.44], [0.95, 0.22]],
      1.52,
      0.07
    );
    const sidepods = new THREE.Mesh(sidepodGeo, paintMat);
    sidepods.castShadow = true;
    bodyGroup.add(sidepods);

    const floor = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.06, 3.0), carbonMat);
    floor.position.set(0, 0.16, 0.2);
    bodyGroup.add(floor);

    const frontWing = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.56), carbonMat);
    frontWing.position.set(0, 0.18, -2.55);
    frontWing.castShadow = true;
    bodyGroup.add(frontWing);
    for (const sx of [-1.08, 1.08]) {
      const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.62), paintMat);
      endplate.position.set(sx, 0.26, -2.55);
      bodyGroup.add(endplate);
    }

    const rearWing = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.1, 0.5), carbonMat);
    rearWing.position.set(0, 1.12, 2.2);
    rearWing.castShadow = true;
    bodyGroup.add(rearWing);
    for (const sx of [-0.94, 0.94]) {
      const rEnd = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 0.56), paintMat);
      rEnd.position.set(sx, 0.88, 2.2);
      bodyGroup.add(rEnd);
    }

    for (const wz of [-1.62, 1.55]) {
      const wishbone = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.05, 0.16), carbonMat);
      wishbone.position.set(0, wheelR, wz);
      bodyGroup.add(wishbone);
    }

    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.21, 16, 12),
      new THREE.MeshStandardMaterial({ color: 0xffd600, roughness: 0.2, metalness: 0.55 })
    );
    helmet.position.set(0, 0.84, 0.05);
    bodyGroup.add(helmet);

    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.042, 8, 18, Math.PI), chromeMat);
    halo.rotation.x = Math.PI / 2;
    halo.rotation.z = Math.PI;
    halo.position.set(0, 0.9, -0.05);
    bodyGroup.add(halo);
  } else if (isTow) {
    // Realistic Wrecker / Flatbed Tow Truck
    // 1. Sculpted Truck Cab with sloped hood & windshield
    const cabGeo = createExtrudedProfile(
      [[-3.4, 0.44], [-3.4, 2.05], [-1.75, 2.08], [-1.25, 1.38], [-0.45, 1.24], [-0.35, 0.50], [-3.4, 0.44]],
      width,
      0.07
    );
    // Use clean multi-part cab + hood so front faces -Z
    const cab = new THREE.Mesh(new THREE.BoxGeometry(width, 1.45, 1.85), paintMat);
    cab.position.set(0, 1.24, -1.75);
    cab.castShadow = true;
    bodyGroup.add(cab);

    const hood = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, 0.88, 1.15), paintMat);
    hood.position.set(0, 0.92, -3.12);
    hood.castShadow = true;
    bodyGroup.add(hood);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(width * 0.86, 0.68, 0.1), glassMat);
    windshield.position.set(0, 1.56, -2.68);
    windshield.rotation.x = 0.18;
    bodyGroup.add(windshield);

    const grille = new THREE.Mesh(new THREE.BoxGeometry(width * 0.68, 0.56, 0.1), chromeMat);
    grille.position.set(0, 0.88, -3.68);
    bodyGroup.add(grille);

    const bumper = new THREE.Mesh(new THREE.BoxGeometry(width * 1.04, 0.26, 0.24), chromeMat);
    bumper.position.set(0, 0.46, -3.65);
    bodyGroup.add(bumper);

    // Side mirrors
    for (const sx of [-width * 0.54, width * 0.54]) {
      const mir = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.14), chromeMat);
      mir.position.set(sx, 1.48, -2.55);
      bodyGroup.add(mir);
    }

    // Amber Roof Beacon Lightbar
    const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.32), carbonMat);
    barBase.position.set(0, 2.0, -1.75);
    bodyGroup.add(barBase);
    sirenRed = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.28), new THREE.MeshBasicMaterial({ color: 0xffab00 }));
    sirenRed.position.set(-0.38, 2.1, -1.75);
    sirenBlue = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.28), new THREE.MeshBasicMaterial({ color: 0xff6d00 }));
    sirenBlue.position.set(0.38, 2.1, -1.75);
    bodyGroup.add(sirenRed, sirenBlue);

    // 2. Heavy-Duty Steel Flatbed Deck & Safety Rails
    const chassisRail = new THREE.Mesh(new THREE.BoxGeometry(width * 0.72, 0.28, 6.8), carbonMat);
    chassisRail.position.set(0, 0.52, 0.2);
    bodyGroup.add(chassisRail);

    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.08, 0.18, 4.3),
      new THREE.MeshStandardMaterial({ color: 0x263238, metalness: 0.55, roughness: 0.55 })
    );
    deck.position.set(0, 0.78, 1.35);
    deck.castShadow = true;
    deck.receiveShadow = true;
    bodyGroup.add(deck);

    const railMat = new THREE.MeshStandardMaterial({ color: 0xffd600, roughness: 0.4 });
    for (const sx of [-width * 0.52, width * 0.52]) {
      const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 4.3), railMat);
      sideRail.position.set(sx, 0.94, 1.35);
      bodyGroup.add(sideRail);
    }

    // 3. Angled Wrecker Boom, Winch & Rear Tow Stinger
    const headacheRack = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, 1.15, 0.14), carbonMat);
    headacheRack.position.set(0, 1.42, -0.72);
    headacheRack.castShadow = true;
    bodyGroup.add(headacheRack);

    const boomArm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 2.4), railMat);
    boomArm.position.set(0, 1.65, 2.15);
    boomArm.rotation.x = 0.42;
    boomArm.castShadow = true;
    bodyGroup.add(boomArm);

    const winch = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.65, 12), chromeMat);
    winch.rotation.z = Math.PI / 2;
    winch.position.set(0, 1.05, -0.45);
    bodyGroup.add(winch);

    const stinger = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.9), carbonMat);
    stinger.position.set(0, 0.42, 3.65);
    bodyGroup.add(stinger);
  } else if (isTruck) {
    const cab = new THREE.Mesh(new THREE.BoxGeometry(width, 1.65, 2.1), paintMat);
    cab.position.set(0, 1.18, -2.35);
    cab.castShadow = true;
    bodyGroup.add(cab);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(width * 0.86, 0.72, 0.1), glassMat);
    windshield.position.set(0, 1.48, -3.4);
    bodyGroup.add(windshield);

    const cargo = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.12, 2.28, 4.8),
      new THREE.MeshStandardMaterial({ color: 0xeceff1, roughness: 0.65 })
    );
    cargo.position.set(0, 1.52, 1.15);
    cargo.castShadow = true;
    bodyGroup.add(cargo);
  } else {
    // 1. Wide Sculpted Lower Chassis
    const lowerGeo = createExtrudedProfile(getLowerBodyProfile(spec.bodyType, length), width, 0.1);
    const lowerMesh = new THREE.Mesh(lowerGeo, paintMat);
    lowerMesh.castShadow = true;
    lowerMesh.receiveShadow = true;
    bodyGroup.add(lowerMesh);

    // 2. Narrower Tapered Cabin / Greenhouse (authentic tumblehome!)
    const cabinW = width * 0.74;
    const cabinGeo = createExtrudedProfile(getCabinProfile(spec.bodyType, length), cabinW, 0.07);
    const cabinMat = spec.id === 'bmw_m4' ? carbonMat : paintMat;
    const cabinMesh = new THREE.Mesh(cabinGeo, cabinMat);
    cabinMesh.castShadow = true;
    bodyGroup.add(cabinMesh);

    // Wraparound Dark Glass Greenhouse insert
    const glassGeo = createExtrudedProfile(getCabinProfile(spec.bodyType, length * 0.96), cabinW + 0.04, 0.03);
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    glassMesh.position.y = -0.03;
    bodyGroup.add(glassMesh);

    // 3. Flush Wheel Arch Lips (over all 4 wheels, aligned along Z)
    const archGeo = new THREE.CylinderGeometry(wheelR + 0.07, wheelR + 0.07, 0.14, 14, 1, false, -Math.PI / 2, Math.PI);
    archGeo.rotateZ(Math.PI / 2);
    for (const ax of [-width * 0.45, width * 0.45]) {
      for (const az of [-length * 0.31, length * 0.31]) {
        const arch = new THREE.Mesh(archGeo, paintMat);
        arch.position.set(ax, wheelR + 0.02, az);
        bodyGroup.add(arch);
      }
    }

    // 4. Carbon Front Splitter, Side Skirts & Rear Diffuser
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(width * 1.01, 0.07, 0.36), carbonMat);
    splitter.position.set(0, 0.22, -length * 0.49);
    bodyGroup.add(splitter);

    for (const sx of [-width * 0.49, width * 0.49]) {
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, length * 0.52), carbonMat);
      skirt.position.set(sx, 0.24, 0);
      bodyGroup.add(skirt);
    }

    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(width * 0.9, 0.16, 0.24), carbonMat);
    diffuser.position.set(0, 0.26, length * 0.485);
    bodyGroup.add(diffuser);

    // 5. Sleek Side Mirrors (tucked closely at A-pillars)
    for (const sx of [-width * 0.44, width * 0.44]) {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.08, 0.13), spec.id === 'audi_r8' ? trimMat : paintMat);
      mirror.position.set(sx, isSuv ? 1.18 : 0.92, -length * 0.18);
      bodyGroup.add(mirror);
    }

    // 6. Model-Specific Authentic Details
    // Front Grille (horseshoe for Bugatti, twin-kidney for BMW, Panamericana for AMG, standard intake otherwise)
    if (spec.id === 'bugatti_chiron') {
      const horseshoe = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 8, 14, Math.PI), chromeMat);
      horseshoe.position.set(0, 0.42, -length * 0.5);
      bodyGroup.add(horseshoe);
      // Signature C-line
      for (const sx of [-width * 0.505, width * 0.505]) {
        const cLine = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.48, 1.3), chromeMat);
        cLine.position.set(sx, 0.62, 0.1);
        bodyGroup.add(cLine);
      }
    } else if (spec.id === 'bmw_m4') {
      for (const gx of [-0.18, 0.18]) {
        const kidney = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.08), carbonMat);
        kidney.position.set(gx, 0.46, -length * 0.495);
        bodyGroup.add(kidney);
      }
    } else {
      const grille = new THREE.Mesh(new THREE.BoxGeometry(width * 0.56, 0.2, 0.08), carbonMat);
      grille.position.set(0, 0.42, -length * 0.495);
      bodyGroup.add(grille);
    }

    // Audi R8 contrasting sideblades
    if (spec.id === 'audi_r8') {
      for (const sx of [-width * 0.502, width * 0.502]) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.46, 0.72), trimMat);
        blade.position.set(sx, 0.64, 0.45);
        bodyGroup.add(blade);
      }
    }

    // Twin / Quad Exhaust Tips
    const exOffsets = ['gt3', 'wedge', 'hypercar', 'sport', 'audi_r8', 'bmw_m4', 'mercedes_amg_gt', 'nissan_gtr', 'bugatti_chiron'].includes(spec.id) || isLow
      ? [-width * 0.32, -width * 0.24, width * 0.24, width * 0.32]
      : [-width * 0.28, width * 0.28];
    for (const sx of exOffsets) {
      const ex = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 10), chromeMat);
      ex.rotation.x = Math.PI / 2;
      ex.position.set(sx, 0.26, length * 0.505);
      bodyGroup.add(ex);
    }

    // Roof Rails for SUVs
    if (isSuv) {
      const railMat = spec.bodyType === 'box_suv'
        ? new THREE.MeshStandardMaterial({ color: 0xffd54f, metalness: 0.75, roughness: 0.22 })
        : chromeMat;
      const railY = spec.bodyType === 'box_suv' ? 1.75 : 1.61;
      for (const sx of [-cabinW * 0.42, cabinW * 0.42]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 2.0), railMat);
        rail.position.set(sx, railY, -0.15);
        bodyGroup.add(rail);
      }
    }

    // Rear Mounted Spare Tire for Denza B8
    if (spec.bodyType === 'box_suv') {
      const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 18), carbonMat);
      spare.rotation.x = Math.PI / 2;
      spare.position.set(0, 1.05, length * 0.52);
      bodyGroup.add(spare);
    }

    // Rear GT Wing for Sport / GT3 / Hypercar / Wedge
    if (['sport', 'gt3', 'hypercar', 'wedge'].includes(spec.bodyType)) {
      const wingY = isLow ? 1.08 : 1.20;
      const wing = new THREE.Mesh(new THREE.BoxGeometry(width * 0.98, 0.06, 0.34), carbonMat);
      wing.position.set(0, wingY, length * 0.44);
      wing.castShadow = true;
      bodyGroup.add(wing);

      for (const sx of [-0.52, 0.52]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.16), carbonMat);
        strut.position.set(sx, wingY - 0.15, length * 0.44);
        bodyGroup.add(strut);
      }
    }

    // Taxi Roof Sign
    if (spec.bodyType === 'taxi') {
      const sign = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.2, 0.26), new THREE.MeshBasicMaterial({ color: 0xfff59d }));
      sign.position.set(0, 1.43, -0.15);
      bodyGroup.add(sign);
    }

    // Police White Doors, Bullbar & Strobe Lightbar
    if (spec.bodyType === 'police') {
      const doors = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.03, 0.52, 1.75),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.26 })
      );
      doors.position.set(0, 0.62, 0.02);
      bodyGroup.add(doors);

      const pushBar = new THREE.Mesh(new THREE.BoxGeometry(width * 0.55, 0.32, 0.14), carbonMat);
      pushBar.position.set(0, 0.46, -length * 0.52);
      bodyGroup.add(pushBar);

      sirenRed = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.26), new THREE.MeshBasicMaterial({ color: 0xff1744 }));
      sirenRed.position.set(-0.32, 1.41, -0.1);
      bodyGroup.add(sirenRed);

      sirenBlue = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.26), new THREE.MeshBasicMaterial({ color: 0x00b0ff }));
      sirenBlue.position.set(0.32, 1.41, -0.1);
      bodyGroup.add(sirenBlue);
    }
  }

  // Headlights & Taillights
  const frontZ = -length * 0.5 + 0.02;
  const backZ = length * 0.5 - 0.02;
  if (!isF1) {
    const hlY = isSuv ? 0.78 : isLow ? 0.52 : 0.64;
    const blY = isSuv ? 0.92 : isLow ? 0.60 : 0.72;
    for (const sx of [-width * 0.34, width * 0.34]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.13, 0.08), headMat);
      hl.position.set(sx, hlY, frontZ);
      const drl = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.035, 0.09), drlMat);
      drl.position.set(sx, hlY - 0.08, frontZ);
      bodyGroup.add(hl, drl);

      if (spec.id === 'nissan_gtr') {
        // Iconic GT-R quad round taillights
        for (const ox of [-0.12, 0.12]) {
          const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.08, 14), brakeMat.clone());
          ring.rotation.x = Math.PI / 2;
          ring.position.set(sx + ox, blY, backZ);
          bodyGroup.add(ring);
          brakeLights.push(ring);
        }
      } else {
        const bl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.13, 0.08), brakeMat.clone());
        bl.position.set(sx, blY, backZ);
        bodyGroup.add(bl);
        brakeLights.push(bl);
      }
    }
    // Full-width LED taillight bar for Porsche, BYD, Bugatti
    if (['porsche_911', 'byd_sealion_6', 'bugatti_chiron'].includes(spec.id)) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(width * 0.76, 0.055, 0.08), brakeMat.clone());
      bar.position.set(0, blY, backZ);
      bodyGroup.add(bar);
      brakeLights.push(bar);
    }
  } else {
    const rainLight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.06), brakeMat.clone());
    rainLight.position.set(0, 0.46, 2.25);
    bodyGroup.add(rainLight);
    brakeLights.push(rainLight);
  }

  // 4 Detailed Wheels (Tire + Alloy Rim + 5 Spokes + Brake Caliper)
  const wheelGeo = new THREE.CylinderGeometry(wheelR, wheelR, wheelW, 24);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(wheelR * 0.66, wheelR * 0.66, wheelW + 0.02, 18);
  rimGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(wheelR * 0.22, wheelR * 0.22, wheelW + 0.04, 12);
  hubGeo.rotateZ(Math.PI / 2);

  const axleX = isF1 ? width * 0.52 : width * 0.47;
  const frontAxleZ = isTruck ? -2.3 : -length * 0.31;
  const rearAxleZ = isTruck ? 2.1 : length * 0.31;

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
    const hMesh = new THREE.Mesh(hubGeo, carbonMat);
    wMesh.add(rMesh, hMesh);

    for (let s = 0; s < 5; s++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(wheelW + 0.03, wheelR * 1.22, 0.05), carbonMat);
      spoke.rotation.x = (s * Math.PI) / 5;
      wMesh.add(spoke);
    }

    const caliper = new THREE.Mesh(new THREE.BoxGeometry(wheelW * 0.6, wheelR * 0.48, wheelR * 0.42), caliperMat);
    caliper.position.set(wx > 0 ? -0.04 : 0.04, wheelR * 0.22, -wheelR * 0.22);

    wPivot.add(wMesh, caliper);
    root.add(wPivot);
    wheels.push({ pivot: wPivot, spinMesh: wMesh, isFront });
  }

  return { root, bodyGroup, wheels, brakeLights, sirenRed, sirenBlue };
}
