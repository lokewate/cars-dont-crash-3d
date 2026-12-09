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
    curveSegments: 8,
  });
  geo.translate(0, 0, -innerW * 0.5);
  // +X_shape -> -Z_world (front of car), +Y_shape -> +Y_world (up)
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function getSideProfile(bodyType, length) {
  const hL = length * 0.5;
  switch (bodyType) {
    case 'wedge': // Lamborghini angular stealth wedge
      return [
        [-hL, 0.28], [-hL * 0.92, 0.72], [-hL * 0.45, 0.92],
        [-hL * 0.08, 1.12], [hL * 0.24, 1.08], [hL * 0.75, 0.62],
        [hL, 0.34], [hL * 0.95, 0.24], [-hL * 0.92, 0.24],
      ];
    case 'hypercar': // Le Mans sleek low-slung hypercar
      return [
        [-hL, 0.32], [-hL * 0.95, 0.78], [-hL * 0.45, 0.86],
        [-hL * 0.12, 1.14], [hL * 0.22, 1.12], [hL * 0.68, 0.74],
        [hL, 0.36], [hL * 0.96, 0.24], [-hL * 0.94, 0.24],
      ];
    case 'gt3': // Porsche 911 iconic curved teardrop
      return [
        [-hL, 0.36], [-hL * 0.94, 0.86], [-hL * 0.52, 1.04],
        [-hL * 0.08, 1.28], [hL * 0.22, 1.25], [hL * 0.62, 0.84],
        [hL * 0.96, 0.62], [hL, 0.34], [hL * 0.92, 0.25], [-hL * 0.92, 0.25],
      ];
    case 'sport': // Toyota GR Supra long hood, double-bubble roof
      return [
        [-hL, 0.34], [-hL * 0.94, 0.88], [-hL * 0.62, 0.94],
        [-hL * 0.26, 1.24], [hL * 0.12, 1.24], [hL * 0.46, 0.88],
        [hL * 0.94, 0.68], [hL, 0.34], [hL * 0.92, 0.25], [-hL * 0.92, 0.25],
      ];
    case 'suv': // BYD Sealion 6 sleek crossover SUV
      return [
        [-hL, 0.42], [-hL * 0.94, 1.12], [-hL * 0.68, 1.56],
        [hL * 0.18, 1.58], [hL * 0.58, 1.12], [hL * 0.95, 0.94],
        [hL, 0.44], [hL * 0.92, 0.32], [-hL * 0.92, 0.32],
      ];
    case 'box_suv': // Denza B8 luxury boxy flagship SUV
      return [
        [-hL, 0.46], [-hL * 0.96, 1.62], [-hL * 0.72, 1.72],
        [hL * 0.24, 1.72], [hL * 0.54, 1.24], [hL * 0.96, 1.14],
        [hL, 0.48], [hL * 0.92, 0.34], [-hL * 0.94, 0.34],
      ];
    default: // Coupe / Sedan / Taxi / Police
      return [
        [-hL, 0.36], [-hL * 0.94, 0.88], [-hL * 0.64, 0.94],
        [-hL * 0.32, 1.32], [hL * 0.18, 1.32], [hL * 0.54, 0.92],
        [hL * 0.94, 0.74], [hL, 0.36], [hL * 0.92, 0.26], [-hL * 0.92, 0.26],
      ];
  }
}

