// 100 Progressive Lofi Blocky Drift Obby Stages (10 Zones x 10 Stages) with Dynamic Chunk Streaming
window.DRIFT = window.DRIFT || {};

window.DRIFT.Stages = (function () {
  const TOTAL_STAGES = 300;

  // 15 Cozy-to-Cosmic Lofi Sky Zones (20 stages per zone = 300 stages!)
  const THEMES = [
    { name: 'PEACH SUNSET',     sky: 0xf4b393, fog: 0xefa387, hemiSky: 0xffe4c4, hemiGround: 0x6b4b6e, sunColor: 0xffe3a8, sunIntensity: 1.05, roadTex: 'asphalt',       accent: 0xff9a76, leaf: 0xffa6c9 },
    { name: 'SAKURA DUSK',      sky: 0xc984b8, fog: 0xb976a9, hemiSky: 0xffd1e8, hemiGround: 0x4b335c, sunColor: 0xffc4d6, sunIntensity: 0.95, roadTex: 'asphalt',       accent: 0xff7eb3, leaf: 0xff9ec4 },
    { name: 'MIDNIGHT LOFI',    sky: 0x1e1a3a, fog: 0x262147, hemiSky: 0x8d86d6, hemiGround: 0x18132b, sunColor: 0xd7d2ff, sunIntensity: 0.85, roadTex: 'asphalt_night', accent: 0x7ef2c8, leaf: 0xb8f3de },
    { name: 'MATCHA DAWN',      sky: 0xa6d6c3, fog: 0x98cab6, hemiSky: 0xf5ffe8, hemiGround: 0x526b62, sunColor: 0xfff5c0, sunIntensity: 1.00, roadTex: 'asphalt',       accent: 0x7ef2c8, leaf: 0x8ee0b5 },
    { name: 'HONEY CAFE',       sky: 0xeec48c, fog: 0xe3b67c, hemiSky: 0xfff2d6, hemiGround: 0x6b4e3d, sunColor: 0xffe699, sunIntensity: 1.02, roadTex: 'asphalt',       accent: 0xffd166, leaf: 0xffb36b },
    { name: 'LAVENDER RAIN',    sky: 0x7d74b8, fog: 0x7067ab, hemiSky: 0xd8d2ff, hemiGround: 0x352e5c, sunColor: 0xe2dcff, sunIntensity: 0.88, roadTex: 'asphalt_night', accent: 0xb99aff, leaf: 0xd4c2ff },
    { name: 'RETRO ARCADE',     sky: 0x2b1942, fog: 0x352052, hemiSky: 0xffa6e8, hemiGround: 0x1a102b, sunColor: 0x7ef2c8, sunIntensity: 0.92, roadTex: 'asphalt_night', accent: 0xff7eb3, leaf: 0x7ef2c8 },
    { name: 'NEON SHIBUYA',     sky: 0x192540, fog: 0x203052, hemiSky: 0x8cd9ff, hemiGround: 0x141b2e, sunColor: 0xff9a76, sunIntensity: 0.90, roadTex: 'asphalt_night', accent: 0xff9a76, leaf: 0xff7eb3 },
    { name: 'CLOUD CITADEL',    sky: 0x9fc5e8, fog: 0x8fb8de, hemiSky: 0xffffff, hemiGround: 0x5c6e8a, sunColor: 0xfff7cc, sunIntensity: 1.04, roadTex: 'asphalt',       accent: 0xffd166, leaf: 0xffc4d6 },
    { name: 'VAPOR SUMMIT',     sky: 0x6b58b8, fog: 0x7a65c7, hemiSky: 0xffccf2, hemiGround: 0x302359, sunColor: 0xffb3d9, sunIntensity: 0.98, roadTex: 'asphalt_night', accent: 0xffd166, leaf: 0xff9ec4 },
    { name: 'AMBER CANYON',     sky: 0xd97d54, fog: 0xcc6f47, hemiSky: 0xffd8b5, hemiGround: 0x542c24, sunColor: 0xffe082, sunIntensity: 1.04, roadTex: 'asphalt',       accent: 0xffd166, leaf: 0xff9a76 },
    { name: 'MINT GLACIER',     sky: 0x88d4d8, fog: 0x79c6cc, hemiSky: 0xe6ffff, hemiGround: 0x3a6470, sunColor: 0xffffff, sunIntensity: 1.02, roadTex: 'asphalt',       accent: 0x7ef2c8, leaf: 0xb8f3de },
    { name: 'STARLIGHT ORBIT',  sky: 0x121029, fog: 0x191638, hemiSky: 0x9ea3ff, hemiGround: 0x0d0a1f, sunColor: 0xc2d4ff, sunIntensity: 0.86, roadTex: 'asphalt_night', accent: 0xb99aff, leaf: 0x7ef2c8 },
    { name: 'COSMIC LOFI',      sky: 0x2c113b, fog: 0x38164a, hemiSky: 0xffa3d7, hemiGround: 0x170824, sunColor: 0xffd166, sunIntensity: 0.94, roadTex: 'asphalt_night', accent: 0xff7eb3, leaf: 0xffd166 },
    { name: 'ASTRAL CROWN',     sky: 0x1b1236, fog: 0x27194d, hemiSky: 0xffeaa7, hemiGround: 0x160d2b, sunColor: 0xfff3b0, sunIntensity: 1.00, roadTex: 'asphalt_night', accent: 0xffd166, leaf: 0x7ef2c8 },
  ];

  // Archetype pool by tier so difficulty escalates naturally across 100 levels
  const ARCHETYPE_INFO = {
    s_curve:        { label: 'Drift Boulevard', hint: 'Smooth steering + tap SPACE in corners to charge Drift Boost!' },
    hairpin:        { label: 'Hairpin Terrace', hint: 'Brake gently or hold SPACE to glide cleanly around the terrace.' },
    boost_hops:     { label: 'Cloud Hopper',    hint: 'Line up straight on the mint Boost Pads to clear the cloud gaps!' },
    slalom:         { label: 'Bonsai Slalom',   hint: 'Weave smoothly around the chunky voxel bonsai planters.' },
    moving_bridges: { label: 'Moving Bridges',  hint: 'Time your entry onto each floating wooden bridge!' },
    twin_split:     { label: 'Twin Split',      hint: 'Left: wide chill drift loop. Right: narrow boost shortcut!' },
    crumble_alley:  { label: 'Crumble Alley',   hint: 'Cracked orange tiles drop shortly after touch — keep rolling!' },
    sweeper_plaza:  { label: 'Sweeper Plaza',   hint: 'Steer around the giant rotating neon sweeper arms!' },
    ice_chicane:    { label: 'Ice Rink Drift',  hint: 'Frosted pastel ice is slippery — steer early and glide!' },
    spiral_climb:   { label: 'Spiral Ascent',   hint: 'Climb the wooden ramps higher into the lofi sky!' },
    piston_gauntlet:{ label: 'Bumper Gauntlet', hint: 'Slip past the sliding pastel pistons before they shove you!' },
    bounce_climb:   { label: 'Bounce & Bank',   hint: 'Hit the pink-gold Bounce Pads straight to hop up the islands!' },
    chaos_mix:      { label: 'Chaos Chicane',   hint: 'Crumble tiles, moving bridge & icy sweeper — stay sharp!' },
    summit_finale:  { label: 'Astral Crown 300', hint: 'STAGE 300 FINALE! Blast through the giant cassette arches to the Astral Crown!' },
  };

  // Deterministic pseudo-random helper so every one of the 100 stages is always identical
  function seeded(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function pickArchetype(idx) {
    if (idx === TOTAL_STAGES - 1) return 'summit_finale';
    // Hand-curated opening 12 stages introducing every mechanic one by one!
    const intro = [
      's_curve', 'hairpin', 'boost_hops', 'slalom', 'moving_bridges', 'twin_split',
      'crumble_alley', 'sweeper_plaza', 'ice_chicane', 'spiral_climb', 'piston_gauntlet', 'bounce_climb'
    ];
    if (idx < intro.length) return intro[idx];
    const all = [
      's_curve', 'hairpin', 'boost_hops', 'slalom', 'moving_bridges', 'twin_split',
      'crumble_alley', 'sweeper_plaza', 'ice_chicane', 'spiral_climb', 'piston_gauntlet', 'bounce_climb', 'chaos_mix'
    ];
    // Higher stages favor harder archetypes (crumble, sweeper, ice, pistons, bounce, chaos)
    const r = seeded(idx + 7);
    if (idx >= 70 && r < 0.28) return 'chaos_mix';
    if (idx >= 40 && r < 0.16) return 'chaos_mix';
    return all[(idx * 5 + Math.floor(r * 7)) % all.length];
  }

  // Precompute all 100 stage metadata + exact seamless anchor coordinates!
  const STAGE_META = [];
  const STAGE_ANCHORS = []; // length 101 (index 0..99 start of each stage, 100 = finish!)

  (function precomputeCourse() {
    let cx = 0;
    let cy = 0;
    let cz = 0;

    for (let i = 0; i < TOTAL_STAGES; i++) {
      const themeIdx = Math.min(THEMES.length - 1, Math.floor(i / 20));
      const arch = pickArchetype(i);
      const diff = i / (TOTAL_STAGES - 1); // 0.0 -> 1.0
      const dirSign = (seeded(i + 42) > 0.5 ? 1 : -1);
      const turnDir = cx > 35 ? -1 : cx < -35 ? 1 : dirSign;

      const info = ARCHETYPE_INFO[arch];
      const roman = i < 12 ? '' : ` ${Math.floor(i / 20) + 1}-${(i % 20) + 1}`;
      STAGE_META.push({
        num: i + 1,
        name: i === TOTAL_STAGES - 1 ? 'Astral Crown Summit' : `${info.label}${roman}`,
        themeIdx,
        arch,
        diff,
        turnDir,
        hint: info.hint,
      });

      STAGE_ANCHORS.push({ x: cx, y: cy, z: cz, yaw: 0 });

      let dx = 0, dy = 0, dz = -92;
      switch (arch) {
        case 's_curve':
          dx = turnDir * 20; dy = 0; dz = -90;
          break;
        case 'hairpin':
          dx = turnDir * 36; dy = 0; dz = -86;
          break;
        case 'boost_hops': {
          const hops = i >= 180 ? 5 : i >= 75 ? 4 : 3;
          dx = 0; dy = hops * 0.7; dz = -(26 + hops * 36);
          break;
        }
        case 'slalom':
          dx = 0; dy = 0; dz = -102;
          break;
        case 'moving_bridges': {
          const count = i >= 180 ? 5 : i >= 80 ? 4 : 3;
          dx = 0; dy = 0; dz = -(28 + count * 25);
          break;
        }
        case 'twin_split':
          dx = 0; dy = 0; dz = -114;
          break;
        case 'crumble_alley': {
          const rows = i >= 180 ? 11 : i >= 75 ? 9 : 7;
          dx = 0; dy = 0; dz = -(28 + rows * 10);
          break;
        }
        case 'sweeper_plaza':
          dx = 0; dy = 0; dz = i >= 80 ? -130 : -106;
          break;
        case 'ice_chicane':
          dx = turnDir * 44; dy = 0; dz = -112;
          break;
        case 'spiral_climb':
          dx = 0; dy = 12; dz = -102;
          break;
        case 'piston_gauntlet':
          dx = 0; dy = 0; dz = i >= 160 ? -148 : i >= 70 ? -130 : -112;
          break;
        case 'bounce_climb': {
          const pads = i >= 180 ? 5 : i >= 80 ? 4 : 3;
          dx = 0; dy = pads * 3; dz = -(22 + pads * 34);
          break;
        }
        case 'chaos_mix':
          dx = 0; dy = 0; dz = -132;
          break;
        case 'summit_finale':
          dx = 0; dy = 6; dz = -136;
          break;
      }

      cx += dx;
      cy += dy;
      cz += dz;
    }
    // Finish plaza anchor (index 100)
    STAGE_ANCHORS.push({ x: cx, y: cy, z: cz, yaw: 0 });
  })();

  function buildWorld(scene) {
    const Tex = window.DRIFT.Textures;
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // Active streamed chunks keyed by stageIndex (0..99)
    const chunks = new Map();

    // Active flattened physics arrays (rebuilt only when chunks load/unload!)
    const surfaces = [];
    const walls = [];
    const boosts = [];
    const bounces = [];
    const sweepers = [];
    const pistons = [];
    const pickups = [];

    // All 101 checkpoint coordinates (always available for warping & detection!)
    const checkpoints = STAGE_ANCHORS.map((a, idx) => ({
      stageIndex: idx,
      isFinish: idx === TOTAL_STAGES,
      x: a.x,
      y: a.y,
      z: a.z,
      yaw: 0,
      radius: idx === TOTAL_STAGES ? 14 : 9.5,
      neonStrip: null,
      triggered: idx === 0,
    }));

    // Floating clouds pool: strictly BELOW the road (-34 to -16) or far to the sides so they NEVER block the road!
    const clouds = [];
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xfff4eb,
      roughness: 0.95,
      metalness: 0.0,
      transparent: true,
      opacity: 0.86,
    });
    for (let i = 0; i < 36; i++) {
      const cg = new THREE.Group();
      const cw = 14 + Math.random() * 22;
      const ch = 2.6 + Math.random() * 2.8;
      const cd = 9 + Math.random() * 14;
      cg.add(new THREE.Mesh(new THREE.BoxGeometry(cw, ch, cd), cloudMat));
      const puff = new THREE.Mesh(new THREE.BoxGeometry(cw * 0.6, ch * 0.85, cd * 0.7), cloudMat);
      puff.position.set((Math.random() - 0.5) * cw * 0.3, ch * 0.65, 0);
      cg.add(puff);
      // 75% form a dreamy cloud sea far BELOW the track; 25% drift high & wide off to the sides
      const isHighSide = i % 4 === 0;
      const sideSign = i % 2 === 0 ? 1 : -1;
      cg.userData = {
        isHighSide,
        ox: isHighSide ? sideSign * (58 + Math.random() * 90) : (Math.random() - 0.5) * 260,
        oy: isHighSide ? (22 + Math.random() * 18) : (-34 + Math.random() * 16),
        oz: (Math.random() - 0.5) * 320 - 80,
        speed: 0.7 + Math.random() * 1.2,
      };
      worldGroup.add(cg);
      clouds.push(cg);
    }

    // Build a single stage chunk cleanly into its own Group + local physics lists
    function buildChunk(idx) {
      const meta = STAGE_META[idx];
      const theme = THEMES[meta.themeIdx];
      const start = STAGE_ANCHORS[idx];
      const end = STAGE_ANCHORS[idx + 1];
      const sx = start.x, sy = start.y, sz = start.z;
      const diff = meta.diff;
      const tDir = meta.turnDir;

      // Progressive width & speed scaling across 300 stages (wide early -> razor-sharp high-altitude obby!)
      const roadW = Math.max(8.0, Math.round((17 - diff * 8.5) * 2) / 2);
      const speedMul = 1.0 + diff * 0.92;

      const group = new THREE.Group();
      worldGroup.add(group);

      const chunk = {
        idx,
        group,
        surfaces: [],
        walls: [],
        boosts: [],
        bounces: [],
        sweepers: [],
        pistons: [],
        pickups: [],
      };

      function addRoad(x, topY, z, w, d, opts) {
        const o = opts || {};
        const thickness = o.thickness || 2.0;
        const texName = o.tex || theme.roadTex;
        const tex = Tex.get(texName, Math.max(1, Math.round(w / 4)), Math.max(1, Math.round(d / 4)));
        const mat = new THREE.MeshStandardMaterial({
          map: tex,
          color: o.color || 0xffffff,
          roughness: o.ice ? 0.18 : 0.82,
          metalness: o.ice ? 0.12 : 0.05,
          polygonOffset: true,
          polygonOffsetFactor: o.yLayer ? 2 : 1,
          polygonOffsetUnits: o.yLayer ? 2 : 1,
        });
        const yVisualShift = o.yLayer ? -0.025 * o.yLayer : 0;
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, thickness, d), mat);
        mesh.position.set(x, topY + yVisualShift - thickness / 2, z);
        mesh.receiveShadow = true;
        mesh.castShadow = true;
        group.add(mesh);

        if (!o.noTrim && !o.crumble && !o.moving) {
          const trimMat = new THREE.MeshStandardMaterial({ color: 0x4a3b5c, roughness: 0.9 });
          const trim = new THREE.Mesh(new THREE.BoxGeometry(Math.max(1, w - 0.8), 0.7, Math.max(1, d - 0.8)), trimMat);
          trim.position.set(x, topY + yVisualShift - thickness - 0.35, z);
          group.add(trim);
        }

        if (o.dashes) {
          const dashMat = new THREE.MeshBasicMaterial({ color: 0xffe8c8, transparent: true, opacity: 0.45 });
          if (o.dashes === 'z') {
            for (let dz = -d / 2 + 4; dz < d / 2 - 3; dz += 8) {
              const dm = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 3.2), dashMat);
              dm.position.set(x, topY + yVisualShift + 0.03, z + dz);
              group.add(dm);
            }
          } else if (o.dashes === 'x') {
            for (let dx = -w / 2 + 4; dx < w / 2 - 3; dx += 8) {
              const dm = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.04, 0.45), dashMat);
              dm.position.set(x + dx, topY + yVisualShift + 0.03, z);
              group.add(dm);
            }
          }
        }

        const surf = {
          type: o.crumble ? 'crumble' : o.moving ? 'moving' : 'flat',
          mesh, x, y: topY, z, w, d, thickness,
          ice: !!o.ice,
          baseX: x, baseY: topY, baseZ: z,
          moveAxis: o.moveAxis || 'x',
          moveAmp: o.moveAmp || 0,
          moveSpeed: o.moveSpeed || 1,
          movePhase: o.movePhase || 0,
          vx: 0, vz: 0,
          crumbleState: 'solid',
          crumbleTimer: 0,
          crumbleDelay: Math.max(0.55, 1.12 - diff * 0.48),
        };
        chunk.surfaces.push(surf);
        if (o.curbs) addCurbs(x, topY, z, w, d, o.curbs);
        return surf;
      }

      function addWall(x, baseY, z, w, h, d, color) {
        const mat = new THREE.MeshStandardMaterial({ color: color || 0xfff0e6, roughness: 0.7 });
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        mesh.position.set(x, baseY + h / 2, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        chunk.walls.push({ x, y: baseY + h / 2, z, w, h, d, mesh });
      }

      function addCurbs(x, topY, z, w, d, sides) {
        const curbMatZ = new THREE.MeshStandardMaterial({ map: Tex.get('curb', Math.max(1, Math.round(d / 3)), 1), roughness: 0.75 });
        const curbMatX = new THREE.MeshStandardMaterial({ map: Tex.get('curb', Math.max(1, Math.round(w / 3)), 1), roughness: 0.75 });
        if (sides.includes('L')) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, d), curbMatZ);
          m.position.set(x - w / 2 + 0.325, topY + 0.275, z);
          group.add(m);
          chunk.walls.push({ x: m.position.x, y: m.position.y, z, w: 0.65, h: 0.55, d, mesh: m });
        }
        if (sides.includes('R')) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, d), curbMatZ);
          m.position.set(x + w / 2 - 0.325, topY + 0.275, z);
          group.add(m);
          chunk.walls.push({ x: m.position.x, y: m.position.y, z, w: 0.65, h: 0.55, d, mesh: m });
        }
        if (sides.includes('F')) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.55, 0.65), curbMatX);
          m.position.set(x, topY + 0.275, z - d / 2 + 0.325);
          group.add(m);
          chunk.walls.push({ x, y: m.position.y, z: m.position.z, w, h: 0.55, d: 0.65, mesh: m });
        }
        if (sides.includes('B')) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.55, 0.65), curbMatX);
          m.position.set(x, topY + 0.275, z + d / 2 - 0.325);
          group.add(m);
          chunk.walls.push({ x, y: m.position.y, z: m.position.z, w, h: 0.55, d: 0.65, mesh: m });
        }
      }

      function addRamp(x, z, w, d, yStart, yEnd, dir) {
        const dy = yEnd - yStart;
        const run = (dir === '-z' || dir === '+z') ? d : w;
        const len = Math.sqrt(run * run + dy * dy) + 0.6; // slight extra length so ramp ends tuck cleanly into decks!
        const angle = Math.atan2(dy, run);
        const tex = Tex.get('wood', Math.max(1, Math.round(w / 4)), Math.max(1, Math.round(d / 4)));
        const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78 });
        const thickness = 1.4;
        const geo = (dir === '-z' || dir === '+z')
          ? new THREE.BoxGeometry(w, thickness, len)
          : new THREE.BoxGeometry(len, thickness, d);
        const mesh = new THREE.Mesh(geo, mat);
        // Lift visual ramp by +0.12 so the top lip ALWAYS sits flush with the upper road (zero cliff edge!)
        mesh.position.set(x, (yStart + yEnd) / 2 - thickness / 2 + 0.12, z);
        if (dir === '-z') mesh.rotation.x = angle;
        else if (dir === '+z') mesh.rotation.x = -angle;
        else if (dir === '+x') mesh.rotation.z = angle;
        else if (dir === '-x') mesh.rotation.z = -angle;
        mesh.receiveShadow = true;
        mesh.castShadow = true;
        group.add(mesh);
        chunk.surfaces.push({ type: 'ramp', mesh, x, z, w, d, yStart, yEnd: yEnd + 0.08, dir, ice: false });
      }

      function addBoost(x, topY, z, w, d, dirX, dirZ, power, lift) {
        const mat = new THREE.MeshStandardMaterial({
          map: Tex.get('boost', 1, Math.max(1, Math.round(d / 4))),
          emissive: 0x3de8b0,
          emissiveIntensity: 0.55,
          roughness: 0.3,
        });
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, d), mat);
        mesh.position.set(x, topY + 0.08, z);
        group.add(mesh);
        chunk.boosts.push({ x, y: topY, z, w, d, dirX: dirX || 0, dirZ: dirZ !== undefined ? dirZ : -1, power: power || 50, lift: lift || 0 });
      }

      function addBounce(x, topY, z, w, d, lift, fwdZ, fwdX) {
        const mat = new THREE.MeshStandardMaterial({
          map: Tex.get('bounce', 1, 1),
          emissive: 0xff7eb3,
          emissiveIntensity: 0.5,
          roughness: 0.35,
        });
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.32, d), mat);
        mesh.position.set(x, topY + 0.16, z);
        group.add(mesh);
        chunk.bounces.push({ x, y: topY, z, w, d, lift: lift || 21, fwdZ: fwdZ !== undefined ? fwdZ : -28, fwdX: fwdX || 0, mesh });
      }

      function addSweeper(x, topY, z, length, speed, color) {
        const sg = new THREE.Group();
        sg.position.set(x, topY + 0.75, z);
        // Chunky center hub pillar
        const hub = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, 1.9, 2.2),
          new THREE.MeshStandardMaterial({ color: 0xfff5e6, roughness: 0.5 })
        );
        hub.castShadow = true;
        sg.add(hub);
        const cap = new THREE.Mesh(
          new THREE.BoxGeometry(1.4, 0.45, 1.4),
          new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffd166, emissiveIntensity: 0.6 })
        );
        cap.position.y = 1.1;
        sg.add(cap);

        // Main rotating spin stick bar
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(length, 0.9, 1.1),
          new THREE.MeshStandardMaterial({
            color: color || 0xff7eb3,
            emissive: color || 0xff7eb3,
            emissiveIntensity: 0.4,
            roughness: 0.4,
          })
        );
        bar.castShadow = true;
        sg.add(bar);

        // Glowing end bumper caps so the spin stick tips are super clear
        const endMat = new THREE.MeshStandardMaterial({ color: 0xfff5e6, emissive: 0xffd166, emissiveIntensity: 0.5 });
        const endL = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.05, 1.25), endMat);
        endL.position.x = -length / 2;
        sg.add(endL);
        const endR = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.05, 1.25), endMat);
        endR.position.x = length / 2;
        sg.add(endR);

        group.add(sg);
        chunk.sweepers.push({
          x,
          y: topY + 0.75,
          z,
          halfLen: length / 2,
          halfThick: 0.58,
          hubRadius: 1.2,
          speed,
          angle: seeded(idx + z) * Math.PI * 2,
          group: sg,
        });
      }

      function addPiston(x, topY, z, w, h, d, amp, speed, phase, color) {
        const mat = new THREE.MeshStandardMaterial({ color: color || 0xff9a76, emissive: color || 0xff9a76, emissiveIntensity: 0.25, roughness: 0.5 });
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        mesh.position.set(x, topY + h / 2, z);
        group.add(mesh);
        chunk.pistons.push({ baseX: x, baseZ: z, x, y: topY + h / 2, z, w, h, d, axis: 'x', amp, speed, phase, vx: 0, vz: 0, mesh });
      }

      function addVoxelTree(x, y, z, leafColor, scale) {
        const s = scale || 1;
        const g = new THREE.Group();
        g.position.set(x, y, z);
        const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.8 * s, 3.0 * s, 0.8 * s), new THREE.MeshStandardMaterial({ color: 0x6e4736, roughness: 0.9 }));
        trunk.position.y = 1.5 * s;
        g.add(trunk);
        const lm = new THREE.MeshStandardMaterial({ color: leafColor || theme.leaf, roughness: 0.8 });
        const c1 = new THREE.Mesh(new THREE.BoxGeometry(3.0 * s, 1.7 * s, 3.0 * s), lm);
        c1.position.y = 3.5 * s;
        g.add(c1);
        const c2 = new THREE.Mesh(new THREE.BoxGeometry(2.0 * s, 1.3 * s, 2.0 * s), lm);
        c2.position.set(0.2 * s, 4.7 * s, -0.2 * s);
        g.add(c2);
        group.add(g);
      }

      function addFloatingIsland(x, y, z, w, d) {
        const grass = new THREE.Mesh(new THREE.BoxGeometry(w, 1.0, d), new THREE.MeshStandardMaterial({ map: Tex.get('grass_lofi', 2, 2), roughness: 0.9 }));
        grass.position.set(x, y, z);
        group.add(grass);
        const dirt = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 2.0, d * 0.78), new THREE.MeshStandardMaterial({ color: 0x5c4152, roughness: 0.95 }));
        dirt.position.set(x, y - 1.5, z);
        group.add(dirt);
        addVoxelTree(x, y + 0.5, z, theme.leaf, 1.1);
      }

      function addTurnSign(x, topY, z, yaw, color) {
        const g = new THREE.Group();
        g.position.set(x, topY, z);
        g.rotation.y = yaw || 0;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.0, 0.32), new THREE.MeshStandardMaterial({ color: 0x322940 }));
        post.position.y = 1.5;
        g.add(post);
        const board = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, 0.28), new THREE.MeshStandardMaterial({ color: 0x2a1f36 }));
        board.position.y = 3.0;
        g.add(board);
        const chev = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.42, 0.34), new THREE.MeshStandardMaterial({ color: color || 0xffd166, emissive: color || 0xffd166, emissiveIntensity: 0.75 }));
        chev.position.y = 3.0;
        g.add(chev);
        group.add(g);
      }

      function addArch(x, topY, z, w, isFinish, cpRef) {
        const g = new THREE.Group();
        g.position.set(x, topY, z);
        const pillarMat = new THREE.MeshStandardMaterial({ color: isFinish ? 0xffd166 : 0xfff5e6, roughness: 0.6 });
        const glowColor = isFinish ? 0xffd166 : (cpRef && cpRef.triggered ? 0xffd166 : 0x7ef2c8);
        const glowMat = new THREE.MeshStandardMaterial({ color: glowColor, emissive: glowColor, emissiveIntensity: 0.75, roughness: 0.25 });

        const pL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 6.0, 0.85), pillarMat);
        pL.position.set(-w / 2, 3.0, 0);
        g.add(pL);
        const pR = new THREE.Mesh(new THREE.BoxGeometry(0.85, 6.0, 0.85), pillarMat);
        pR.position.set(w / 2, 3.0, 0);
        g.add(pR);
        const topBar = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, 0.95, 1.05), pillarMat);
        topBar.position.set(0, 6.1, 0);
        g.add(topBar);
        const neonStrip = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 0.3, 0.3), glowMat);
        neonStrip.position.set(0, 5.45, 0);
        g.add(neonStrip);
        const line = new THREE.Mesh(new THREE.BoxGeometry(w - 1.2, 0.08, 2.0), new THREE.MeshStandardMaterial({ map: Tex.get('checker', Math.max(2, Math.round(w / 2)), 1), roughness: 0.8 }));
        line.position.set(0, 0.07, 0);
        g.add(line);

        group.add(g);
        if (cpRef) cpRef.neonStrip = neonStrip;
      }

      function addCassetteArch(x, y, z, color) {
        const g = new THREE.Group();
        g.position.set(x, y, z);
        const bm = new THREE.MeshStandardMaterial({ color: color || 0x2d2244, roughness: 0.5 });
        const sm = new THREE.MeshStandardMaterial({ color: 0xff9a76, emissive: 0xff9a76, emissiveIntensity: 0.5 });
        const rm = new THREE.MeshStandardMaterial({ color: 0xfff5e6, emissive: 0x7ef2c8, emissiveIntensity: 0.55 });
        const pL = new THREE.Mesh(new THREE.BoxGeometry(2.2, 10, 2.2), bm); pL.position.set(-10, 5, 0); g.add(pL);
        const pR = new THREE.Mesh(new THREE.BoxGeometry(2.2, 10, 2.2), bm); pR.position.set(10, 5, 0); g.add(pR);
        const top = new THREE.Mesh(new THREE.BoxGeometry(24, 6.2, 2.2), bm); top.position.set(0, 11.5, 0); g.add(top);
        const lbl = new THREE.Mesh(new THREE.BoxGeometry(19, 1.6, 2.4), sm); lbl.position.set(0, 13.0, 0); g.add(lbl);
        const rL = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 2.5), rm); rL.position.set(-4.5, 10.2, 0); g.add(rL);
        const rR = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 2.5), rm); rR.position.set(4.5, 10.2, 0); g.add(rR);
        group.add(g);
      }

      function addCassettePickup(x, topY, z, idSuffix) {
        const pg = new THREE.Group();
        pg.position.set(x, topY + 1.35, z);
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 0.95, 0.35),
          new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xff9a76, emissiveIntensity: 0.65, roughness: 0.3 })
        );
        pg.add(body);
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(1.2, 0.3, 0.4),
          new THREE.MeshStandardMaterial({ color: 0x2b1f3b, roughness: 0.5 })
        );
        stripe.position.y = 0.15;
        pg.add(stripe);
        const reelMat = new THREE.MeshBasicMaterial({ color: 0x7ef2c8 });
        const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.42), reelMat);
        r1.position.set(-0.32, -0.1, 0);
        pg.add(r1);
        const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.42), reelMat);
        r2.position.set(0.32, -0.1, 0);
        pg.add(r2);
        group.add(pg);
        chunk.pickups.push({
          id: `${idx}_${idSuffix}`,
          x,
          y: topY + 1.35,
          z,
          baseY: topY + 1.35,
          collected: false,
          mesh: pg,
        });
      }

      function addFloatingVinyl(x, y, z) {
        const vg = new THREE.Group();
        vg.position.set(x, y, z);
        const disc = new THREE.Mesh(
          new THREE.BoxGeometry(7.5, 7.5, 0.45),
          new THREE.MeshStandardMaterial({ color: 0x1d1629, roughness: 0.4 })
        );
        vg.add(disc);
        const label = new THREE.Mesh(
          new THREE.BoxGeometry(2.8, 2.8, 0.55),
          new THREE.MeshStandardMaterial({ color: theme.accent, emissive: theme.accent, emissiveIntensity: 0.55 })
        );
        vg.add(label);
        const hole = new THREE.Mesh(
          new THREE.BoxGeometry(0.7, 0.7, 0.6),
          new THREE.MeshBasicMaterial({ color: 0xfff5e6 })
        );
        vg.add(hole);
        vg.rotation.y = 0.45;
        group.add(vg);
      }

      function addVendingMachine(x, y, z) {
        const vm = new THREE.Group();
        vm.position.set(x, y, z);
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, 3.6, 1.5),
          new THREE.MeshStandardMaterial({ color: 0xfff0e6, roughness: 0.6 })
        );
        box.position.y = 1.8;
        vm.add(box);
        const screen = new THREE.Mesh(
          new THREE.BoxGeometry(1.7, 1.8, 0.12),
          new THREE.MeshStandardMaterial({ color: 0x7ef2c8, emissive: 0x7ef2c8, emissiveIntensity: 0.8 })
        );
        screen.position.set(0, 2.25, 0.75);
        vm.add(screen);
        const slot = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 0.55, 0.14),
          new THREE.MeshStandardMaterial({ color: 0x2b2038 })
        );
        slot.position.set(0, 0.7, 0.75);
        vm.add(slot);
        group.add(vm);
      }

      // Helper: check if a decorative landmark box overlaps ANY road in this stage
      function overlapsAnyRoad(px, pz, padW, padD) {
        for (let i = 0; i < chunk.surfaces.length; i++) {
          const s = chunk.surfaces[i];
          const maxW = (s.w + padW) / 2 + 5;
          const maxD = (s.d + padD) / 2 + 5;
          if (Math.abs(px - s.x) < maxW && Math.abs(pz - s.z) < maxD) return true;
        }
        return false;
      }

      // Guaranteed solid flat Spawn Pad strictly BEHIND z = sz (Z[sz, sz+9]) so it NEVER overlaps the next stage's road!
      const spawnW = Math.max(12, roadW);
      addRoad(sx, sy, sz + 4.5, spawnW, 9, { yLayer: 3 });

      // Checkpoint Arch at start of this stage
      addArch(sx, sy, sz, spawnW, false, checkpoints[idx]);

      // Track where the middle cassette should sit (archetypes can override to stay 100% on-road!)
      let midCassette = { x: sx, y: sy, z: sz - 48 };

      // ===== BUILD STAGE GEOMETRY BY ARCHETYPE =====
      const curbSafe = diff < 0.65 ? 'LR' : ''; // Higher stages drop side guardrails for real obby tension!

      switch (meta.arch) {
        case 's_curve': {
          const shift = tDir * 20;
          addRoad(sx, sy, sz - 15, roadW, 30, { curbs: curbSafe, dashes: 'z', yLayer: 0 });
          addRoad(sx + shift / 2, sy, sz - 39, Math.abs(shift) + roadW, 18, { dashes: 'x', yLayer: 1 });
          addTurnSign(sx, sy, sz - 47, 0, theme.accent);
          addRoad(sx + shift, sy, sz - 69, roadW, 42, { curbs: curbSafe, dashes: 'z', yLayer: 0 });
          midCassette = { x: sx + shift / 2, y: sy, z: sz - 39 };
          break;
        }

        case 'hairpin': {
          const shift = tDir * 36;
          addRoad(sx, sy, sz - 12, roadW, 24, { curbs: curbSafe, dashes: 'z', yLayer: 0 });
          addRoad(sx + shift / 2, sy, sz - 34, Math.abs(shift) + roadW, 20, { dashes: 'x', yLayer: 1 });
          addTurnSign(sx, sy, sz - 43, 0, theme.accent);
          addTurnSign(sx + shift + tDir * (roadW / 2 - 1), sy, sz - 34, -tDir * Math.PI / 2, 0x7ef2c8);
          addRoad(sx + shift, sy, sz - 65, roadW, 42, { curbs: curbSafe, dashes: 'z', yLayer: 0 });
          midCassette = { x: sx + shift / 2, y: sy, z: sz - 34 };
          break;
        }

        case 'boost_hops': {
          const hops = idx >= 180 ? 5 : idx >= 75 ? 4 : 3;
          let curZ = sz;
          let curY = sy;
          for (let h = 0; h < hops; h++) {
            const deckW = Math.max(10, roadW + 1);
            addRoad(sx, curY, curZ - 12, deckW, 24, { curbs: curbSafe, dashes: 'z' });
            addBoost(sx, curY, curZ - 19, Math.min(8, deckW - 3), 7.5, 0, -1, 51, 11.5);
            if (h === 1) midCassette = { x: sx, y: curY, z: curZ - 10 };
            curZ -= 36;
            curY += 0.7;
          }
          addRoad(sx, curY, curZ - 13, Math.max(11, roadW + 2), 28, { curbs: curbSafe, dashes: 'z' });
          break;
        }

        case 'slalom': {
          const w = Math.max(14, roadW + 4);
          addRoad(sx, sy, sz - 51, w, 106, { curbs: curbSafe, dashes: 'z' });
          const count = idx >= 150 ? 6 : idx >= 60 ? 5 : 4;
          for (let k = 0; k < count; k++) {
            const side = k % 2 === 0 ? -1 : 1;
            const px = sx + side * (w * 0.24);
            const pz = sz - 20 - k * (68 / count);
            addWall(px, sy, pz, w * 0.34, 1.6, 3.0, 0xfff0e6);
            addVoxelTree(px, sy + 1.6, pz, theme.leaf, 0.8);
          }
          break;
        }

        case 'moving_bridges': {
          const count = idx >= 180 ? 5 : idx >= 80 ? 4 : 3;
          addRoad(sx, sy, sz - 7, Math.max(13, roadW + 2), 18, { curbs: curbSafe });
          const bw = Math.max(8.5, 14 - diff * 5.0);
          for (let m = 0; m < count; m++) {
            addRoad(sx, sy, sz - 28.5 - m * 25, bw, 24.5, {
              tex: 'wood',
              moving: true,
              moveAxis: 'x',
              moveAmp: 7.5 + diff * 4.5,
              moveSpeed: (0.85 + (m % 2) * 0.15) * speedMul,
              movePhase: m * 2.1,
            });
          }
          const lastBridgeEndZ = sz - 28.5 - (count - 1) * 25 - 12.25;
          const dockD = Math.max(22, (lastBridgeEndZ - (end.z - 6)));
          addRoad(sx, sy, lastBridgeEndZ - dockD / 2 - 0.4, Math.max(13, roadW + 2), dockD, { curbs: curbSafe });
          break;
        }

        case 'twin_split': {
          addRoad(sx, sy, sz - 12, 26, 26, { yLayer: 0 });
          // Safe wide left drift loop (staggered yLayer prevents Z-fighting!)
          addRoad(sx - 16, sy, sz - 24, 22, 16, { yLayer: 1 });
          addRoad(sx - 22, sy, sz - 56, Math.max(11, roadW), 54, { curbs: 'L', dashes: 'z', yLayer: 2 });
          addRoad(sx - 14, sy, sz - 90, 26, 16, { yLayer: 1 });
          // Narrow boost shortcut right
          const sw = Math.max(7.5, 10 - diff * 2.2);
          addRoad(sx + 12, sy, sz - 32, sw, 28, { tex: 'wood', dashes: 'z', yLayer: 1 });
          addBoost(sx + 12, sy, sz - 40, Math.min(6, sw - 1.5), 7, 0, -1, 52, 10.5);
          addRoad(sx + 12, sy, sz - 80, sw, 42, { tex: 'wood', dashes: 'z', yLayer: 1 });
          addBoost(sx + 12, sy, sz - 86, Math.min(6, sw - 1.5), 7, 0, -1, 46, 0);
          // Rejoin plaza
          addRoad(sx, sy, sz - 106, 36, 24, { curbs: curbSafe, yLayer: 0 });
          midCassette = { x: sx - 22, y: sy, z: sz - 56 };
          break;
        }

        case 'crumble_alley': {
          const rows = idx >= 180 ? 11 : idx >= 75 ? 9 : 7;
          const cols = idx >= 140 ? 2 : 3;
          addRoad(sx, sy, sz - 7, 18, 18);
          for (let r = 0; r < rows; r++) {
            const tz = sz - 21 - r * 10.0;
            for (let c = 0; c < cols; c++) {
              const cxOff = (c - (cols - 1) / 2) * 6.5;
              addRoad(sx + cxOff, sy, tz, 6.2, 9.8, { tex: 'crumble', crumble: true, thickness: 1.2 });
            }
          }
          const lastRowEndZ = sz - 21 - (rows - 1) * 10.0 - 4.9;
          const dockD = Math.max(22, lastRowEndZ - (end.z - 6));
          addRoad(sx, sy, lastRowEndZ - dockD / 2 - 0.2, 20, dockD, { curbs: curbSafe });
          break;
        }

        case 'sweeper_plaza': {
          const len = idx >= 80 ? 134 : 110;
          const w = Math.max(20, 30 - diff * 7);
          addRoad(sx, sy, sz - len / 2 + 2, w, len, { curbs: curbSafe, dashes: 'z' });
          const numSweep = idx >= 80 ? 3 : 2;
          for (let s = 0; s < numSweep; s++) {
            const szPos = sz - 28 - s * (idx >= 80 ? 36 : 46);
            addSweeper(sx, sy, szPos, w - 5, (s % 2 === 0 ? 1 : -1) * (0.95 * speedMul), s % 2 === 0 ? 0xff7eb3 : 0x7ef2c8);
          }
          break;
        }

        case 'ice_chicane': {
          const shift = tDir * 44;
          const iw = Math.max(13, roadW + 1);
          addRoad(sx, sy, sz - 18, iw, 36, { tex: 'ice', ice: true, curbs: curbSafe, yLayer: 0 });
          addRoad(sx + shift / 2, sy, sz - 46.5, Math.abs(shift) + iw, 21, { tex: 'ice', ice: true, yLayer: 1 });
          addTurnSign(sx, sy, sz - 56, 0, 0x7ef2c8);
          addTurnSign(sx + shift + tDir * (iw / 2 - 1), sy, sz - 46.5, -tDir * Math.PI / 2, 0xffd166);
          addRoad(sx + shift, sy, sz - 84.5, iw, 55, { tex: 'ice', ice: true, curbs: curbSafe, yLayer: 0 });
          midCassette = { x: sx + shift / 2, y: sy, z: sz - 46.5 };
          break;
        }

        case 'spiral_climb': {
          const rw = Math.max(12, roadW);
          // Entry: Z[sz-14, sz+2]
          addRoad(sx, sy, sz - 6, rw + 4, 16, { curbs: curbSafe, yLayer: 0 });
          // Ramp 1: +6y along -Z, flush from Z = sz-14 to sz-42
          addRamp(sx, sz - 28, rw, 28, sy, sy + 6, '-z');
          // Wide corner 1 + outward bridge at y+6 (spans cleanly to sideX = tDir * 38)
          const sideDist = 38;
          const sideX = tDir * sideDist;
          addRoad(sx + sideX / 2, sy + 6, sz - 50, sideDist + rw + 4, 16, { yLayer: 0 });
          addTurnSign(sx, sy + 6, sz - 57, 0, 0xffd166);
          // Upper straight at sx + sideX: Z[sz-87, sz-50], width = rw+2
          addRoad(sx + sideX, sy + 6, sz - 68.5, rw + 2, 37, { curbs: tDir > 0 ? 'R' : 'L', dashes: 'z', yLayer: 1 });
          addTurnSign(sx + sideX, sy + 6, sz - 86, 0, 0x7ef2c8);
          // Ramp 2: +6y heading back to sx, spanning EXACTLY edge-to-edge with ZERO overlap!
          const rampSpan = sideDist - (rw + 2) / 2 - (rw + 4) / 2;
          const rampCenterX = sx + tDir * ((rw + 4) / 2 + rampSpan / 2);
          addRamp(rampCenterX, sz - 79, rampSpan, rw, sy + 6, sy + 12, tDir > 0 ? '-x' : '+x');
          // Summit exit at y+12: Z[sz-106, sz-71]
          addRoad(sx, sy + 12, sz - 88.5, rw + 4, 35, { curbs: tDir > 0 ? 'L' : 'R', yLayer: 0 });
          midCassette = { x: sx + sideX, y: sy + 6, z: sz - 68 };
          break;
        }

        case 'piston_gauntlet': {
          const len = idx >= 160 ? 152 : idx >= 70 ? 134 : 116;
          const pw = Math.max(12, 18 - diff * 4.5);
          addRoad(sx, sy, sz - len / 2 + 2, pw, len, { dashes: 'z' });
          const count = idx >= 160 ? 7 : idx >= 70 ? 6 : 5;
          const cols = [0xff9a76, 0xff7eb3, 0x7ef2c8, 0xffd166, 0xb99aff, 0xff9ec4];
          for (let p = 0; p < count; p++) {
            addPiston(sx, sy, sz - 22 - p * 18, pw * 0.42, 2.2, 3.0, pw * 0.29, (1.45 + (p % 3) * 0.2) * speedMul, p * 1.4, cols[p % cols.length]);
          }
          break;
        }

        case 'bounce_climb': {
          const pads = idx >= 180 ? 5 : idx >= 80 ? 4 : 3;
          let czPos = sz;
          let cyPos = sy;
          for (let b = 0; b < pads; b++) {
            addRoad(sx, cyPos, czPos - 10, Math.max(13, roadW + 2), 22, { curbs: curbSafe });
            addBounce(sx, cyPos, czPos - 16, 9, 6, 21.5, -29, 0);
            if (b === 1) midCassette = { x: sx, y: cyPos, z: czPos - 8 };
            czPos -= 34;
            cyPos += 3;
          }
          addRoad(sx, cyPos, czPos - 10, Math.max(14, roadW + 3), 26, { curbs: curbSafe });
          break;
        }

        case 'chaos_mix': {
          addRoad(sx, sy, sz - 7, 18, 18);
          for (let r = 0; r < 3; r++) {
            for (let c = -1; c <= 1; c++) {
              addRoad(sx + c * 6.4, sy, sz - 20.5 - r * 9.5, 6.1, 9.4, { tex: 'crumble', crumble: true, thickness: 1.2 });
            }
          }
          // Flush moving bridge right after crumble strip (no gap!)
          addRoad(sx, sy, sz - 54.5, Math.max(10.5, 14 - diff * 3), 20.5, {
            tex: 'wood', moving: true, moveAxis: 'x', moveAmp: 8.0, moveSpeed: 1.05 * speedMul, movePhase: 1.0,
          });
          addRoad(sx, sy, sz - 99.5, 24, 69, { tex: 'ice', ice: true, curbs: curbSafe });
          addSweeper(sx, sy, sz - 98, 20, 1.1 * speedMul, 0xffd166);
          break;
        }

        case 'summit_finale': {
          // STAGE 100 GRAND LOFI CROWN FINALE!
          addRoad(sx, sy, sz - 20, 20, 44, { tex: 'asphalt_night', curbs: 'LR', dashes: 'z' });
          addCassetteArch(sx, sy, sz - 14, 0x2d2244);
          addBoost(sx, sy, sz - 32, 9, 10, 0, -1, 56, 0);
          addRamp(sx, sz - 58, 18, 34, sy, sy + 6, '-z');
          addCassetteArch(sx, sy + 4, sz - 70, 0x4b3d7a);
          addRoad(sx, sy + 6, sz - 82, 20, 16, { tex: 'asphalt_night', curbs: 'LR' });
          addBoost(sx, sy + 6, sz - 85, 9, 8, 0, -1, 52, 10);
          // GRAND ROOFTOP PLAZA
          addRoad(sx, sy + 6, sz - 130, 46, 56, { tex: 'asphalt_night', curbs: 'LRF' });
          addArch(sx, sy + 6, sz - 136, 22, true, checkpoints[TOTAL_STAGES]);
          addVoxelTree(sx - 18, sy + 6, sz - 118, 0xff9ec4, 1.4);
          addVoxelTree(sx + 18, sy + 6, sz - 118, 0x7ef2c8, 1.4);
          addVoxelTree(sx - 18, sy + 6, sz - 148, 0xffd166, 1.5);
          addVoxelTree(sx + 18, sy + 6, sz - 148, 0xff9a76, 1.5);
          midCassette = { x: sx, y: sy + 6, z: sz - 82 };
          break;
        }
      }

      // Place 3 Collectible Golden Lofi Cassettes cleanly ON-ROAD!
      addCassettePickup(sx, sy, sz - 12, 'a');
      addCassettePickup(midCassette.x, midCassette.y, midCassette.z, 'b');
      addCassettePickup(end.x, end.y, end.z + 12, 'c');

      // Place Decorative Lofi Landmarks ONLY where they NEVER overlap ANY road!
      const safeSide = -tDir; // opposite side of any turn
      const island1X = sx + safeSide * 32;
      const island1Z = sz - 34;
      if (!overlapsAnyRoad(island1X, island1Z, 10, 10)) {
        addFloatingIsland(island1X, sy + 1, island1Z, 9, 9);
      }
      const lm2X = end.x - safeSide * 34;
      const lm2Z = sz - 66;
      if (!overlapsAnyRoad(lm2X, lm2Z, 10, 10)) {
        if (idx % 3 === 0) {
          addFloatingVinyl(lm2X, sy + 11, lm2Z);
        } else if (idx % 3 === 1) {
          addFloatingIsland(lm2X, sy + 0.5, lm2Z, 7, 7);
          addVendingMachine(lm2X, sy + 1.0, lm2Z);
        }
      }

      chunks.set(idx, chunk);
      return chunk;
    }

    function disposeChunk(idx) {
      const ch = chunks.get(idx);
      if (!ch) return;
      if (checkpoints[idx]) checkpoints[idx].neonStrip = null;
      worldGroup.remove(ch.group);
      ch.group.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      chunks.delete(idx);
    }

    function rebuildPhysicsLists() {
      surfaces.length = 0;
      walls.length = 0;
      boosts.length = 0;
      bounces.length = 0;
      sweepers.length = 0;
      pistons.length = 0;
      pickups.length = 0;
      chunks.forEach((ch) => {
        for (let i = 0; i < ch.surfaces.length; i++) surfaces.push(ch.surfaces[i]);
        for (let i = 0; i < ch.walls.length; i++) walls.push(ch.walls[i]);
        for (let i = 0; i < ch.boosts.length; i++) boosts.push(ch.boosts[i]);
        for (let i = 0; i < ch.bounces.length; i++) bounces.push(ch.bounces[i]);
        for (let i = 0; i < ch.sweepers.length; i++) sweepers.push(ch.sweepers[i]);
        for (let i = 0; i < ch.pistons.length; i++) pistons.push(ch.pistons[i]);
        for (let i = 0; i < ch.pickups.length; i++) pickups.push(ch.pickups[i]);
      });
    }

    let lastStreamCenter = -999;
    function ensureWindow(centerIdx) {
      if (centerIdx === lastStreamCenter) return;
      lastStreamCenter = centerIdx;

      const minKeep = Math.max(0, centerIdx - 1);
      const maxKeep = Math.min(TOTAL_STAGES - 1, centerIdx + 4);
      let changed = false;

      // Unload far chunks
      for (const key of Array.from(chunks.keys())) {
        if (key < minKeep - 1 || key > maxKeep + 1) {
          disposeChunk(key);
          changed = true;
        }
      }
      // Load needed chunks
      for (let i = minKeep; i <= maxKeep; i++) {
        if (!chunks.has(i)) {
          buildChunk(i);
          changed = true;
        }
      }
      if (changed) rebuildPhysicsLists();
    }

    // Load initial window (Stages 1..5)
    ensureWindow(0);

    function update(dt, time, focusPos) {
      for (let i = 0; i < surfaces.length; i++) {
        const s = surfaces[i];
        if (s.type === 'moving') {
          const prevX = s.x, prevZ = s.z;
          const offset = Math.sin(time * s.moveSpeed + s.movePhase) * s.moveAmp;
          if (s.moveAxis === 'x') s.x = s.baseX + offset;
          else s.z = s.baseZ + offset;
          s.vx = dt > 0 ? (s.x - prevX) / dt : 0;
          s.vz = dt > 0 ? (s.z - prevZ) / dt : 0;
          s.mesh.position.x = s.x;
          s.mesh.position.z = s.z;
        } else if (s.type === 'crumble') {
          if (s.crumbleState === 'shaking') {
            s.crumbleTimer += dt;
            s.mesh.position.x = s.baseX + (Math.random() - 0.5) * 0.25;
            s.mesh.position.y = s.baseY - s.thickness / 2 - s.crumbleTimer * 0.18;
            if (s.crumbleTimer >= s.crumbleDelay) {
              s.crumbleState = 'fallen';
              s.crumbleTimer = 0;
            }
          } else if (s.crumbleState === 'fallen') {
            s.crumbleTimer += dt;
            s.mesh.position.y -= 26 * dt;
            s.mesh.visible = s.crumbleTimer < 0.7;
            if (s.crumbleTimer >= 3.0) {
              s.crumbleState = 'solid';
              s.crumbleTimer = 0;
              s.mesh.visible = true;
              s.mesh.position.set(s.baseX, s.baseY - s.thickness / 2, s.baseZ);
            }
          }
        }
      }

      for (let i = 0; i < sweepers.length; i++) {
        const sw = sweepers[i];
        sw.angle += sw.speed * dt;
        sw.group.rotation.y = sw.angle;
      }

      for (let i = 0; i < pistons.length; i++) {
        const p = pistons[i];
        const prevX = p.x;
        const off = Math.sin(time * p.speed + p.phase) * p.amp;
        p.x = p.baseX + off;
        p.vx = dt > 0 ? (p.x - prevX) / dt : 0;
        p.mesh.position.x = p.x;
      }

      // Spin & bob collectible Golden Lofi Cassettes!
      for (let i = 0; i < pickups.length; i++) {
        const pk = pickups[i];
        if (!pk.collected) {
          pk.mesh.rotation.y = time * 2.2 + i;
          pk.mesh.position.y = pk.baseY + Math.sin(time * 3.0 + i) * 0.28;
        }
      }

      // Wrap chunky lofi clouds smoothly around the player (always strictly below road or far outside!)
      if (focusPos) {
        for (let i = 0; i < clouds.length; i++) {
          const c = clouds[i];
          const u = c.userData;
          if (!u.isHighSide) {
            u.ox += u.speed * dt;
            if (u.ox > 150) u.ox = -150;
          }
          c.position.set(focusPos.x + u.ox, focusPos.y + u.oy, focusPos.z + u.oz);
        }
      }
    }

    function resetCrumbleTiles() {
      for (let i = 0; i < surfaces.length; i++) {
        const s = surfaces[i];
        if (s.type === 'crumble') {
          s.crumbleState = 'solid';
          s.crumbleTimer = 0;
          s.mesh.visible = true;
          s.mesh.position.set(s.baseX, s.baseY - s.thickness / 2, s.baseZ);
        }
      }
    }

    return {
      TOTAL_STAGES,
      THEMES,
      STAGE_META,
      surfaces,
      walls,
      boosts,
      bounces,
      sweepers,
      pistons,
      pickups,
      checkpoints,
      ensureWindow,
      update,
      resetCrumbleTiles,
    };
  }

  return { TOTAL_STAGES, THEMES, STAGE_META, buildWorld };
})();
