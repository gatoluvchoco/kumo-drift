// 8 Creative Blocky Voxel Cars with Unique 8-Bit & Lofi Sound Profiles
window.DRIFT = window.DRIFT || {};

window.DRIFT.Cars = (function () {
  const CATALOG = [
    {
      id: 'tofu86',
      name: 'TOFU 86',
      tagline: 'Panda Hatch • 8-Bit Purr',
      swatch: 'linear-gradient(135deg, #fff5e6 55%, #2b2435 55%)',
      primary: 0xfff3e0,
      secondary: 0x2b2435,
      accent: 0xff9a76,
      glass: 0x3b4d6b,
      underglow: 0xffb38a,
      sound: { wave: 'square', baseHz: 58, maxHz: 175, filterHz: 340, subMix: 0.45, turboChirp: false },
    },
    {
      id: 'sakura',
      name: 'SAKURA S15',
      tagline: 'GT Wing • Lofi Turbo',
      swatch: 'linear-gradient(135deg, #ff9ec4 60%, #fff5e6 60%)',
      primary: 0xff9ec4,
      secondary: 0xfff5e6,
      accent: 0x7ef2c8,
      glass: 0x2f2544,
      underglow: 0x7ef2c8,
      sound: { wave: 'triangle', baseHz: 68, maxHz: 215, filterHz: 460, subMix: 0.35, turboChirp: true },
    },
    {
      id: 'matcha',
      name: 'MATCHA KEI',
      tagline: 'Mini Truck • 8-Bit Put-Put',
      swatch: 'linear-gradient(135deg, #8ee0b5 60%, #a87458 60%)',
      primary: 0x8ee0b5,
      secondary: 0xf4ebd9,
      accent: 0xffd166,
      glass: 0x334756,
      underglow: 0xffd166,
      sound: { wave: 'square', baseHz: 48, maxHz: 145, filterHz: 280, subMix: 0.55, turboChirp: false },
    },
    {
      id: 'midnight',
      name: 'MIDNIGHT GTR',
      tagline: 'Widebody • Deep 8-Bit Bass',
      swatch: 'linear-gradient(135deg, #4b3d7a 60%, #ffd166 60%)',
      primary: 0x4b3d7a,
      secondary: 0x241c3d,
      accent: 0xffd166,
      glass: 0x1e1933,
      underglow: 0xb99aff,
      sound: { wave: 'sawtooth', baseHz: 46, maxHz: 158, filterHz: 320, subMix: 0.65, turboChirp: true },
    },
    {
      id: 'cybervan',
      name: 'LOFI CAMPER',
      tagline: 'Retro Van • Warm Tape Hum',
      swatch: 'linear-gradient(135deg, #a7d7c5 55%, #ff9a76 55%)',
      primary: 0xa7d7c5,
      secondary: 0xfff5e6,
      accent: 0xff9a76,
      glass: 0x384b68,
      underglow: 0xff9a76,
      sound: { wave: 'triangle', baseHz: 52, maxHz: 138, filterHz: 260, subMix: 0.5, turboChirp: false },
    },
    {
      id: 'pixelf1',
      name: 'PIXEL F1',
      tagline: 'Block Racer • NES High-Rev',
      swatch: 'linear-gradient(135deg, #ff6b6b 55%, #ffd166 55%)',
      primary: 0xff6b6b,
      secondary: 0x261f33,
      accent: 0xffd166,
      glass: 0x1e1a2b,
      underglow: 0xff6b6b,
      sound: { wave: 'square', baseHz: 95, maxHz: 310, filterHz: 580, subMix: 0.25, turboChirp: true },
    },
    {
      id: 'ramen',
      name: 'RAMEN BOX',
      tagline: 'Lantern Car • Retro Pulse',
      swatch: 'linear-gradient(135deg, #e86f5c 55%, #fff3d6 55%)',
      primary: 0xe86f5c,
      secondary: 0xfff3d6,
      accent: 0xffd166,
      glass: 0x2c2540,
      underglow: 0xffd166,
      sound: { wave: 'square', baseHz: 64, maxHz: 185, filterHz: 380, subMix: 0.4, turboChirp: false },
    },
    {
      id: 'goldcrown',
      name: 'GOLD CROWN',
      tagline: 'Royal Spec • Lofi Synth',
      swatch: 'linear-gradient(135deg, #ffd166 55%, #fff5e6 55%)',
      primary: 0xffd166,
      secondary: 0x2b203b,
      accent: 0x7ef2c8,
      glass: 0x221b38,
      underglow: 0xffd166,
      sound: { wave: 'sawtooth', baseHz: 72, maxHz: 230, filterHz: 440, subMix: 0.5, turboChirp: true },
    },
  ];

  function addBox(parent, w, h, d, color, x, y, z, opts) {
    const o = opts || {};
    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshStandardMaterial({
      color: color,
      roughness: o.roughness !== undefined ? o.roughness : 0.65,
      metalness: o.metalness !== undefined ? o.metalness : 0.12,
      emissive: o.emissive || 0x000000,
      emissiveIntensity: o.emissiveIntensity || 0,
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = o.shadow !== false;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function buildCar(carId) {
    const spec = CATALOG.find((c) => c.id === carId) || CATALOG[0];
    const root = new THREE.Group();
    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    // Lower chassis
    addBox(bodyGroup, 2.04, 0.32, 4.18, spec.secondary, 0, 0.46, 0);

    if (spec.id === 'matcha') {
      // Boxy Japanese Kei-truck cab + open wooden cargo bed + bonsai
      addBox(bodyGroup, 1.98, 0.52, 4.04, spec.primary, 0, 0.82, 0);
      addBox(bodyGroup, 1.88, 0.86, 1.65, spec.primary, 0, 1.48, -0.95);
      addBox(bodyGroup, 1.72, 0.56, 0.14, spec.glass, 0, 1.54, -1.74, { roughness: 0.2, metalness: 0.4 });
      addBox(bodyGroup, 1.92, 0.48, 0.95, spec.glass, 0, 1.52, -0.98, { roughness: 0.2, metalness: 0.4 });
      addBox(bodyGroup, 1.82, 0.12, 1.55, spec.secondary, 0, 1.96, -0.95);
      addBox(bodyGroup, 1.84, 0.14, 1.95, 0x9e6b4f, 0, 1.06, 0.95);
      addBox(bodyGroup, 0.12, 0.42, 1.96, spec.primary, -0.92, 1.24, 0.95);
      addBox(bodyGroup, 0.12, 0.42, 1.96, spec.primary, 0.92, 1.24, 0.95);
      addBox(bodyGroup, 1.96, 0.42, 0.12, spec.primary, 0, 1.24, 1.92);
      addBox(bodyGroup, 0.72, 0.58, 0.72, 0xc98a5b, -0.36, 1.38, 0.78);
      addBox(bodyGroup, 0.55, 0.36, 0.55, 0xe8b87d, 0.42, 1.28, 1.25);
      addBox(bodyGroup, 0.36, 0.24, 0.36, 0x5da678, 0.42, 1.66, 1.25);
      addBox(bodyGroup, 0.1, 0.2, 0.1, 0x6e4736, 0.42, 1.52, 1.25);
    } else if (spec.id === 'cybervan') {
      // Cozy Lofi Retro Camper Van with side awning & rooftop surfboard/cassette
      addBox(bodyGroup, 2.08, 0.65, 4.2, spec.primary, 0, 0.92, 0);
      addBox(bodyGroup, 2.02, 0.88, 3.85, spec.secondary, 0, 1.66, 0.08);
      // Wraparound windows
      addBox(bodyGroup, 1.82, 0.52, 0.14, spec.glass, 0, 1.68, -1.86, { roughness: 0.2, metalness: 0.4 });
      addBox(bodyGroup, 2.08, 0.48, 2.95, spec.glass, 0, 1.68, 0.15, { roughness: 0.2, metalness: 0.4 });
      // Stripe
      addBox(bodyGroup, 2.12, 0.16, 4.22, spec.accent, 0, 1.22, 0);
      // Roof rack + pastel luggage & surfboard
      addBox(bodyGroup, 1.6, 0.12, 2.4, 0x3a2e4d, 0, 2.16, 0.2);
      addBox(bodyGroup, 0.68, 0.34, 0.9, 0xffd166, -0.35, 2.38, 0.5);
      addBox(bodyGroup, 0.48, 0.1, 2.5, 0xff7eb3, 0.42, 2.28, 0.1);
    } else if (spec.id === 'pixelf1') {
      // Blocky Open-Wheel Formula Drift Car!
      addBox(bodyGroup, 1.25, 0.48, 3.9, spec.primary, 0, 0.78, 0.05);
      // Side pods
      addBox(bodyGroup, 2.05, 0.42, 1.65, spec.primary, 0, 0.76, 0.2);
      addBox(bodyGroup, 0.45, 0.36, 0.2, spec.secondary, -0.82, 0.76, -0.62);
      addBox(bodyGroup, 0.45, 0.36, 0.2, spec.secondary, 0.82, 0.76, -0.62);
      // Front wing
      addBox(bodyGroup, 2.35, 0.12, 0.55, spec.accent, 0, 0.48, -2.05);
      // Cockpit + blocky helmet
      addBox(bodyGroup, 0.92, 0.32, 1.05, spec.secondary, 0, 1.12, 0.22);
      addBox(bodyGroup, 0.52, 0.48, 0.52, 0xfff5e6, 0, 1.38, 0.18);
      addBox(bodyGroup, 0.48, 0.18, 0.14, 0x2b2435, 0, 1.42, -0.06);
      // Tall F1 rear wing
      addBox(bodyGroup, 0.14, 0.65, 0.25, spec.secondary, -0.58, 1.25, 1.85);
      addBox(bodyGroup, 0.14, 0.65, 0.25, spec.secondary, 0.58, 1.25, 1.85);
      addBox(bodyGroup, 2.15, 0.14, 0.48, spec.accent, 0, 1.6, 1.88);
    } else if (spec.id === 'ramen') {
      // Cute tall boxy delivery car with glowing rooftop ramen lantern!
      addBox(bodyGroup, 2.0, 0.6, 4.0, spec.primary, 0, 0.9, 0);
      addBox(bodyGroup, 1.88, 0.92, 2.8, spec.secondary, 0, 1.62, 0.3);
      addBox(bodyGroup, 1.72, 0.54, 0.14, spec.glass, 0, 1.64, -1.12, { roughness: 0.2, metalness: 0.4 });
      addBox(bodyGroup, 1.94, 0.48, 1.2, spec.glass, 0, 1.64, -0.45, { roughness: 0.2, metalness: 0.4 });
      // Glowing warm rooftop lantern sign
      addBox(bodyGroup, 0.85, 0.72, 0.85, 0xffe4a3, 0, 2.44, 0.1, {
        emissive: 0xffb347,
        emissiveIntensity: 0.9,
      });
      addBox(bodyGroup, 0.92, 0.14, 0.92, 0x2b2435, 0, 2.82, 0.1);
      addBox(bodyGroup, 0.92, 0.14, 0.92, 0x2b2435, 0, 2.08, 0.1);
    } else {
      // Coupe / Hatch / Hyper-Coupe family (tofu86, sakura, midnight, goldcrown)
      addBox(bodyGroup, 2.02, 0.56, 4.12, spec.primary, 0, 0.88, 0);
      addBox(bodyGroup, 0.55, 0.04, 1.45, spec.accent, 0, 1.18, -1.15);
      addBox(bodyGroup, 1.78, 0.62, 1.98, spec.primary, 0, 1.44, 0.12);
      addBox(bodyGroup, 1.82, 0.44, 1.62, spec.glass, 0, 1.46, 0.12, { roughness: 0.18, metalness: 0.45 });
      addBox(bodyGroup, 1.58, 0.44, 2.02, spec.glass, 0, 1.46, 0.12, { roughness: 0.18, metalness: 0.45 });

      if (spec.id === 'tofu86') {
        addBox(bodyGroup, 1.76, 0.08, 1.32, spec.secondary, 0, 1.19, -1.25);
        addBox(bodyGroup, 0.44, 0.2, 0.28, spec.primary, -0.64, 1.24, -1.82);
        addBox(bodyGroup, 0.44, 0.2, 0.28, spec.primary, 0.64, 1.24, -1.82);
        addBox(bodyGroup, 1.44, 0.08, 0.1, spec.secondary, 0, 1.8, -0.35);
        addBox(bodyGroup, 1.44, 0.08, 0.1, spec.secondary, 0, 1.8, 0.55);
        addBox(bodyGroup, 0.1, 0.08, 1.05, spec.secondary, -0.68, 1.8, 0.1);
        addBox(bodyGroup, 0.1, 0.08, 1.05, spec.secondary, 0.68, 1.8, 0.1);
        addBox(bodyGroup, 0.62, 0.26, 0.52, 0xff9a76, 0.2, 1.94, 0.15);
      } else if (spec.id === 'sakura') {
        addBox(bodyGroup, 0.12, 0.48, 0.18, spec.secondary, -0.72, 1.38, 1.78);
        addBox(bodyGroup, 0.12, 0.48, 0.18, spec.secondary, 0.72, 1.38, 1.78);
        addBox(bodyGroup, 2.16, 0.1, 0.36, spec.secondary, 0, 1.64, 1.82);
        addBox(bodyGroup, 0.08, 0.26, 0.42, spec.accent, -1.08, 1.64, 1.82);
        addBox(bodyGroup, 0.08, 0.26, 0.42, spec.accent, 1.08, 1.64, 1.82);
      } else if (spec.id === 'midnight') {
        addBox(bodyGroup, 2.24, 0.36, 0.96, spec.secondary, 0, 0.66, -1.25);
        addBox(bodyGroup, 2.24, 0.36, 0.96, spec.secondary, 0, 0.66, 1.25);
        addBox(bodyGroup, 2.02, 0.12, 0.34, spec.accent, 0, 1.44, 1.84);
        addBox(bodyGroup, 0.14, 0.32, 0.24, spec.secondary, -0.78, 1.26, 1.82);
        addBox(bodyGroup, 0.14, 0.32, 0.24, spec.secondary, 0.78, 1.26, 1.82);
      } else if (spec.id === 'goldcrown') {
        // Royal hyper-coupe with glowing mint halo wing & roof crown!
        addBox(bodyGroup, 2.24, 0.34, 4.18, spec.secondary, 0, 0.58, 0);
        addBox(bodyGroup, 2.22, 0.12, 0.38, spec.accent, 0, 1.62, 1.84, {
          emissive: spec.accent,
          emissiveIntensity: 0.7,
        });
        addBox(bodyGroup, 0.14, 0.48, 0.2, spec.secondary, -0.82, 1.38, 1.82);
        addBox(bodyGroup, 0.14, 0.48, 0.2, spec.secondary, 0.82, 1.38, 1.82);
        // Little blocky crown on the roof!
        addBox(bodyGroup, 0.8, 0.22, 0.6, 0xffd166, 0, 1.88, 0.1, { emissive: 0xffb703, emissiveIntensity: 0.45 });
        addBox(bodyGroup, 0.18, 0.24, 0.18, 0xffd166, -0.28, 2.08, 0.1, { emissive: 0xffb703, emissiveIntensity: 0.45 });
        addBox(bodyGroup, 0.18, 0.28, 0.18, 0xffd166, 0, 2.1, 0.1, { emissive: 0xffb703, emissiveIntensity: 0.45 });
        addBox(bodyGroup, 0.18, 0.24, 0.18, 0xffd166, 0.28, 2.08, 0.1, { emissive: 0xffb703, emissiveIntensity: 0.45 });
      }
    }

    // Warm glowing headlights
    addBox(bodyGroup, 0.42, 0.2, 0.12, 0xfff7cc, -0.66, 0.86, -2.06, {
      emissive: 0xffe49e,
      emissiveIntensity: 0.9,
      shadow: false,
    });
    addBox(bodyGroup, 0.42, 0.2, 0.12, 0xfff7cc, 0.66, 0.86, -2.06, {
      emissive: 0xffe49e,
      emissiveIntensity: 0.9,
      shadow: false,
    });

    // Brake lights
    const brakeMat = new THREE.MeshStandardMaterial({
      color: 0xff4d6d,
      emissive: 0xff2a55,
      emissiveIntensity: 0.55,
      roughness: 0.3,
    });
    const blL = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.12), brakeMat);
    blL.position.set(-0.64, 0.86, 2.06);
    bodyGroup.add(blL);
    const blR = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.12), brakeMat);
    blR.position.set(0.64, 0.86, 2.06);
    bodyGroup.add(blR);

    // Exhaust pipes
    addBox(bodyGroup, 0.16, 0.16, 0.26, 0xcbd2d9, -0.58, 0.38, 2.12);
    addBox(bodyGroup, 0.16, 0.16, 0.26, 0xcbd2d9, 0.58, 0.38, 2.12);

    // Underglow plate
    const glowMat = new THREE.MeshBasicMaterial({
      color: spec.underglow,
      transparent: true,
      opacity: 0.35,
    });
    const underglow = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 4.1), glowMat);
    underglow.rotation.x = -Math.PI / 2;
    underglow.position.y = 0.08;
    root.add(underglow);

    // 4 Chunky Blocky Wheels
    const wheelSpreadX = spec.id === 'pixelf1' ? 1.16 : 1.04;
    const wheelPositions = [
      { x: -wheelSpreadX, y: 0.38, z: -1.26, front: true },
      { x: wheelSpreadX, y: 0.38, z: -1.26, front: true },
      { x: -wheelSpreadX, y: 0.38, z: 1.26, front: false },
      { x: wheelSpreadX, y: 0.38, z: 1.26, front: false },
    ];

    const wheels = [];
    const frontWheelPivots = [];
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x201a28, roughness: 0.85 });
    const rimMat = new THREE.MeshStandardMaterial({ color: spec.accent, roughness: 0.4, metalness: 0.3 });

    wheelPositions.forEach((wp) => {
      const pivot = new THREE.Group();
      pivot.position.set(wp.x, wp.y, wp.z);
      root.add(pivot);

      const wheelMesh = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.72, 0.72), tireMat);
      tire.castShadow = true;
      wheelMesh.add(tire);

      const rim = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.38), rimMat);
      wheelMesh.add(rim);

      pivot.add(wheelMesh);
      wheels.push(wheelMesh);
      if (wp.front) frontWheelPivots.push(pivot);
    });

    return {
      spec,
      group: root,
      bodyGroup,
      wheels,
      frontWheelPivots,
      brakeMat,
      underglow,
    };
  }

  return { CATALOG, buildCar };
})();