// Builds a sculpted, realistic 3D car mesh facing -Z (forward)
export function buildVehicleMesh(spec) {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: spec.color,
    metalness: spec.bodyType === 'hypercar' ? 0.85 : 0.48,
    roughness: spec.bodyType === 'hypercar' ? 0.16 : 0.24,
    clearcoat: 0.95,
    clearcoatRoughness: 0.1,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: spec.accent ?? 0x181818,
    metalness: 0.35,
    roughness: 0.45,
  });
  const carbonMat = new THREE.MeshStandardMaterial({ color: 0x161a1e, metalness: 0.25, roughness: 0.55 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdce4ec, metalness: 0.9, roughness: 0.18 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1622,
    metalness: 0.15,
    roughness: 0.06,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.88,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.86 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xd8e0e8, metalness: 0.85, roughness: 0.22 });
  const caliperMat = new THREE.MeshStandardMaterial({
    color: ['gt3', 'sport', 'f1', 'wedge'].includes(spec.bodyType) ? 0xe53935 : 0xffb300,
    roughness: 0.35,
  });
  const headMat = new THREE.MeshBasicMaterial({ color: 0xe6fbff });
  const brakeMat = new THREE.MeshBasicMaterial({ color: 0x550000 });

  const wheels = [];
  const brakeLights = [];
  let sirenRed = null;
  let sirenBlue = null;

  const isSuv = spec.bodyType === 'suv' || spec.bodyType === 'box_suv';
  const isF1 = spec.bodyType === 'f1';
  const isLow = ['hypercar', 'wedge', 'gt3'].includes(spec.bodyType);
  const isTruck = spec.bodyType === 'truck';

  const length = isTruck ? 7.2 : isF1 ? 5.2 : 4.6;
  const width = isTruck ? 2.35 : isF1 ? 2.02 : isSuv ? 2.06 : 1.94;
  const wheelR = isTruck ? 0.52 : isSuv ? 0.43 : 0.36;
  const wheelW = isF1 ? 0.42 : 0.28;

  if (isF1) {
    // Open-wheel Formula 1 monocoque + sculpted sidepods + multi-element wings + halo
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

    // Carbon floor
    const floor = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.06, 3.0), carbonMat);
    floor.position.set(0, 0.16, 0.2);
    bodyGroup.add(floor);

    // Multi-element Front Wing + Endplates
    const frontWing = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.56), carbonMat);
    frontWing.position.set(0, 0.18, -2.55);
    frontWing.castShadow = true;
    bodyGroup.add(frontWing);
    for (const sx of [-1.08, 1.08]) {
      const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.62), paintMat);
      endplate.position.set(sx, 0.26, -2.55);
      bodyGroup.add(endplate);
    }

    // Rear DRS Wing + Endplates
    const rearWing = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.1, 0.5), carbonMat);
    rearWing.position.set(0, 1.12, 2.2);
    rearWing.castShadow = true;
    bodyGroup.add(rearWing);
    for (const sx of [-0.94, 0.94]) {
      const rEnd = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 0.56), paintMat);
      rEnd.position.set(sx, 0.88, 2.2);
      bodyGroup.add(rEnd);
    }

    // Suspension wishbones
    for (const wz of [-1.62, 1.55]) {
      const wishbone = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.05, 0.16), carbonMat);
      wishbone.position.set(0, wheelR, wz);
      bodyGroup.add(wishbone);
    }

    // Driver Helmet & Titanium Halo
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
  } else if (isTruck) {
    // Sculpted Truck Cab + Framed Cargo Trailer
    const cabGeo = createExtrudedProfile(
      [[-3.4, 0.44], [-3.4, 1.95], [-2.1, 2.02], [-1.45, 1.4], [-1.25, 0.52], [-3.4, 0.44]],
      width,
      0.08
    );
    // Use standard cab orientation (front at -Z)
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
    // Sculpted Beveled Automotive Body Profile
    const profilePts = getSideProfile(spec.bodyType, length);
    const bodyGeo = createExtrudedProfile(profilePts, width, 0.09);
    const bodyMesh = new THREE.Mesh(bodyGeo, paintMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    bodyGroup.add(bodyMesh);

    // Carbon Front Splitter & Side Skirts
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(width * 0.98, 0.08, 0.38), carbonMat);
    splitter.position.set(0, 0.23, -length * 0.48);
    bodyGroup.add(splitter);

    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(width * 0.92, 0.14, 0.25), carbonMat);
    diffuser.position.set(0, 0.26, length * 0.48);
    bodyGroup.add(diffuser);

    // Raked Windshield & Rear Glass
    const winW = width * 0.78;
    const fGlass = new THREE.Mesh(new THREE.BoxGeometry(winW, 0.06, isSuv ? 0.95 : 1.05), glassMat);
    fGlass.position.set(0, isSuv ? 1.38 : isLow ? 1.0 : 1.15, -length * 0.2);
    fGlass.rotation.x = isLow ? 0.42 : isSuv ? 0.58 : 0.48;
    bodyGroup.add(fGlass);

    const rGlass = new THREE.Mesh(new THREE.BoxGeometry(winW * 0.95, 0.06, isSuv ? 0.85 : 1.1), glassMat);
    rGlass.position.set(0, isSuv ? 1.42 : isLow ? 1.0 : 1.16, length * 0.22);
    rGlass.rotation.x = isLow ? -0.34 : isSuv ? -0.62 : -0.44;
    bodyGroup.add(rGlass);

    // Panoramic Sunroof for SUVs & Hypercars
    if (isSuv || isLow) {
      const roofGlass = new THREE.Mesh(new THREE.BoxGeometry(winW * 0.86, 0.05, isSuv ? 1.65 : 0.85), glassMat);
      roofGlass.position.set(0, isSuv ? (spec.bodyType === 'box_suv' ? 1.73 : 1.59) : 1.14, 0.02);
      bodyGroup.add(roofGlass);
    }

    // Side Mirrors
    for (const sx of [-width * 0.53, width * 0.53]) {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.16), paintMat);
      mirror.position.set(sx, isSuv ? 1.24 : 0.92, -length * 0.18);
      bodyGroup.add(mirror);
    }

    // Front Grille
    const grille = new THREE.Mesh(new THREE.BoxGeometry(width * 0.56, 0.18, 0.08), carbonMat);
    grille.position.set(0, 0.42, -length * 0.495);
    bodyGroup.add(grille);

    // Twin Chrome Exhaust Tips
    for (const sx of [-width * 0.28, width * 0.28]) {
      const ex = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.18, 10), chromeMat);
      ex.rotation.x = Math.PI / 2;
      ex.position.set(sx, 0.26, length * 0.5);
      bodyGroup.add(ex);
    }

    // Roof Rails for BYD Sealion 6 & Denza B8
    if (isSuv) {
      const railMat = spec.bodyType === 'box_suv'
        ? new THREE.MeshStandardMaterial({ color: 0xffd54f, metalness: 0.7, roughness: 0.25 })
        : chromeMat;
      const railY = spec.bodyType === 'box_suv' ? 1.76 : 1.62;
      for (const sx of [-width * 0.36, width * 0.36]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 2.2), railMat);
        rail.position.set(sx, railY, 0.15);
        bodyGroup.add(rail);
      }
    }

    // Rear Mounted Spare Tire Box for Denza B8
    if (spec.bodyType === 'box_suv') {
      const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 16), carbonMat);
      spare.rotation.x = Math.PI / 2;
      spare.position.set(0, 1.05, length * 0.52);
      bodyGroup.add(spare);
    }

    // Rear GT Wing for Sport / Porsche GT3 / Hypercar / Lamborghini
    if (['sport', 'gt3', 'hypercar', 'wedge'].includes(spec.bodyType)) {
      const wingY = isLow ? 1.06 : 1.18;
      const wing = new THREE.Mesh(new THREE.BoxGeometry(width * 0.98, 0.07, 0.34), carbonMat);
      wing.position.set(0, wingY, length * 0.43);
      wing.castShadow = true;
      bodyGroup.add(wing);

      for (const sx of [-0.52, 0.52]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.18), carbonMat);
        strut.position.set(sx, wingY - 0.15, length * 0.43);
        bodyGroup.add(strut);
      }
    }

    // Taxi Roof Sign
    if (spec.bodyType === 'taxi') {
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.2, 0.26),
        new THREE.MeshBasicMaterial({ color: 0xfff59d })
      );
      sign.position.set(0, 1.42, -0.05);
      bodyGroup.add(sign);
    }

    // Police White Doors, Push-Bar & Strobe Lightbar
    if (spec.bodyType === 'police') {
      const doors = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.03, 0.56, 1.75),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28 })
      );
      doors.position.set(0, 0.64, 0.02);
      bodyGroup.add(doors);

      const pushBar = new THREE.Mesh(new THREE.BoxGeometry(width * 0.55, 0.32, 0.14), carbonMat);
      pushBar.position.set(0, 0.46, -length * 0.52);
      bodyGroup.add(pushBar);

      sirenRed = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.26), new THREE.MeshBasicMaterial({ color: 0xff1744 }));
      sirenRed.position.set(-0.32, 1.4, 0.02);
      bodyGroup.add(sirenRed);

      sirenBlue = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.26), new THREE.MeshBasicMaterial({ color: 0x00b0ff }));
      sirenBlue.position.set(0.32, 1.4, 0.02);
      bodyGroup.add(sirenBlue);
    }
  }

  // Headlights & Taillights
  const frontZ = -length * 0.5 + 0.02;
  const backZ = length * 0.5 - 0.02;
  if (!isF1) {
    const hlY = isSuv ? 0.78 : isLow ? 0.5 : 0.62;
    const blY = isSuv ? 0.92 : isLow ? 0.58 : 0.72;
    for (const sx of [-width * 0.34, width * 0.34]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.13, 0.08), headMat);
      hl.position.set(sx, hlY, frontZ);
      bodyGroup.add(hl);

      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.08), brakeMat.clone());
      bl.position.set(sx, blY, backZ);
      bodyGroup.add(bl);
      brakeLights.push(bl);
    }
  } else {
    const rainLight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.06), brakeMat.clone());
    rainLight.position.set(0, 0.46, 2.25);
    bodyGroup.add(rainLight);
    brakeLights.push(rainLight);
  }

  // 4 Detailed Wheels (Tire + Alloy Rim + Spokes + Brake Caliper)
  const wheelGeo = new THREE.CylinderGeometry(wheelR, wheelR, wheelW, 22);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(wheelR * 0.64, wheelR * 0.64, wheelW + 0.02, 16);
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

    // 5 alloy spokes
    for (let s = 0; s < 5; s++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(wheelW + 0.03, wheelR * 1.18, 0.05), carbonMat);
      spoke.rotation.x = (s * Math.PI) / 5;
      wMesh.add(spoke);
    }

    // Brake caliper (stationary inside wheel pivot)
    const caliper = new THREE.Mesh(new THREE.BoxGeometry(wheelW * 0.6, wheelR * 0.48, wheelR * 0.42), caliperMat);
    caliper.position.set(wx > 0 ? -0.04 : 0.04, wheelR * 0.22, -wheelR * 0.22);

    wPivot.add(wMesh, caliper);
    root.add(wPivot);
    wheels.push({ pivot: wPivot, spinMesh: wMesh, isFront });
  }

  return { root, bodyGroup, wheels, brakeLights, sirenRed, sirenBlue };
}
