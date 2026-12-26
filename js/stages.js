// 300 Progressive Lofi Blocky Drift Obby Stages (15 Zones x 20 Stages, 30 Unique Archetypes + Modular Mixer!)
// Strict Zero-Overlap Stage Boundary Contract:
//   - Every stage idx owns STRICTLY Z in [end.z, start.z] (driving toward -Z).
//   - Only Stage 0 adds a behind-start Launch Plaza at Z[0, +14].
//   - Every stage 0..298 ends with a clean 8-unit Checkpoint Exit Deck at Z[end.z, end.z + 8].
window.DRIFT = window.DRIFT || {};

window.DRIFT.Stages = (function () {
  const TOTAL_STAGES = 300;

  // 15 Cozy-to-Cosmic Lofi Sky Zones (20 stages per zone = 300 stages!)
  const THEMES = [
    { name: 'PEACH SUNSET',     sky: 0xf4b393, fog: 0xefa387, hemiSky: 0xffe4c4, hemiGround: 0x6b4b6e, sunColor: 0xffe3a8, sunIntensity: 1.05, roadTex: 'asphalt',       roadTint: 0xffffff, accent: 0xff9a76, leaf: 0xffa6c9, propStyle: 0 },
    { name: 'SAKURA DUSK',      sky: 0xc984b8, fog: 0xb976a9, hemiSky: 0xffd1e8, hemiGround: 0x4b335c, sunColor: 0xffc4d6, sunIntensity: 0.95, roadTex: 'asphalt',       roadTint: 0xffeef8, accent: 0xff7eb3, leaf: 0xff9ec4, propStyle: 1 },
    { name: 'MIDNIGHT LOFI',    sky: 0x1e1a3a, fog: 0x262147, hemiSky: 0x8d86d6, hemiGround: 0x18132b, sunColor: 0xd7d2ff, sunIntensity: 0.85, roadTex: 'asphalt_night', roadTint: 0xffffff, accent: 0x7ef2c8, leaf: 0xb8f3de, propStyle: 2 },
    { name: 'MATCHA DAWN',      sky: 0xa6d6c3, fog: 0x98cab6, hemiSky: 0xf5ffe8, hemiGround: 0x526b62, sunColor: 0xfff5c0, sunIntensity: 1.00, roadTex: 'asphalt',       roadTint: 0xeffff6, accent: 0x7ef2c8, leaf: 0x8ee0b5, propStyle: 3 },
    { name: 'HONEY CAFE',       sky: 0xeec48c, fog: 0xe3b67c, hemiSky: 0xfff2d6, hemiGround: 0x6b4e3d, sunColor: 0xffe699, sunIntensity: 1.02, roadTex: 'asphalt',       roadTint: 0xfff8eb, accent: 0xffd166, leaf: 0xffb36b, propStyle: 4 },
    { name: 'LAVENDER RAIN',    sky: 0x7d74b8, fog: 0x7067ab, hemiSky: 0xd8d2ff, hemiGround: 0x352e5c, sunColor: 0xe2dcff, sunIntensity: 0.88, roadTex: 'asphalt_night', roadTint: 0xf0ecff, accent: 0xb99aff, leaf: 0xd4c2ff, propStyle: 5 },
    { name: 'RETRO ARCADE',     sky: 0x2b1942, fog: 0x352052, hemiSky: 0xffa6e8, hemiGround: 0x1a102b, sunColor: 0x7ef2c8, sunIntensity: 0.92, roadTex: 'asphalt_night', roadTint: 0xffe8fa, accent: 0xff7eb3, leaf: 0x7ef2c8, propStyle: 2 },
    { name: 'NEON SHIBUYA',     sky: 0x192540, fog: 0x203052, hemiSky: 0x8cd9ff, hemiGround: 0x141b2e, sunColor: 0xff9a76, sunIntensity: 0.90, roadTex: 'asphalt_night', roadTint: 0xe8f4ff, accent: 0xff9a76, leaf: 0xff7eb3, propStyle: 1 },
    { name: 'CLOUD CITADEL',    sky: 0x9fc5e8, fog: 0x8fb8de, hemiSky: 0xffffff, hemiGround: 0x5c6e8a, sunColor: 0xfff7cc, sunIntensity: 1.04, roadTex: 'asphalt',       roadTint: 0xf2f8ff, accent: 0xffd166, leaf: 0xffc4d6, propStyle: 3 },
    { name: 'VAPOR SUMMIT',     sky: 0x6b58b8, fog: 0x7a65c7, hemiSky: 0xffccf2, hemiGround: 0x302359, sunColor: 0xffb3d9, sunIntensity: 0.98, roadTex: 'asphalt_night', roadTint: 0xfceaff, accent: 0xffd166, leaf: 0xff9ec4, propStyle: 5 },
    { name: 'AMBER CANYON',     sky: 0xd97d54, fog: 0xcc6f47, hemiSky: 0xffd8b5, hemiGround: 0x542c24, sunColor: 0xffe082, sunIntensity: 1.04, roadTex: 'asphalt',       roadTint: 0xfff0e5, accent: 0xffd166, leaf: 0xff9a76, propStyle: 4 },
    { name: 'MINT GLACIER',     sky: 0x88d4d8, fog: 0x79c6cc, hemiSky: 0xe6ffff, hemiGround: 0x3a6470, sunColor: 0xffffff, sunIntensity: 1.02, roadTex: 'asphalt',       roadTint: 0xe8ffff, accent: 0x7ef2c8, leaf: 0xb8f3de, propStyle: 0 },
    { name: 'STARLIGHT ORBIT',  sky: 0x121029, fog: 0x191638, hemiSky: 0x9ea3ff, hemiGround: 0x0d0a1f, sunColor: 0xc2d4ff, sunIntensity: 0.86, roadTex: 'asphalt_night', roadTint: 0xe6eaff, accent: 0xb99aff, leaf: 0x7ef2c8, propStyle: 5 },
    { name: 'COSMIC LOFI',      sky: 0x2c113b, fog: 0x38164a, hemiSky: 0xffa3d7, hemiGround: 0x170824, sunColor: 0xffd166, sunIntensity: 0.94, roadTex: 'asphalt_night', roadTint: 0xffe8f5, accent: 0xff7eb3, leaf: 0xffd166, propStyle: 2 },
    { name: 'ASTRAL CROWN',     sky: 0x1b1236, fog: 0x27194d, hemiSky: 0xffeaa7, hemiGround: 0x160d2b, sunColor: 0xfff3b0, sunIntensity: 1.00, roadTex: 'asphalt_night', roadTint: 0xfff5db, accent: 0xffd166, leaf: 0x7ef2c8, propStyle: 5 },
  ];

  // 30 Unique Obby Archetypes!
  const ARCHETYPE_INFO = {
    s_curve:         { label: 'Drift Boulevard',   hint: 'Smooth steering + hold SPACE in corners to charge Drift Boost!' },
    pinball_plaza:   { label: 'Pinball Drift',     hint: 'Dodge the glowing neon Pinball Bumpers or get BOINGED off-line!' },
    boost_hops:      { label: 'Cloud Hopper',      hint: 'Hit the mint Boost Pads dead straight and fly through the Sky Rings!' },
    wind_bridge:     { label: 'Typhoon Bridge',    hint: 'Giant sky fans blow sideways — counter-steer into the wind!' },
    moving_bridges:  { label: 'Moving Bridges',    hint: 'Time your entry onto each swaying floating wooden bridge!' },
    laser_run:       { label: 'Neon Hurdles',      hint: 'Time your speed past the rising & lowering neon laser gates!' },
    crumble_alley:   { label: 'Crumble Alley',     hint: 'Cracked orange tiles drop shortly after touch — never stop!' },
    sweeper_plaza:   { label: 'Sweeper Plaza',     hint: 'Steer around the giant rotating neon spin-stick sweepers!' },
    ice_chicane:     { label: 'Ice Rink Drift',    hint: 'Frosted pastel ice is super slippery — steer early and glide!' },
    spiral_climb:    { label: 'Spiral Ascent',     hint: 'Climb the wooden ramps higher into the lofi sky!' },
    piston_gauntlet: { label: 'Bumper Gauntlet',   hint: 'Slip past the sliding pastel pistons before they shove you!' },
    bounce_climb:    { label: 'Bounce & Bank',     hint: 'Hit the pink-gold Bounce Pads straight to hop up the islands!' },
    elevator_climb:  { label: 'Sky Elevators',     hint: 'Ride the rising vertical sky lifts up to each floating deck!' },
    ring_flight:     { label: 'Turbo Sky Rings',   hint: 'Launch off the wood ramps straight through the glowing Turbo Rings!' },
    zigzag_drift:    { label: 'Neon Zigzag',       hint: 'Chain rapid left-right drifts through the tight sky chicanes!' },
    twin_split:      { label: 'Twin Split',        hint: 'Left: wide drift loop. Right: narrow high-speed boost shortcut!' },
    crumble_sweep:   { label: 'Shatter Spin',      hint: 'Sprint across crumbling tiles straight into a spinning sweeper!' },
    ice_pinball:     { label: 'Frost Pinball',     hint: 'Slippery ice + bouncy neon pinball bumpers — total drift chaos!' },
    wind_crumble:    { label: 'Gale Crumble',      hint: 'Crumbling tiles while giant fans blast crosswinds at you!' },
    gauntlet_chaos:  { label: 'Hyper Obby Mix',    hint: '3-in-1 random obby combo — adapt fast to every new section!' },
    slalom:          { label: 'Bonsai Slalom',     hint: 'Weave smoothly around the chunky voxel bonsai planters!' },
    sky_stairs:      { label: 'Sky Staircase',     hint: 'Power up the stacked wooden ramps and watch the drop-offs!' },
    ice_pistons:     { label: 'Glacier Crush',     hint: 'Slippery ice + sliding pastel pistons — counter-steer early!' },
    mega_jump:       { label: 'Hyper Launch',      hint: 'Hit the double-boost ramps dead straight to clear huge canyons!' },
    pendulum_bridge: { label: 'Drift Pendulum',    hint: 'Cross swaying X & Z bridges around a sweeper rest island!' },
    narrow_beam:     { label: 'Skyline Tightrope', hint: 'Razor-thin beams with zero guardrails — stay laser focused!' },
    chaos_mix:       { label: 'Chaos Chicane',     hint: 'Crumble tiles, moving bridge & icy sweeper — stay sharp!' },
    laser_ice:       { label: 'Laser Glacier',     hint: 'Rising neon laser gates on pure slippery ice — time your slide!' },
    pinball_wind:    { label: 'Storm Pinball',     hint: 'Crosswind fans pushing you straight into bouncy pinball bumpers!' },
    gauntlet_tower:  { label: 'Astral Gauntlet',   hint: 'MASTER OBBY: Ramp, crumble, pistons, lasers & ice sweeper!' },
    summit_finale:   { label: 'Astral Crown 300',  hint: 'STAGE 300 FINALE! Blast through the giant cassette arches to the Crown!' },
  };

  function seeded(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  // First 20 stages are ALL 20 COMPLETELY DIFFERENT OBBY TYPES!
  // Higher stages never repeat any of the last 5 archetypes AND frequently roll Hyper Obby Mix!
  const pickedHistory = [];
  function pickArchetype(idx) {
    if (idx === TOTAL_STAGES - 1) return 'summit_finale';
    const intro20 = [
      's_curve', 'pinball_plaza', 'boost_hops', 'wind_bridge', 'moving_bridges',
      'laser_run', 'crumble_alley', 'sweeper_plaza', 'ice_chicane', 'spiral_climb',
      'piston_gauntlet', 'bounce_climb', 'elevator_climb', 'ring_flight', 'zigzag_drift',
      'twin_split', 'crumble_sweep', 'ice_pinball', 'wind_crumble', 'gauntlet_chaos'
    ];
    if (idx < intro20.length) return intro20[idx];

    let pool;
    if (idx < 60) {
      pool = [
        'gauntlet_chaos', 'pinball_plaza', 'wind_bridge', 'laser_run', 'elevator_climb',
        'ring_flight', 'zigzag_drift', 'sky_stairs', 'crumble_sweep', 'ice_pinball',
        'wind_crumble', 'ice_pistons', 'mega_jump', 'slalom', 'moving_bridges',
        'crumble_alley', 'sweeper_plaza', 'ice_chicane', 'spiral_climb', 'piston_gauntlet',
        'bounce_climb', 'twin_split', 'boost_hops'
      ];
    } else if (idx < 140) {
      pool = [
        'gauntlet_chaos', 'laser_ice', 'pinball_wind', 'pendulum_bridge', 'narrow_beam',
        'crumble_sweep', 'ice_pinball', 'wind_crumble', 'ice_pistons', 'mega_jump',
        'ring_flight', 'elevator_climb', 'laser_run', 'wind_bridge', 'pinball_plaza',
        'chaos_mix', 'zigzag_drift', 'sky_stairs', 'sweeper_plaza', 'piston_gauntlet',
        'bounce_climb', 'spiral_climb', 'moving_bridges', 'crumble_alley'
      ];
    } else {
      // Master Tiers (Stages 141-299): maximum chaos, narrow skill & multi-hazard gauntlets!
      pool = [
        'gauntlet_chaos', 'gauntlet_tower', 'laser_ice', 'pinball_wind', 'narrow_beam',
        'pendulum_bridge', 'crumble_sweep', 'ice_pinball', 'wind_crumble', 'ice_pistons',
        'mega_jump', 'ring_flight', 'elevator_climb', 'laser_run', 'chaos_mix',
        'zigzag_drift', 'sky_stairs', 'sweeper_plaza', 'piston_gauntlet', 'bounce_climb'
      ];
    }

    // Every 4th stage after Stage 20 is a unique 3-section Hyper Obby Mix!
    if (idx % 4 === 3) return 'gauntlet_chaos';

    const recent = pickedHistory.slice(Math.max(0, idx - 5), idx);
    const startOff = Math.floor(seeded(idx * 17 + 11) * pool.length);
    for (let k = 0; k < pool.length; k++) {
      const cand = pool[(startOff + k) % pool.length];
      if (!recent.includes(cand)) return cand;
    }
    return pool[startOff];
  }

  // Pick 3 distinct micro-segments for each Hyper Obby Mix stage (336 unique combos!)
  function pickMixSegments(idx) {
    const segs = [];
    const total = 8;
    let salt = idx * 31 + 7;
    while (segs.length < 3) {
      const pick = Math.floor(seeded(salt++) * total);
      if (!segs.includes(pick)) segs.push(pick);
    }
    return segs;
  }

  const MIX_NAMES = ['Crumble', 'Pinball', 'Typhoon', 'Laser', 'Sweeper', 'Piston', 'Bridge', 'Ice'];

  // Dynamic Mutators layered on higher stages so even familiar archetypes feel brand new!
  function pickMutator(idx, arch) {
    if (idx < 20 || arch === 'gauntlet_chaos' || arch === 'summit_finale') return null;
    const r = seeded(idx * 23 + 19);
    if (r < 0.35) return null;
    if (r < 0.52 && !arch.includes('wind')) return { id: 'wind', tag: '💨 WINDY' };
    if (r < 0.68 && !arch.includes('pinball')) return { id: 'pinball', tag: '🔥 PINBALL' };
    if (r < 0.84 && !arch.includes('laser')) return { id: 'laser', tag: '⚡ LASERS' };
    return { id: 'rings', tag: '🎯 TURBO' };
  }

  // Precompute all 300 stage metadata + exact seamless anchor coordinates!
  const STAGE_META = [];
  const STAGE_ANCHORS = [];

  (function precomputeCourse() {
    let cx = 0;
    let cy = 0;
    let cz = 0;

    for (let i = 0; i < TOTAL_STAGES; i++) {
      const themeIdx = Math.min(THEMES.length - 1, Math.floor(i / 20));
      const arch = pickArchetype(i);
      pickedHistory[i] = arch;
      // Punchy escalating difficulty curve: exciting by Stage 20, hard by Stage 60, brutal by Stage 150+!
      const diff = Math.min(1.0, Math.pow(i / 220, 0.72));
      const dirSign = (seeded(i + 42) > 0.5 ? 1 : -1);
      const turnDir = cx > 42 ? -1 : cx < -42 ? 1 : dirSign;
      const variant = Math.floor(seeded(i * 19 + 5) * 3);
      const mutator = pickMutator(i, arch);
      const mixSegs = arch === 'gauntlet_chaos' ? pickMixSegments(i) : null;

      const info = ARCHETYPE_INFO[arch];
      let displayName;
      if (i === TOTAL_STAGES - 1) {
        displayName = 'Astral Crown Summit';
      } else if (arch === 'gauntlet_chaos') {
        displayName = `${MIX_NAMES[mixSegs[0]]} → ${MIX_NAMES[mixSegs[1]]} → ${MIX_NAMES[mixSegs[2]]}`;
      } else {
        const suffix = mutator ? ` (${mutator.tag})` : (i < 20 ? '' : ` ${Math.floor(i / 20) + 1}-${(i % 20) + 1}`);
        displayName = `${info.label}${suffix}`;
      }

      STAGE_META.push({
        num: i + 1,
        name: displayName,
        themeIdx,
        arch,
        diff,
        turnDir,
        variant,
        mutator,
        mixSegs,
        hint: info.hint,
      });

      STAGE_ANCHORS.push({ x: cx, y: cy, z: cz, yaw: 0 });

      let dx = 0, dy = 0, dz = -92;
      switch (arch) {
        case 's_curve': {
          const shift = 18 + Math.floor(seeded(i + 11) * 10);
          dx = turnDir * shift; dy = 0; dz = -92;
          break;
        }
        case 'hairpin': {
          const shift = 30 + Math.floor(seeded(i + 13) * 12);
          dx = turnDir * shift; dy = 0; dz = -90;
          break;
        }
        case 'boost_hops': {
          const hops = i >= 140 ? 5 : i >= 55 ? 4 : 3;
          dx = 0; dy = hops * 0.8; dz = -(hops * 36 + 26);
          break;
        }
        case 'slalom':
          dx = 0; dy = 0; dz = -104;
          break;
        case 'moving_bridges': {
          const count = i >= 140 ? 5 : i >= 55 ? 4 : 3;
          dx = 0; dy = 0; dz = -(14 + count * 24.5 + 24);
          break;
        }
        case 'twin_split':
          dx = 0; dy = 0; dz = -118;
          break;
        case 'crumble_alley': {
          const rows = i >= 140 ? 11 : i >= 55 ? 9 : 7;
          dx = 0; dy = 0; dz = -(14 + rows * 10 + 22);
          break;
        }
        case 'sweeper_plaza': {
          const numSweep = i >= 120 ? 4 : i >= 50 ? 3 : 2;
          dx = 0; dy = 0; dz = -(22 + numSweep * 34 + 8);
          break;
        }
        case 'ice_chicane': {
          const shift = 34 + Math.floor(seeded(i + 17) * 12);
          dx = turnDir * shift; dy = 0; dz = -114;
          break;
        }
        case 'spiral_climb':
          dx = 0; dy = 12; dz = -112;
          break;
        case 'piston_gauntlet': {
          const count = i >= 120 ? 7 : i >= 50 ? 6 : 5;
          dx = 0; dy = 0; dz = -(26 + count * 18 + 8);
          break;
        }
        case 'bounce_climb': {
          const pads = i >= 140 ? 5 : i >= 55 ? 4 : 3;
          dx = 0; dy = pads * 3; dz = -(pads * 34 + 24);
          break;
        }
        case 'zigzag_drift': {
          const segs = i >= 100 ? 4 : 3;
          dx = (segs % 2 === 1) ? turnDir * 22 : 0;
          dy = 0;
          dz = -(16 + segs * 34 + 24);
          break;
        }
        case 'sky_stairs': {
          const steps = i >= 110 ? 3 : 2;
          dx = 0; dy = steps * 4; dz = -(14 + steps * 48 + 8);
          break;
        }
        case 'crumble_sweep':
          dx = 0; dy = 0; dz = -150;
          break;
        case 'ice_pistons': {
          const count = i >= 120 ? 6 : 5;
          dx = 0; dy = 0; dz = -(28 + count * 19 + 8);
          break;
        }
        case 'mega_jump': {
          const jumps = i >= 140 ? 3 : 2;
          dx = 0; dy = jumps * 1.5; dz = -(jumps * 66 + 30);
          break;
        }
        case 'pendulum_bridge':
          dx = 0; dy = 0; dz = -134;
          break;
        case 'narrow_beam':
          dx = 0; dy = 2; dz = -142;
          break;
        case 'chaos_mix':
          dx = 0; dy = 0; dz = -130;
          break;
        case 'gauntlet_tower':
          dx = 0; dy = 5; dz = -160;
          break;
        // ===== 9 BRAND-NEW ARCHETYPES =====
        case 'pinball_plaza':
          dx = 0; dy = 0; dz = -116;
          break;
        case 'wind_bridge':
          dx = 0; dy = 0; dz = -124;
          break;
        case 'laser_run':
          dx = 0; dy = 0; dz = -126;
          break;
        case 'elevator_climb': {
          const lifts = i >= 110 ? 3 : 2;
          dx = 0; dy = lifts * 5; dz = -(14 + lifts * 44 + 22);
          break;
        }
        case 'ring_flight': {
          const flights = i >= 120 ? 3 : 2;
          dx = 0; dy = flights * 2; dz = -(flights * 60 + 30);
          break;
        }
        case 'ice_pinball':
          dx = 0; dy = 0; dz = -124;
          break;
        case 'wind_crumble':
          dx = 0; dy = 0; dz = -128;
          break;
        case 'laser_ice':
          dx = 0; dy = 0; dz = -130;
          break;
        case 'pinball_wind':
          dx = 0; dy = 0; dz = -128;
          break;
        case 'gauntlet_chaos':
          // 14u start + 3 x 40u modular segments + 12u dock + 8u exit = 154u!
          dx = 0; dy = 0; dz = -154;
          break;
        case 'summit_finale':
          dx = 0; dy = 6; dz = -136;
          break;
      }

      cx += dx;
      cy += dy;
      cz += dz;
    }
    STAGE_ANCHORS.push({ x: cx, y: cy, z: cz, yaw: 0 });
  })();

  function buildWorld(scene) {
    const Tex = window.DRIFT.Textures;
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    const chunks = new Map();

    // Shared GPU geometry & material cache (cuts chunk-stream allocations & draw setup by ~85%!)
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    unitBox.userData.shared = true;
    const matCache = new Map();
    function getStdMat(color, rough, emissive, emInt) {
      const key = `${color}_${rough || 0.7}_${emissive || 0}_${emInt || 0}`;
      let m = matCache.get(key);
      if (!m) {
        const opts = { color, roughness: rough !== undefined ? rough : 0.7 };
        if (emissive) { opts.emissive = emissive; opts.emissiveIntensity = emInt || 0.5; }
        m = new THREE.MeshStandardMaterial(opts);
        m.userData.shared = true;
        matCache.set(key, m);
      }
      return m;
    }
    const trimMatShared = getStdMat(0x4a3b5c, 0.9);
    const dashMatShared = new THREE.MeshBasicMaterial({ color: 0xffe8c8, transparent: true, opacity: 0.45 });
    dashMatShared.userData.shared = true;

    // Active flattened physics arrays
    const surfaces = [];
    const walls = [];
    const boosts = [];
    const bounces = [];
    const sweepers = [];
    const pistons = [];
    const bumpers = [];
    const windZones = [];
    const gates = [];
    const rings = [];
    const pickups = [];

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

    // Floating clouds pool: strictly BELOW the road (-34 to -18) or far to the sides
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
      const isHighSide = i % 4 === 0;
      const sideSign = i % 2 === 0 ? 1 : -1;
      cg.userData = {
        isHighSide,
        ox: isHighSide ? sideSign * (62 + Math.random() * 90) : (Math.random() - 0.5) * 260,
        oy: isHighSide ? (24 + Math.random() * 18) : (-34 + Math.random() * 16),
        oz: (Math.random() - 0.5) * 320 - 80,
        speed: 0.7 + Math.random() * 1.2,
      };
      worldGroup.add(cg);
      clouds.push(cg);
    }

    function buildChunk(idx) {
      const meta = STAGE_META[idx];
      const theme = THEMES[meta.themeIdx];
      const start = STAGE_ANCHORS[idx];
      const end = STAGE_ANCHORS[idx + 1];
      const sx = start.x, sy = start.y, sz = start.z;
      const ex = end.x, ey = end.y, ez = end.z;
      const diff = meta.diff;
      const tDir = meta.turnDir;
      const variant = meta.variant;

      // Harder, sleeker scaling: Stage 1 = 16.5u -> Stage 50 = 11.5u -> High stages = 7.5u!
      const roadW = Math.max(7.5, Math.round((16.5 - diff * 9.0) * 2) / 2);
      const speedMul = 1.05 + diff * 1.35;
      // Guardrails ONLY on early intro stages (~1..18) so higher obbies are real sky challenges!
      const curbSafe = diff < 0.22 ? 'LR' : '';

      const stageRoadTex = (variant === 2 && !meta.arch.includes('ice')) ? 'wood' : theme.roadTex;
      const stageRoadTint = stageRoadTex === 'wood' ? 0xffffff : theme.roadTint;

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
        bumpers: [],
        windZones: [],
        gates: [],
        rings: [],
        pickups: [],
      };

      function addRoad(x, topY, z, w, d, opts) {
        const o = opts || {};
        const thickness = o.thickness || 2.0;
        const texName = o.tex || stageRoadTex;
        const tex = Tex.get(texName, Math.max(1, Math.round(w / 4)), Math.max(1, Math.round(d / 4)));
        const mat = new THREE.MeshStandardMaterial({
          map: tex,
          color: o.color || (o.tex ? 0xffffff : stageRoadTint),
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
          const trim = new THREE.Mesh(unitBox, trimMatShared);
          trim.scale.set(Math.max(1, w - 0.8), 0.7, Math.max(1, d - 0.8));
          trim.position.set(x, topY + yVisualShift - thickness - 0.35, z);
          group.add(trim);
        }

        if (o.dashes) {
          if (o.dashes === 'z') {
            for (let dz = -d / 2 + 4; dz < d / 2 - 3; dz += 8) {
              const dm = new THREE.Mesh(unitBox, dashMatShared);
              dm.scale.set(0.45, 0.04, 3.2);
              dm.position.set(x, topY + yVisualShift + 0.03, z + dz);
              group.add(dm);
            }
          } else if (o.dashes === 'x') {
            for (let dx = -w / 2 + 4; dx < w / 2 - 3; dx += 8) {
              const dm = new THREE.Mesh(unitBox, dashMatShared);
              dm.scale.set(3.2, 0.04, 0.45);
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
          vx: 0, vy: 0, vz: 0,
          crumbleState: 'solid',
          crumbleTimer: 0,
          crumbleDelay: Math.max(0.40, 1.08 - diff * 0.64),
        };
        chunk.surfaces.push(surf);
        if (o.curbs) addCurbs(x, topY, z, w, d, o.curbs);
        return surf;
      }

      // Exact Z-bounded road helper: zNear > zFar (guarantees ZERO boundary overshoot!)
      function addSpanRoad(x, topY, zNear, zFar, w, opts) {
        const d = zNear - zFar;
        if (d <= 0.1) return null;
        return addRoad(x, topY, (zNear + zFar) / 2, w, d, opts);
      }

      function addWall(x, baseY, z, w, h, d, color) {
        const mesh = new THREE.Mesh(unitBox, getStdMat(color || 0xfff0e6, 0.7));
        mesh.scale.set(w, h, d);
        mesh.position.set(x, baseY + h / 2, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        chunk.walls.push({ x, y: baseY + h / 2, z, w, h, d, mesh });
      }

      function addCurbs(x, topY, z, w, d, sides) {
        const trimD = Math.max(1, d - 1.6);
        const curbMatZ = new THREE.MeshStandardMaterial({ map: Tex.get('curb', Math.max(1, Math.round(trimD / 3)), 1), roughness: 0.75 });
        const curbMatX = new THREE.MeshStandardMaterial({ map: Tex.get('curb', Math.max(1, Math.round(w / 3)), 1), roughness: 0.75 });
        if (sides.includes('L')) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, trimD), curbMatZ);
          m.position.set(x - w / 2 + 0.325, topY + 0.275, z);
          group.add(m);
          chunk.walls.push({ x: m.position.x, y: m.position.y, z, w: 0.65, h: 0.55, d: trimD, mesh: m });
        }
        if (sides.includes('R')) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, trimD), curbMatZ);
          m.position.set(x + w / 2 - 0.325, topY + 0.275, z);
          group.add(m);
          chunk.walls.push({ x: m.position.x, y: m.position.y, z, w: 0.65, h: 0.55, d: trimD, mesh: m });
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
        const len = Math.sqrt(run * run + dy * dy) + 0.6;
        const angle = Math.atan2(dy, run);
        const tex = Tex.get('wood', Math.max(1, Math.round(w / 4)), Math.max(1, Math.round(d / 4)));
        const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78 });
        const thickness = 1.4;
        const geo = (dir === '-z' || dir === '+z')
          ? new THREE.BoxGeometry(w, thickness, len)
          : new THREE.BoxGeometry(len, thickness, d);
        const mesh = new THREE.Mesh(geo, mat);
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
        const hub = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.9, 2.2), new THREE.MeshStandardMaterial({ color: 0xfff5e6, roughness: 0.5 }));
        hub.castShadow = true;
        sg.add(hub);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 1.4), new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffd166, emissiveIntensity: 0.6 }));
        cap.position.y = 1.1;
        sg.add(cap);
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(length, 0.9, 1.1),
          new THREE.MeshStandardMaterial({ color: color || 0xff7eb3, emissive: color || 0xff7eb3, emissiveIntensity: 0.4, roughness: 0.4 })
        );
        bar.castShadow = true;
        sg.add(bar);
        const endMat = new THREE.MeshStandardMaterial({ color: 0xfff5e6, emissive: 0xffd166, emissiveIntensity: 0.5 });
        const endL = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.05, 1.25), endMat); endL.position.x = -length / 2; sg.add(endL);
        const endR = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.05, 1.25), endMat); endR.position.x = length / 2; sg.add(endR);
        group.add(sg);
        chunk.sweepers.push({ x, y: topY + 0.75, z, halfLen: length / 2, halfThick: 0.58, hubRadius: 1.2, speed, angle: seeded(idx + z) * Math.PI * 2, group: sg });
      }

      function addPiston(x, topY, z, w, h, d, amp, speed, phase, color) {
        const mat = new THREE.MeshStandardMaterial({ color: color || 0xff9a76, emissive: color || 0xff9a76, emissiveIntensity: 0.25, roughness: 0.5 });
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        mesh.position.set(x, topY + h / 2, z);
        group.add(mesh);
        chunk.pistons.push({ baseX: x, baseZ: z, x, y: topY + h / 2, z, w, h, d, axis: 'x', amp, speed, phase, vx: 0, vz: 0, mesh });
      }

      // ===== NEW HAZARD 1: NEON PINBALL BUMPER =====
      function addPinballBumper(x, topY, z, radius, color, power) {
        const r = radius || 1.75;
        const col = color || 0xff7eb3;
        const bg = new THREE.Group();
        bg.position.set(x, topY, z);
        const stem = new THREE.Mesh(
          new THREE.BoxGeometry(r * 1.1, 1.1, r * 1.1),
          new THREE.MeshStandardMaterial({ color: 0x2b1f3b, roughness: 0.6 })
        );
        stem.position.y = 0.55;
        bg.add(stem);
        const cap = new THREE.Mesh(
          new THREE.BoxGeometry(r * 1.9, 1.1, r * 1.9),
          new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.6, roughness: 0.3 })
        );
        cap.position.y = 1.45;
        cap.rotation.y = Math.PI / 4;
        bg.add(cap);
        const ring = new THREE.Mesh(
          new THREE.BoxGeometry(r * 1.2, 0.35, r * 1.2),
          new THREE.MeshStandardMaterial({ color: 0xfff5e6, emissive: 0xffd166, emissiveIntensity: 0.8 })
        );
        ring.position.y = 2.15;
        bg.add(ring);
        group.add(bg);
        chunk.bumpers.push({ x, y: topY + 1.0, z, radius: r, power: power || (24 + diff * 10), popTimer: 0, group: bg });
      }

      // ===== NEW HAZARD 2: CROSSWIND SKY FAN ZONE =====
      function addWindZone(x, topY, z, w, d, dirSign, strength) {
        const forceX = dirSign * (strength || (18 + diff * 16));
        const fanSideX = x - dirSign * (w / 2 + 4.0);
        // Giant blocky voxel turbine fan blowing from the side!
        const fg = new THREE.Group();
        fg.position.set(fanSideX, topY + 3.0, z);
        const housing = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, 5.2, Math.min(12, d * 0.45)),
          new THREE.MeshStandardMaterial({ color: 0x2d2244, roughness: 0.6 })
        );
        fg.add(housing);
        const glowRim = new THREE.Mesh(
          new THREE.BoxGeometry(0.4, 4.4, Math.min(10.8, d * 0.4)),
          new THREE.MeshStandardMaterial({ color: 0x7ef2c8, emissive: 0x7ef2c8, emissiveIntensity: 0.8 })
        );
        glowRim.position.x = dirSign * 1.15;
        fg.add(glowRim);
        // Spinning fan blade cross
        const bladeGroup = new THREE.Group();
        bladeGroup.position.x = dirSign * 1.35;
        const bMat = new THREE.MeshStandardMaterial({ color: 0xfff5e6, roughness: 0.4 });
        bladeGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.0, 0.8), bMat));
        bladeGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.8, 4.0), bMat));
        fg.add(bladeGroup);
        group.add(fg);

        // Visible floating pastel wind streaks across the road
        const streakMat = new THREE.MeshBasicMaterial({ color: 0xd8f6ff, transparent: true, opacity: 0.5 });
        const streaks = [];
        for (let k = 0; k < 4; k++) {
          const sm = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 0.25), streakMat);
          sm.position.set(x + (k - 1.5) * 3, topY + 1.0 + (k % 2) * 1.2, z + (k - 1.5) * (d / 4));
          group.add(sm);
          streaks.push(sm);
        }

        chunk.windZones.push({ x, y: topY, z, w, d, dirSign, forceX, bladeGroup, streaks });
      }

      // ===== NEW HAZARD 3: RISING / LOWERING NEON LASER GATE =====
      function addLaserGate(x, topY, z, w, speed, phase, color) {
        const col = color || 0xff4d88;
        // Side laser emitters
        const postMat = new THREE.MeshStandardMaterial({ color: 0x2b1f3b, roughness: 0.6 });
        const pL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 5.2, 0.9), postMat);
        pL.position.set(x - w / 2 - 0.45, topY + 2.6, z);
        group.add(pL);
        const pR = new THREE.Mesh(new THREE.BoxGeometry(0.9, 5.2, 0.9), postMat);
        pR.position.set(x + w / 2 + 0.45, topY + 2.6, z);
        group.add(pR);

        // Animated neon laser barrier beam
        const beamH = 2.0;
        const beam = new THREE.Mesh(
          new THREE.BoxGeometry(w, beamH, 0.9),
          new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.85, roughness: 0.2 })
        );
        beam.position.set(x, topY + 1.2, z);
        group.add(beam);

        chunk.gates.push({
          x, baseY: topY + 2.5, y: topY + 1.2, z, w, h: beamH, d: 0.9,
          amp: 2.3, speed: speed || (1.8 * speedMul), phase: phase || 0, mesh: beam
        });
      }

      // ===== NEW FEATURE 4: MID-AIR TURBO SKY RING =====
      function addTurboRing(x, y, z, size, dirX, dirZ, power, lift) {
        const s = size || 6.5;
        const rg = new THREE.Group();
        rg.position.set(x, y, z);
        const mat = new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xff9a76, emissiveIntensity: 0.8, roughness: 0.25 });
        const top = new THREE.Mesh(new THREE.BoxGeometry(s, 0.55, 0.55), mat); top.position.y = s / 2; rg.add(top);
        const bot = new THREE.Mesh(new THREE.BoxGeometry(s, 0.55, 0.55), mat); bot.position.y = -s / 2; rg.add(bot);
        const lft = new THREE.Mesh(new THREE.BoxGeometry(0.55, s, 0.55), mat); lft.position.x = -s / 2; rg.add(lft);
        const rgt = new THREE.Mesh(new THREE.BoxGeometry(0.55, s, 0.55), mat); rgt.position.x = s / 2; rg.add(rgt);
        group.add(rg);
        chunk.rings.push({
          x, y, z, w: s, h: s,
          dirX: dirX || 0, dirZ: dirZ !== undefined ? dirZ : -1,
          power: power || 54, lift: lift || 6.5, cooldown: 0, group: rg
        });
      }

      // ===== MODULAR 40-UNIT OBBY SEGMENT BUILDER (for Hyper Obby Mix!) =====
      function addModularSegment(segType, x, y, zNear, w) {
        const zFar = zNear - 40;
        const zMid = (zNear + zFar) / 2;
        switch (segType) {
          case 0: // Crumble Sprint
            for (let r = 0; r < 4; r++) {
              const zn = zNear - r * 10;
              const cols = diff > 0.55 ? 2 : 3;
              for (let c = 0; c < cols; c++) {
                const cxOff = (c - (cols - 1) / 2) * 6.4;
                addSpanRoad(x + cxOff, y, zn, zn - 9.5, 6.1, { tex: 'crumble', crumble: true, thickness: 1.2 });
              }
            }
            break;
          case 1: // Pinball Bumper Field
            addSpanRoad(x, y, zNear, zFar, Math.max(15, w + 4), { dashes: 'z' });
            addPinballBumper(x - 3.5, y, zNear - 11, 1.7, 0xff7eb3);
            addPinballBumper(x + 3.5, y, zNear - 20, 1.7, 0x7ef2c8);
            addPinballBumper(x - 1.5, y, zNear - 30, 1.8, 0xffd166);
            break;
          case 2: // Typhoon Crosswind Narrow Bridge
            addSpanRoad(x, y, zNear, zFar, Math.max(8.5, w - 1), { tex: 'wood', dashes: 'z' });
            addWindZone(x, y, zMid, Math.max(9.5, w), 36, (idx % 2 === 0 ? 1 : -1), 22 + diff * 14);
            break;
          case 3: // Neon Laser Hurdle Gates
            addSpanRoad(x, y, zNear, zFar, Math.max(11, w + 1), { tex: 'asphalt_night', dashes: 'z' });
            addLaserGate(x, y, zNear - 13, Math.max(11, w + 1), 1.9 * speedMul, 0, 0xff4d88);
            addLaserGate(x, y, zNear - 29, Math.max(11, w + 1), 1.9 * speedMul, Math.PI, 0x7ef2c8);
            break;
          case 4: // Sweeper Spin-Stick Arena
            addSpanRoad(x, y, zNear, zFar, Math.max(18, w + 6), { dashes: 'z' });
            addSweeper(x, y, zMid, Math.max(14, w + 2), (idx % 2 === 0 ? 1 : -1) * 1.1 * speedMul, 0xff7eb3);
            break;
          case 5: // Sliding Pastel Piston Alley
            addSpanRoad(x, y, zNear, zFar, Math.max(12, w + 1), { dashes: 'z' });
            addPiston(x, y, zNear - 12, 5.2, 2.2, 2.8, 4.0, 1.65 * speedMul, 0.2, 0xff9a76);
            addPiston(x, y, zNear - 28, 5.2, 2.2, 2.8, 4.0, 1.75 * speedMul, 2.4, 0xb99aff);
            break;
          case 6: // Swaying Moving Bridge
            addSpanRoad(x, y, zNear, zNear - 20, Math.max(8.5, w), {
              tex: 'wood', moving: true, moveAxis: 'x', moveAmp: 7.5 + diff * 3.5, moveSpeed: 1.05 * speedMul, movePhase: 0.5
            });
            addSpanRoad(x, y, zNear - 20, zFar, Math.max(8.5, w), {
              tex: 'wood', moving: true, moveAxis: 'x', moveAmp: 7.5 + diff * 3.5, moveSpeed: 1.05 * speedMul, movePhase: 3.6
            });
            break;
          case 7: // Ice Boost Ring Sprint
            addSpanRoad(x, y, zNear, zFar, Math.max(12, w + 2), { tex: 'ice', ice: true });
            addBoost(x, y, zNear - 10, 6, 7, 0, -1, 48, 0);
            addTurboRing(x, y + 2.6, zMid, 6.2, 0, -1, 52, 0);
            addPinballBumper(x, y, zNear - 31, 1.6, 0xffd166);
            break;
        }
      }

      function addVoxelTree(x, y, z, leafColor, scale) {
        const s = scale || 1;
        const g = new THREE.Group();
        g.position.set(x, y, z);
        const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.8 * s, 3.0 * s, 0.8 * s), new THREE.MeshStandardMaterial({ color: 0x6e4736, roughness: 0.9 }));
        trunk.position.y = 1.5 * s;
        g.add(trunk);
        const lm = new THREE.MeshStandardMaterial({ color: leafColor || theme.leaf, roughness: 0.8 });
        const c1 = new THREE.Mesh(new THREE.BoxGeometry(3.0 * s, 1.7 * s, 3.0 * s), lm); c1.position.y = 3.5 * s; g.add(c1);
        const c2 = new THREE.Mesh(new THREE.BoxGeometry(2.0 * s, 1.3 * s, 2.0 * s), lm); c2.position.set(0.2 * s, 4.7 * s, -0.2 * s); g.add(c2);
        group.add(g);
      }

      function addFloatingIsland(x, y, z, w, d) {
        const grass = new THREE.Mesh(new THREE.BoxGeometry(w, 1.0, d), new THREE.MeshStandardMaterial({ map: Tex.get('grass_lofi', 2, 2), roughness: 0.9 }));
        grass.position.set(x, y, z); group.add(grass);
        const dirt = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 2.0, d * 0.78), new THREE.MeshStandardMaterial({ color: 0x5c4152, roughness: 0.95 }));
        dirt.position.set(x, y - 1.5, z); group.add(dirt);
        addVoxelTree(x, y + 0.5, z, theme.leaf, 1.1);
      }

      function addCrystalPillar(x, y, z) {
        const cg = new THREE.Group(); cg.position.set(x, y, z);
        const base = new THREE.Mesh(new THREE.BoxGeometry(3.6, 12, 3.6), new THREE.MeshStandardMaterial({ color: 0x2d2244, roughness: 0.65 }));
        base.position.y = -4; cg.add(base);
        const crystal = new THREE.Mesh(new THREE.BoxGeometry(2.2, 7.5, 2.2), new THREE.MeshStandardMaterial({ color: theme.accent, emissive: theme.accent, emissiveIntensity: 0.65, roughness: 0.25 }));
        crystal.position.y = 5.5; crystal.rotation.y = Math.PI / 4; cg.add(crystal);
        group.add(cg);
      }

      function addSkyLantern(x, y, z) {
        const lg = new THREE.Group(); lg.position.set(x, y, z);
        lg.add(new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.2, 2.2), new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xff9a76, emissiveIntensity: 0.75, roughness: 0.4 })));
        const cap = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.5, 2.8), new THREE.MeshStandardMaterial({ color: 0x2b1f3b }));
        cap.position.y = 1.8; lg.add(cap);
        group.add(lg);
      }

      function addToriiProp(x, y, z) {
        const tg = new THREE.Group(); tg.position.set(x, y, z);
        const red = new THREE.MeshStandardMaterial({ color: 0xff6b7a, roughness: 0.65 });
        const dark = new THREE.MeshStandardMaterial({ color: 0x2b1f3b, roughness: 0.7 });
        const pL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 7.5, 0.9), red); pL.position.set(-3.2, 3.75, 0); tg.add(pL);
        const pR = new THREE.Mesh(new THREE.BoxGeometry(0.9, 7.5, 0.9), red); pR.position.set(3.2, 3.75, 0); tg.add(pR);
        const top = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.9, 1.2), dark); top.position.set(0, 7.8, 0); tg.add(top);
        const mid = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.6, 0.8), red); mid.position.set(0, 6.2, 0); tg.add(mid);
        group.add(tg);
      }

      function addTurnSign(x, topY, z, yaw, color) {
        const g = new THREE.Group(); g.position.set(x, topY, z); g.rotation.y = yaw || 0;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.0, 0.32), new THREE.MeshStandardMaterial({ color: 0x322940 })); post.position.y = 1.5; g.add(post);
        const board = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, 0.28), new THREE.MeshStandardMaterial({ color: 0x2a1f36 })); board.position.y = 3.0; g.add(board);
        const chev = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.42, 0.34), new THREE.MeshStandardMaterial({ color: color || 0xffd166, emissive: color || 0xffd166, emissiveIntensity: 0.75 })); chev.position.y = 3.0; g.add(chev);
        group.add(g);
      }

      function addArch(x, topY, z, w, isFinish, cpRef) {
        const g = new THREE.Group(); g.position.set(x, topY, z);
        const gateW = w + 1.4;
        const pillarMat = new THREE.MeshStandardMaterial({ color: isFinish ? 0xffd166 : 0xfff5e6, roughness: 0.6 });
        const glowColor = isFinish ? 0xffd166 : (cpRef && cpRef.triggered ? 0xffd166 : 0x7ef2c8);
        const glowMat = new THREE.MeshStandardMaterial({ color: glowColor, emissive: glowColor, emissiveIntensity: 0.75, roughness: 0.25 });
        const pL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 6.2, 0.85), pillarMat); pL.position.set(-gateW / 2, 3.1, 0); g.add(pL);
        const pR = new THREE.Mesh(new THREE.BoxGeometry(0.85, 6.2, 0.85), pillarMat); pR.position.set(gateW / 2, 3.1, 0); g.add(pR);
        const topBar = new THREE.Mesh(new THREE.BoxGeometry(gateW + 1.4, 0.95, 1.05), pillarMat); topBar.position.set(0, 6.3, 0); g.add(topBar);
        const neonStrip = new THREE.Mesh(new THREE.BoxGeometry(gateW - 0.2, 0.3, 0.3), glowMat); neonStrip.position.set(0, 5.65, 0); g.add(neonStrip);
        const lineMat = new THREE.MeshStandardMaterial({
          map: Tex.get('checker', Math.max(2, Math.round(w / 2)), 1),
          roughness: 0.8,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        });
        const line = new THREE.Mesh(new THREE.BoxGeometry(Math.max(4, w - 1.6), 0.06, 1.8), lineMat);
        line.position.set(0, 0.045, 0);
        g.add(line);
        group.add(g);
        if (cpRef) cpRef.neonStrip = neonStrip;
      }

      function addCassetteArch(x, y, z, color) {
        const g = new THREE.Group(); g.position.set(x, y, z);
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
        const pg = new THREE.Group(); pg.position.set(x, topY + 1.35, z);
        pg.add(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.95, 0.35), new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xff9a76, emissiveIntensity: 0.65, roughness: 0.3 })));
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 0.4), new THREE.MeshStandardMaterial({ color: 0x2b1f3b, roughness: 0.5 })); stripe.position.y = 0.15; pg.add(stripe);
        const reelMat = new THREE.MeshBasicMaterial({ color: 0x7ef2c8 });
        const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.42), reelMat); r1.position.set(-0.32, -0.1, 0); pg.add(r1);
        const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.42), reelMat); r2.position.set(0.32, -0.1, 0); pg.add(r2);
        group.add(pg);
        chunk.pickups.push({ id: `${idx}_${idSuffix}`, x, y: topY + 1.35, z, baseY: topY + 1.35, collected: false, mesh: pg });
      }

      function addFloatingVinyl(x, y, z) {
        const vg = new THREE.Group(); vg.position.set(x, y, z);
        vg.add(new THREE.Mesh(new THREE.BoxGeometry(7.5, 7.5, 0.45), new THREE.MeshStandardMaterial({ color: 0x1d1629, roughness: 0.4 })));
        vg.add(new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.8, 0.55), new THREE.MeshStandardMaterial({ color: theme.accent, emissive: theme.accent, emissiveIntensity: 0.55 })));
        vg.add(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.6), new THREE.MeshBasicMaterial({ color: 0xfff5e6 })));
        vg.rotation.y = 0.45; group.add(vg);
      }

      function addVendingMachine(x, y, z) {
        const vm = new THREE.Group(); vm.position.set(x, y, z);
        const box = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.6, 1.5), new THREE.MeshStandardMaterial({ color: 0xfff0e6, roughness: 0.6 })); box.position.y = 1.8; vm.add(box);
        const screen = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.8, 0.12), new THREE.MeshStandardMaterial({ color: 0x7ef2c8, emissive: 0x7ef2c8, emissiveIntensity: 0.8 })); screen.position.set(0, 2.25, 0.75); vm.add(screen);
        const slot = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 0.14), new THREE.MeshStandardMaterial({ color: 0x2b2038 })); slot.position.set(0, 0.7, 0.75); vm.add(slot);
        group.add(vm);
      }

      function overlapsAnyRoad(px, pz, padW, padD) {
        for (let i = 0; i < chunk.surfaces.length; i++) {
          const s = chunk.surfaces[i];
          const maxW = (s.w + padW) / 2 + 5.5;
          const maxD = (s.d + padD) / 2 + 5.5;
          if (Math.abs(px - s.x) < maxW && Math.abs(pz - s.z) < maxD) return true;
        }
        return false;
      }

      // ONLY Stage 0 adds a Launch Plaza behind z = 0 (Z[0, +14])
      const gateBaseW = Math.max(12, roadW);
      if (idx === 0) {
        addSpanRoad(sx, sy, sz + 14, sz, gateBaseW + 2, { tex: theme.roadTex, curbs: 'LRB', yLayer: 0 });
      }
      addArch(sx, sy, sz, gateBaseW, false, checkpoints[idx]);

      let midCassette = { x: sx, y: sy, z: (sz + ez) / 2 };

      // Standardized 8-unit Checkpoint Exit Deck at Z[ez + 8, ez] (zero start-spawn overlap!)
      const exitDeckZ = ez + 8;
      const exitDeckW = Math.max(13, roadW + 2);
      if (meta.arch !== 'summit_finale') {
        addSpanRoad(ex, ey, exitDeckZ, ez, exitDeckW, { tex: theme.roadTex, yLayer: 0 });
      }

      // ===== BUILD STAGE GEOMETRY STRICTLY INSIDE Z[sz, exitDeckZ] =====
      switch (meta.arch) {
        case 's_curve': {
          const shift = ex - sx;
          addSpanRoad(sx, sy, sz, sz - 26, roadW, { curbs: curbSafe, dashes: 'z', yLayer: 0 });
          addSpanRoad(sx + shift / 2, sy, sz - 26, sz - 44, Math.abs(shift) + roadW, { dashes: 'x', yLayer: 1 });
          addTurnSign(sx, sy, sz - 43, 0, theme.accent);
          addSpanRoad(ex, sy, sz - 44, exitDeckZ, roadW, { curbs: curbSafe, dashes: 'z', yLayer: 0 });
          if (diff > 0.25) addSweeper(ex, sy, sz - 64, Math.max(7, roadW - 2.5), tDir * 1.0 * speedMul, theme.accent);
          midCassette = { x: sx + shift / 2, y: sy, z: sz - 35 };
          break;
        }

        case 'hairpin': {
          const shift = ex - sx;
          const icyTerrace = diff > 0.3 && variant === 1;
          addSpanRoad(sx, sy, sz, sz - 22, roadW, { curbs: curbSafe, dashes: 'z', yLayer: 0 });
          addSpanRoad(sx + shift / 2, sy, sz - 22, sz - 42, Math.abs(shift) + roadW, {
            tex: icyTerrace ? 'ice' : stageRoadTex, ice: icyTerrace, dashes: 'x', yLayer: 1
          });
          addTurnSign(sx, sy, sz - 41, 0, theme.accent);
          addTurnSign(ex + tDir * (roadW / 2 - 1), sy, sz - 32, -tDir * Math.PI / 2, 0x7ef2c8);
          addSpanRoad(ex, sy, sz - 42, exitDeckZ, roadW, { curbs: curbSafe, dashes: 'z', yLayer: 0 });
          if (diff > 0.35) addPiston(ex, sy, sz - 62, roadW * 0.42, 2.0, 2.8, roadW * 0.25, 1.55 * speedMul, 0.5, theme.accent);
          midCassette = { x: sx + shift / 2, y: sy, z: sz - 32 };
          break;
        }

        case 'boost_hops': {
          const hops = idx >= 140 ? 5 : idx >= 55 ? 4 : 3;
          let curZ = sz, curY = sy;
          const deckW = Math.max(9.5, roadW + 1);
          for (let h = 0; h < hops; h++) {
            addSpanRoad(sx, curY, curZ, curZ - 22, deckW, { curbs: curbSafe, dashes: 'z' });
            addBoost(sx, curY, curZ - 17, Math.min(7.5, deckW - 2.5), 7.5, 0, -1, 51, 11.8);
            addTurboRing(sx, curY + 3.2, curZ - 28, 6.2, 0, -1, 52, 0);
            if (h === 1) midCassette = { x: sx, y: curY, z: curZ - 9 };
            curZ -= 36; curY += 0.8;
          }
          addSpanRoad(sx, curY, curZ, exitDeckZ, Math.max(11, roadW + 2), { curbs: curbSafe, dashes: 'z' });
          break;
        }

        case 'slalom': {
          const w = Math.max(13, roadW + 3.5);
          const icySlalom = diff > 0.45 && variant === 1;
          addSpanRoad(sx, sy, sz, exitDeckZ, w, { tex: icySlalom ? 'ice' : stageRoadTex, ice: icySlalom, curbs: curbSafe, dashes: 'z' });
          const count = idx >= 120 ? 6 : idx >= 50 ? 5 : 4;
          for (let k = 0; k < count; k++) {
            const side = k % 2 === 0 ? -1 : 1;
            const px = sx + side * (w * 0.24);
            const pz = sz - 18 - k * (68 / count);
            addWall(px, sy, pz, w * 0.34, 1.6, 3.0, 0xfff0e6);
            addVoxelTree(px, sy + 1.6, pz, theme.leaf, 0.8);
          }
          break;
        }

        case 'moving_bridges': {
          const count = idx >= 140 ? 5 : idx >= 55 ? 4 : 3;
          addSpanRoad(sx, sy, sz, sz - 14, Math.max(12, roadW + 2), { curbs: curbSafe });
          const bw = Math.max(7.5, 13.5 - diff * 5.8);
          for (let m = 0; m < count; m++) {
            const bNear = sz - 14 - m * 24.5;
            addSpanRoad(sx, sy, bNear, bNear - 24, bw, {
              tex: 'wood', moving: true, moveAxis: 'x',
              moveAmp: 7.5 + diff * 5.2,
              moveSpeed: (0.9 + (m % 2) * 0.2) * speedMul,
              movePhase: m * 2.1,
            });
          }
          const lastEndZ = sz - 14 - count * 24.5;
          addSpanRoad(sx, sy, lastEndZ, exitDeckZ, Math.max(12, roadW + 2), { curbs: curbSafe });
          break;
        }

        case 'twin_split': {
          addSpanRoad(sx, sy, sz, sz - 20, 24, { yLayer: 0 });
          addSpanRoad(sx - 16, sy, sz - 16, sz - 32, 22, { yLayer: 1 });
          addSpanRoad(sx - 22, sy, sz - 32, sz - 82, Math.max(10, roadW), { curbs: 'L', dashes: 'z', yLayer: 2 });
          addSpanRoad(sx - 14, sy, sz - 82, sz - 96, 26, { yLayer: 1 });
          const sw = Math.max(6.8, 9.8 - diff * 2.6);
          addSpanRoad(sx + 12, sy, sz - 20, sz - 46, sw, { tex: 'wood', dashes: 'z', yLayer: 1 });
          addBoost(sx + 12, sy, sz - 41, Math.min(5.6, sw - 1.2), 7, 0, -1, 52, 10.5);
          addTurboRing(sx + 12, sy + 2.8, sz - 52, 5.8, 0, -1, 54, 0);
          addSpanRoad(sx + 12, sy, sz - 58, sz - 92, sw, { tex: 'wood', dashes: 'z', yLayer: 1 });
          addBoost(sx + 12, sy, sz - 84, Math.min(5.6, sw - 1.2), 7, 0, -1, 46, 0);
          addSpanRoad(sx, sy, sz - 92, exitDeckZ, 34, { curbs: curbSafe, yLayer: 0 });
          midCassette = { x: sx - 22, y: sy, z: sz - 56 };
          break;
        }

        case 'crumble_alley': {
          const rows = idx >= 140 ? 11 : idx >= 55 ? 9 : 7;
          const cols = idx >= 100 ? 2 : 3;
          addSpanRoad(sx, sy, sz, sz - 14, 18);
          for (let r = 0; r < rows; r++) {
            const zNear = sz - 14 - r * 10.0;
            for (let c = 0; c < cols; c++) {
              const cxOff = (c - (cols - 1) / 2) * 6.5;
              addSpanRoad(sx + cxOff, sy, zNear, zNear - 9.6, 6.2, { tex: 'crumble', crumble: true, thickness: 1.2 });
            }
          }
          const lastEndZ = sz - 14 - rows * 10.0;
          addSpanRoad(sx, sy, lastEndZ, exitDeckZ, 18, { curbs: curbSafe });
          break;
        }

        case 'sweeper_plaza': {
          const numSweep = idx >= 120 ? 4 : idx >= 50 ? 3 : 2;
          const w = Math.max(18, 29 - diff * 8);
          const icyPlaza = diff > 0.5 && variant === 2;
          addSpanRoad(sx, sy, sz, exitDeckZ, w, { tex: icyPlaza ? 'ice' : stageRoadTex, ice: icyPlaza, curbs: curbSafe, dashes: 'z' });
          for (let s = 0; s < numSweep; s++) {
            addSweeper(sx, sy, sz - 24 - s * 34, w - 4.5, (s % 2 === 0 ? 1 : -1) * (1.0 * speedMul), s % 2 === 0 ? 0xff7eb3 : 0x7ef2c8);
          }
          break;
        }

        case 'ice_chicane': {
          const shift = ex - sx;
          const iw = Math.max(11.5, roadW + 1);
          addSpanRoad(sx, sy, sz, sz - 34, iw, { tex: 'ice', ice: true, curbs: curbSafe, yLayer: 0 });
          addSpanRoad(sx + shift / 2, sy, sz - 34, sz - 54, Math.abs(shift) + iw, { tex: 'ice', ice: true, yLayer: 1 });
          addTurnSign(sx, sy, sz - 53, 0, 0x7ef2c8);
          addTurnSign(ex + tDir * (iw / 2 - 1), sy, sz - 44, -tDir * Math.PI / 2, 0xffd166);
          addSpanRoad(ex, sy, sz - 54, exitDeckZ, iw, { tex: 'ice', ice: true, curbs: curbSafe, yLayer: 0 });
          if (diff > 0.35) addSweeper(ex, sy, sz - 80, Math.max(8, iw - 2.5), -tDir * 0.95 * speedMul, 0x7ef2c8);
          midCassette = { x: sx + shift / 2, y: sy, z: sz - 44 };
          break;
        }

        case 'spiral_climb': {
          const rw = Math.max(11, roadW);
          addSpanRoad(sx, sy, sz, sz - 14, rw + 4, { curbs: curbSafe, yLayer: 0 });
          addRamp(sx, sz - 28, rw, 28, sy, sy + 6, '-z');
          const sideDist = 38;
          const sideX = tDir * sideDist;
          addSpanRoad(sx + sideX / 2, sy + 6, sz - 42, sz - 58, sideDist + rw + 4, { yLayer: 0 });
          addTurnSign(sx, sy + 6, sz - 57, 0, 0xffd166);
          addSpanRoad(sx + sideX, sy + 6, sz - 58, sz - 92, rw + 2, { curbs: tDir > 0 ? 'R' : 'L', dashes: 'z', yLayer: 1 });
          addTurnSign(sx + sideX, sy + 6, sz - 91, 0, 0x7ef2c8);
          const rampSpan = sideDist - (rw + 2) / 2 - (rw + 4) / 2;
          const rampCenterX = sx + tDir * ((rw + 4) / 2 + rampSpan / 2);
          addRamp(rampCenterX, sz - 85, rampSpan, rw, sy + 6, sy + 12, tDir > 0 ? '-x' : '+x');
          addSpanRoad(sx, sy + 12, sz - 78, exitDeckZ, rw + 4, { curbs: tDir > 0 ? 'L' : 'R', yLayer: 0 });
          midCassette = { x: sx + sideX, y: sy + 6, z: sz - 72 };
          break;
        }

        case 'piston_gauntlet': {
          const count = idx >= 120 ? 7 : idx >= 50 ? 6 : 5;
          const pw = Math.max(11, 17.5 - diff * 5.0);
          addSpanRoad(sx, sy, sz, exitDeckZ, pw, { dashes: 'z' });
          const cols = [0xff9a76, 0xff7eb3, 0x7ef2c8, 0xffd166, 0xb99aff, 0xff9ec4];
          for (let p = 0; p < count; p++) {
            addPiston(sx, sy, sz - 20 - p * 18, pw * 0.43, 2.2, 3.0, pw * 0.29, (1.5 + (p % 3) * 0.24) * speedMul, p * 1.4, cols[p % cols.length]);
          }
          break;
        }

        case 'bounce_climb': {
          const pads = idx >= 140 ? 5 : idx >= 55 ? 4 : 3;
          let czPos = sz, cyPos = sy;
          for (let b = 0; b < pads; b++) {
            addSpanRoad(sx, cyPos, czPos, czPos - 20, Math.max(11.5, roadW + 2), { curbs: curbSafe });
            addBounce(sx, cyPos, czPos - 15, 8.5, 6, 21.5, -29, 0);
            if (b === 1) midCassette = { x: sx, y: cyPos, z: czPos - 8 };
            czPos -= 34; cyPos += 3;
          }
          addSpanRoad(sx, cyPos, czPos, exitDeckZ, Math.max(12.5, roadW + 2), { curbs: curbSafe });
          break;
        }

        case 'zigzag_drift': {
          const segs = idx >= 100 ? 4 : 3;
          const zw = Math.max(9.0, roadW);
          let curX = sx, curZ = sz;
          addSpanRoad(curX, sy, curZ, curZ - 16, zw, { curbs: curbSafe, dashes: 'z', yLayer: 0 });
          curZ -= 16;
          for (let k = 0; k < segs; k++) {
            const stepDir = (k % 2 === 0 ? 1 : -1) * tDir;
            const nextX = curX + stepDir * 22;
            addSpanRoad((curX + nextX) / 2, sy, curZ, curZ - 16, 22 + zw, { dashes: 'x', yLayer: 1 });
            addTurnSign(curX, sy, curZ - 15, 0, k % 2 === 0 ? theme.accent : 0x7ef2c8);
            addSpanRoad(nextX, sy, curZ - 16, curZ - 34, zw, { curbs: curbSafe, dashes: 'z', yLayer: 0 });
            if (k === 1) midCassette = { x: (curX + nextX) / 2, y: sy, z: curZ - 8 };
            curX = nextX; curZ -= 34;
          }
          addSpanRoad(ex, sy, curZ, exitDeckZ, zw, { curbs: curbSafe, dashes: 'z', yLayer: 0 });
          break;
        }

        case 'sky_stairs': {
          const steps = idx >= 110 ? 3 : 2;
          const sw = Math.max(9.0, roadW);
          let curZ = sz, curY = sy;
          addSpanRoad(sx, curY, curZ, curZ - 14, sw + 2, { curbs: curbSafe, dashes: 'z' });
          curZ -= 14;
          for (let st = 0; st < steps; st++) {
            addRamp(sx, curZ - 12, sw, 24, curY, curY + 4, '-z');
            curZ -= 24; curY += 4;
            addSpanRoad(sx, curY, curZ, curZ - 24, sw + 2, { dashes: 'z' });
            if (diff > 0.25) addSweeper(sx, curY, curZ - 12, sw - 2, (st % 2 === 0 ? 1 : -1) * 0.95 * speedMul, theme.accent);
            else addBoost(sx, curY, curZ - 18, Math.min(6, sw - 2), 6, 0, -1, 46, 0);
            if (st === 0) midCassette = { x: sx, y: curY, z: curZ - 12 };
            curZ -= 24;
          }
          break;
        }

        case 'crumble_sweep': {
          addSpanRoad(sx, sy, sz, sz - 14, 16);
          for (let r = 0; r < 4; r++) {
            const zNear = sz - 14 - r * 10;
            for (let c = -1; c <= 1; c++) addSpanRoad(sx + c * 6.4, sy, zNear, zNear - 9.6, 6.1, { tex: 'crumble', crumble: true, thickness: 1.2 });
          }
          addSpanRoad(sx, sy, sz - 54, sz - 90, 24, { tex: 'asphalt_night', dashes: 'z' });
          addSweeper(sx, sy, sz - 72, 19, 1.15 * speedMul, 0xff7eb3);
          midCassette = { x: sx + 7, y: sy, z: sz - 72 };
          const cols2 = idx >= 110 ? 2 : 3;
          for (let r = 0; r < 4; r++) {
            const zNear = sz - 90 - r * 10;
            for (let c = 0; c < cols2; c++) addSpanRoad(sx + (c - (cols2 - 1) / 2) * 6.4, sy, zNear, zNear - 9.6, 6.1, { tex: 'crumble', crumble: true, thickness: 1.2 });
          }
          addSpanRoad(sx, sy, sz - 130, exitDeckZ, 16);
          break;
        }

        case 'ice_pistons': {
          const count = idx >= 120 ? 6 : 5;
          const pw = Math.max(11.5, 17 - diff * 4.5);
          addSpanRoad(sx, sy, sz, exitDeckZ, pw, { tex: 'ice', ice: true, curbs: curbSafe });
          const cols = [0x7ef2c8, 0xff7eb3, 0xffd166, 0xb99aff];
          for (let p = 0; p < count; p++) {
            addPiston(sx, sy, sz - 22 - p * 19, pw * 0.44, 2.2, 3.0, pw * 0.28, (1.4 + (p % 2) * 0.25) * speedMul, p * 1.5, cols[p % cols.length]);
          }
          break;
        }

        case 'mega_jump': {
          const jumps = idx >= 140 ? 3 : 2;
          let curZ = sz, curY = sy;
          const jw = Math.max(9.5, roadW + 1);
          for (let j = 0; j < jumps; j++) {
            addSpanRoad(sx, curY, curZ, curZ - 26, jw, { dashes: 'z' });
            addBoost(sx, curY, curZ - 16, Math.min(7, jw - 2.5), 9, 0, -1, 56, 0);
            addRamp(sx, curZ - 34, jw, 16, curY, curY + 3, '-z');
            addBoost(sx, curY + 2.2, curZ - 39, Math.min(6.5, jw - 2.5), 6, 0, -1, 56, 13.5);
            addTurboRing(sx, curY + 5.8, curZ - 52, 6.8, 0, -1, 56, 0);
            if (j === 0) midCassette = { x: sx, y: curY, z: curZ - 12 };
            curZ -= 66; curY += 1.5;
          }
          addSpanRoad(sx, curY, curZ, exitDeckZ, Math.max(11.5, roadW + 2), { dashes: 'z' });
          break;
        }

        case 'pendulum_bridge': {
          const bw = Math.max(8.0, 12.5 - diff * 4.0);
          addSpanRoad(sx, sy, sz, sz - 14, 15);
          addSpanRoad(sx, sy, sz - 14, sz - 38, bw, { tex: 'wood', moving: true, moveAxis: 'x', moveAmp: 8.5, moveSpeed: 1.05 * speedMul, movePhase: 0.4 });
          addSpanRoad(sx, sy, sz - 38, sz - 62, 20, { tex: 'asphalt_night' });
          addSweeper(sx, sy, sz - 50, 16, -1.1 * speedMul, 0xffd166);
          midCassette = { x: sx, y: sy, z: sz - 50 };
          addSpanRoad(sx, sy, sz - 66, sz - 84, bw + 1, { tex: 'wood', moving: true, moveAxis: 'z', moveAmp: 4.5, moveSpeed: 1.15 * speedMul, movePhase: 1.2 });
          addSpanRoad(sx, sy, sz - 88, sz - 112, bw, { tex: 'wood', moving: true, moveAxis: 'x', moveAmp: 9.0, moveSpeed: 1.15 * speedMul, movePhase: 2.5 });
          addSpanRoad(sx, sy, sz - 112, exitDeckZ, 15);
          break;
        }

        case 'narrow_beam': {
          const beamW = Math.max(5.8, 8.0 - diff * 2.0);
          addSpanRoad(sx, sy, sz, sz - 14, 14);
          addSpanRoad(sx, sy, sz - 14, sz - 48, beamW, { tex: 'wood', dashes: 'z' });
          addSpanRoad(sx, sy, sz - 48, sz - 56, 18, { yLayer: 1 });
          addSpanRoad(sx - 6.5, sy, sz - 56, sz - 86, beamW * 0.88, { tex: 'ice', ice: true, yLayer: 0 });
          addSpanRoad(sx + 6.5, sy, sz - 56, sz - 86, beamW * 0.88, { tex: 'wood', yLayer: 0 });
          midCassette = { x: sx + 6.5, y: sy, z: sz - 71 };
          addSpanRoad(sx, sy, sz - 86, sz - 102, 14, { yLayer: 1 });
          addBounce(sx, sy, sz - 98, 7.5, 5.5, 20.5, -28, 0);
          addSpanRoad(sx, sy + 2, sz - 118, exitDeckZ, 13);
          break;
        }

        case 'chaos_mix': {
          addSpanRoad(sx, sy, sz, sz - 14, 18);
          for (let r = 0; r < 3; r++) {
            const zNear = sz - 14 - r * 10;
            for (let c = -1; c <= 1; c++) addSpanRoad(sx + c * 6.4, sy, zNear, zNear - 9.5, 6.1, { tex: 'crumble', crumble: true, thickness: 1.2 });
          }
          addSpanRoad(sx, sy, sz - 44, sz - 66, Math.max(9.0, 13 - diff * 3.5), { tex: 'wood', moving: true, moveAxis: 'x', moveAmp: 8.5, moveSpeed: 1.1 * speedMul, movePhase: 1.0 });
          addSpanRoad(sx, sy, sz - 66, exitDeckZ, 24, { tex: 'ice', ice: true, curbs: curbSafe });
          addSweeper(sx, sy, sz - 94, 19, 1.15 * speedMul, 0xffd166);
          break;
        }

        case 'gauntlet_tower': {
          const gw = Math.max(9.5, roadW + 1);
          addSpanRoad(sx, sy, sz, sz - 14, 16);
          addRamp(sx, sz - 26, gw, 24, sy, sy + 5, '-z');
          for (let r = 0; r < 3; r++) {
            const zNear = sz - 38 - r * 10;
            for (let c = -1; c <= 1; c += 2) addSpanRoad(sx + c * 3.5, sy + 5, zNear, zNear - 9.5, 6.2, { tex: 'crumble', crumble: true, thickness: 1.2 });
          }
          addSpanRoad(sx, sy + 5, sz - 68, sz - 108, 13, { dashes: 'z' });
          addPiston(sx, sy + 5, sz - 80, 5.4, 2.2, 3.0, 3.8, 1.75 * speedMul, 0.3, 0xff7eb3);
          addLaserGate(sx, sy + 5, sz - 90, 13, 2.0 * speedMul, 0.5, 0xff4d88);
          addPiston(sx, sy + 5, sz - 100, 5.4, 2.2, 3.0, 3.8, 1.85 * speedMul, 2.1, 0x7ef2c8);
          midCassette = { x: sx, y: sy + 5, z: sz - 89 };
          addSpanRoad(sx, sy + 5, sz - 108, exitDeckZ, 22, { tex: 'ice', ice: true });
          addSweeper(sx, sy + 5, sz - 128, 18, 1.3 * speedMul, 0xffd166);
          break;
        }

        // ===== NEW ARCHETYPE: PINBALL DRIFT =====
        case 'pinball_plaza': {
          const pw = Math.max(18, 25 - diff * 5);
          addSpanRoad(sx, sy, sz, exitDeckZ, pw, { tex: 'asphalt_night', curbs: curbSafe, dashes: 'z' });
          const cols = [0xff7eb3, 0x7ef2c8, 0xffd166, 0xb99aff];
          const rows = 5;
          for (let r = 0; r < rows; r++) {
            const pz = sz - 20 - r * 18;
            const spread = pw * 0.28;
            if (r % 2 === 0) {
              addPinballBumper(sx - spread, sy, pz, 1.8, cols[r % 4]);
              addPinballBumper(sx + spread, sy, pz, 1.8, cols[(r + 1) % 4]);
            } else {
              addPinballBumper(sx, sy, pz, 2.0, cols[(r + 2) % 4]);
              if (diff > 0.35) {
                addPinballBumper(sx - spread * 1.4, sy, pz, 1.4, cols[0]);
                addPinballBumper(sx + spread * 1.4, sy, pz, 1.4, cols[1]);
              }
            }
          }
          midCassette = { x: sx, y: sy, z: sz - 56 };
          break;
        }

        // ===== NEW ARCHETYPE: TYPHOON BRIDGE =====
        case 'wind_bridge': {
          const ww = Math.max(9.0, roadW + 0.5);
          addSpanRoad(sx, sy, sz, sz - 16, 15, { curbs: curbSafe });
          addSpanRoad(sx, sy, sz - 16, sz - 60, ww, { tex: 'wood', dashes: 'z' });
          addWindZone(sx, sy, sz - 38, ww + 1, 40, tDir, 20 + diff * 18);
          addSpanRoad(sx, sy, sz - 60, sz - 72, 16, { yLayer: 1 });
          midCassette = { x: sx, y: sy, z: sz - 66 };
          addSpanRoad(sx, sy, sz - 72, exitDeckZ, ww, { tex: 'wood', dashes: 'z' });
          addWindZone(sx, sy, sz - 94, ww + 1, 40, -tDir, 22 + diff * 18);
          break;
        }

        // ===== NEW ARCHETYPE: NEON HURDLES (RISING/LOWERING LASER GATES) =====
        case 'laser_run': {
          const lw = Math.max(10.5, roadW + 1);
          addSpanRoad(sx, sy, sz, exitDeckZ, lw, { tex: 'asphalt_night', curbs: curbSafe, dashes: 'z' });
          const gateCount = idx >= 100 ? 6 : 5;
          const gCols = [0xff4d88, 0x7ef2c8, 0xffd166, 0xb99aff];
          for (let g = 0; g < gateCount; g++) {
            addLaserGate(sx, sy, sz - 20 - g * 19, lw, (1.7 + (g % 2) * 0.35) * speedMul, g * 1.35, gCols[g % 4]);
          }
          addBoost(sx, sy, sz - 12, 6, 5, 0, -1, 44, 0);
          break;
        }

        // ===== NEW ARCHETYPE: SKY ELEVATORS (VERTICAL Y-AXIS LIFTS) =====
        case 'elevator_climb': {
          const lifts = idx >= 110 ? 3 : 2;
          let curZ = sz, curY = sy;
          addSpanRoad(sx, curY, curZ, curZ - 14, 15, { curbs: curbSafe });
          curZ -= 14;
          for (let l = 0; l < lifts; l++) {
            // Vertical moving elevator platform oscillating from curY to curY + 5!
            addSpanRoad(sx, curY + 2.5, curZ, curZ - 22, Math.max(10.5, roadW + 1), {
              tex: 'wood', moving: true, moveAxis: 'y', moveAmp: 2.6, moveSpeed: 1.15 * speedMul, movePhase: l * 1.8
            });
            curZ -= 22; curY += 5;
            addSpanRoad(sx, curY, curZ, curZ - 22, Math.max(11, roadW + 1.5), { dashes: 'z' });
            if (l === 0) midCassette = { x: sx, y: curY, z: curZ - 11 };
            curZ -= 22;
          }
          addSpanRoad(sx, curY, curZ, exitDeckZ, 15);
          break;
        }

        // ===== NEW ARCHETYPE: TURBO SKY RINGS =====
        case 'ring_flight': {
          const flights = idx >= 120 ? 3 : 2;
          let curZ = sz, curY = sy;
          const rw = Math.max(10.5, roadW + 1);
          for (let f = 0; f < flights; f++) {
            addSpanRoad(sx, curY, curZ, curZ - 20, rw, { dashes: 'z' });
            addBoost(sx, curY, curZ - 13, 6.5, 7, 0, -1, 52, 0);
            addRamp(sx, curZ - 27, rw, 14, curY, curY + 3.2, '-z');
            addBoost(sx, curY + 2.4, curZ - 32, 6, 5, 0, -1, 54, 13.0);
            // Pair of floating mid-air golden Turbo Rings!
            addTurboRing(sx, curY + 5.8, curZ - 42, 6.6, 0, -1, 55, 5.5);
            addTurboRing(sx, curY + 6.4, curZ - 52, 6.6, 0, -1, 54, 0);
            if (f === 0) midCassette = { x: sx, y: curY, z: curZ - 9 };
            curZ -= 60; curY += 2;
          }
          addSpanRoad(sx, curY, curZ, exitDeckZ, Math.max(13, roadW + 2), { dashes: 'z' });
          break;
        }

        // ===== NEW ARCHETYPE: FROST PINBALL (ICE + PINBALL + SWEEPER) =====
        case 'ice_pinball': {
          const iw = Math.max(18, 24 - diff * 4);
          addSpanRoad(sx, sy, sz, exitDeckZ, iw, { tex: 'ice', ice: true, curbs: curbSafe });
          addPinballBumper(sx - 5, sy, sz - 24, 1.8, 0xff7eb3);
          addPinballBumper(sx + 5, sy, sz - 36, 1.8, 0x7ef2c8);
          addSweeper(sx, sy, sz - 62, iw - 5, 1.05 * speedMul, 0xffd166);
          addPinballBumper(sx - 4.5, sy, sz - 88, 1.9, 0xb99aff);
          addPinballBumper(sx + 4.5, sy, sz - 98, 1.9, 0xff7eb3);
          midCassette = { x: sx, y: sy, z: sz - 62 };
          break;
        }

        // ===== NEW ARCHETYPE: GALE CRUMBLE (CRUMBLE TILES + CROSSWIND!) =====
        case 'wind_crumble': {
          addSpanRoad(sx, sy, sz, sz - 14, 16);
          for (let r = 0; r < 9; r++) {
            const zNear = sz - 14 - r * 10;
            for (let c = -1; c <= 1; c++) {
              addSpanRoad(sx + c * 6.4, sy, zNear, zNear - 9.5, 6.1, { tex: 'crumble', crumble: true, thickness: 1.2 });
            }
          }
          addWindZone(sx, sy, sz - 42, 20, 44, tDir, 18 + diff * 15);
          addWindZone(sx, sy, sz - 84, 20, 38, -tDir, 18 + diff * 15);
          addSpanRoad(sx, sy, sz - 104, exitDeckZ, 16);
          break;
        }

        // ===== NEW ARCHETYPE: LASER GLACIER (ICE + RISING LASERS) =====
        case 'laser_ice': {
          const lw = Math.max(11.5, roadW + 1.5);
          addSpanRoad(sx, sy, sz, exitDeckZ, lw, { tex: 'ice', ice: true, curbs: curbSafe });
          for (let g = 0; g < 5; g++) {
            addLaserGate(sx, sy, sz - 22 - g * 20, lw, (1.85 + (g % 2) * 0.35) * speedMul, g * 1.4, g % 2 === 0 ? 0xff4d88 : 0x7ef2c8);
          }
          break;
        }

        // ===== NEW ARCHETYPE: STORM PINBALL (WIND + PINBALL BUMPERS) =====
        case 'pinball_wind': {
          const pw = Math.max(16, 22 - diff * 4);
          addSpanRoad(sx, sy, sz, exitDeckZ, pw, { tex: 'wood', dashes: 'z' });
          addWindZone(sx, sy, sz - 42, pw + 1, 46, tDir, 20 + diff * 16);
          addWindZone(sx, sy, sz - 88, pw + 1, 44, -tDir, 20 + diff * 16);
          for (let b = 0; b < 6; b++) {
            const bx = sx + ((b % 2 === 0 ? 1 : -1) * (pw * 0.24));
            addPinballBumper(bx, sy, sz - 22 - b * 16, 1.8, b % 2 === 0 ? 0xffd166 : 0xff7eb3);
          }
          break;
        }

        // ===== NEW ARCHETYPE: HYPER OBBY MIX (336 UNIQUE 3-SECTION COMBOS!) =====
        case 'gauntlet_chaos': {
          const segs = meta.mixSegs || [0, 1, 2];
          addSpanRoad(sx, sy, sz, sz - 14, 16);
          addModularSegment(segs[0], sx, sy, sz - 14, roadW);
          addModularSegment(segs[1], sx, sy, sz - 54, roadW);
          addModularSegment(segs[2], sx, sy, sz - 94, roadW);
          addSpanRoad(sx, sy, sz - 134, exitDeckZ, 16);
          midCassette = { x: sx, y: sy, z: sz - 74 };
          break;
        }

        case 'summit_finale': {
          addSpanRoad(sx, sy, sz, sz - 42, 20, { tex: 'asphalt_night', curbs: 'LR', dashes: 'z' });
          addCassetteArch(sx, sy, sz - 14, 0x2d2244);
          addBoost(sx, sy, sz - 32, 9, 10, 0, -1, 56, 0);
          addRamp(sx, sz - 59, 18, 34, sy, sy + 6, '-z');
          addCassetteArch(sx, sy + 4, sz - 70, 0x4b3d7a);
          addSpanRoad(sx, sy + 6, sz - 76, sz - 92, 20, { tex: 'asphalt_night', curbs: 'LR' });
          addBoost(sx, sy + 6, sz - 85, 9, 8, 0, -1, 52, 10);
          addTurboRing(sx, sy + 9.2, sz - 98, 7.5, 0, -1, 54, 0);
          addSpanRoad(sx, sy + 6, sz - 104, sz - 160, 46, { tex: 'asphalt_night', curbs: 'LRF' });
          addArch(sx, sy + 6, sz - 136, 22, true, checkpoints[TOTAL_STAGES]);
          addVoxelTree(sx - 18, sy + 6, sz - 118, 0xff9ec4, 1.4);
          addVoxelTree(sx + 18, sy + 6, sz - 118, 0x7ef2c8, 1.4);
          addVoxelTree(sx - 18, sy + 6, sz - 148, 0xffd166, 1.5);
          addVoxelTree(sx + 18, sy + 6, sz - 148, 0xff9a76, 1.5);
          midCassette = { x: sx, y: sy + 6, z: sz - 82 };
          break;
        }
      }

      // ===== LAYER DYNAMIC STAGE MUTATOR (Stage 21+ extra twist!) =====
      if (meta.mutator && meta.arch !== 'summit_finale') {
        const mZ = (sz + ez) / 2;
        const mX = (sx + ex) / 2;
        const mY = (sy + ey) / 2;
        if (meta.mutator.id === 'wind') {
          addWindZone(mX, mY, mZ, 22, 34, tDir, 15 + diff * 14);
        } else if (meta.mutator.id === 'pinball') {
          addPinballBumper(sx, sy, sz - 18, 1.55, 0xffd166);
          addPinballBumper(ex, ey, ez + 16, 1.55, 0xff7eb3);
        } else if (meta.mutator.id === 'laser') {
          addLaserGate(ex, ey, ez + 14, Math.max(10, roadW), 1.9 * speedMul, 0.7, 0xff4d88);
        } else if (meta.mutator.id === 'rings') {
          addTurboRing(sx, sy + 2.5, sz - 18, 6.2, 0, -1, 52, 0);
        }
      }

      // Place 3 Collectible Golden Lofi Cassettes cleanly ON-ROAD!
      addCassettePickup(sx, sy, sz - 10, 'a');
      addCassettePickup(midCassette.x, midCassette.y, midCassette.z, 'b');
      if (meta.arch !== 'summit_finale') addCassettePickup(ex, ey, ez + 4, 'c');
      else addCassettePickup(ex, ey, sz - 122, 'c');

      // Place Zone-Varied Decorative Lofi Landmarks ONLY where they NEVER overlap ANY road!
      const safeSide = -tDir;
      const lm1X = sx + safeSide * 32;
      const lm1Z = sz - 34;
      if (!overlapsAnyRoad(lm1X, lm1Z, 10, 10)) {
        const style = (theme.propStyle + idx) % 6;
        if (style === 0) addFloatingIsland(lm1X, sy + 1, lm1Z, 9, 9);
        else if (style === 1) { addFloatingIsland(lm1X, sy + 0.5, lm1Z, 8, 8); addToriiProp(lm1X, sy + 1.0, lm1Z); }
        else if (style === 2) addFloatingVinyl(lm1X, sy + 10, lm1Z);
        else if (style === 3) addSkyLantern(lm1X, sy + 8, lm1Z);
        else if (style === 4) { addFloatingIsland(lm1X, sy + 0.5, lm1Z, 7, 7); addVendingMachine(lm1X, sy + 1.0, lm1Z); }
        else addCrystalPillar(lm1X, sy + 1, lm1Z);
      }

      const lm2X = ex - safeSide * 34;
      const lm2Z = (sz + ez) / 2 - 14;
      if (!overlapsAnyRoad(lm2X, lm2Z, 10, 10)) {
        const style2 = (theme.propStyle + idx + 2) % 6;
        if (style2 === 0) addCrystalPillar(lm2X, ey + 1, lm2Z);
        else if (style2 === 1) addFloatingVinyl(lm2X, ey + 11, lm2Z);
        else if (style2 === 2) addSkyLantern(lm2X, ey + 9, lm2Z);
        else if (style2 === 3) addFloatingIsland(lm2X, ey + 1, lm2Z, 9, 9);
        else if (style2 === 4) { addFloatingIsland(lm2X, ey + 0.5, lm2Z, 7, 7); addVendingMachine(lm2X, ey + 1.0, lm2Z); }
        else { addFloatingIsland(lm2X, ey + 0.5, lm2Z, 8, 8); addToriiProp(lm2X, ey + 1.0, lm2Z); }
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
        if (obj.geometry && !obj.geometry.userData.shared) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => { if (!m.userData.shared) m.dispose(); });
          else if (!obj.material.userData.shared) obj.material.dispose();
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
      bumpers.length = 0;
      windZones.length = 0;
      gates.length = 0;
      rings.length = 0;
      pickups.length = 0;
      chunks.forEach((ch) => {
        for (let i = 0; i < ch.surfaces.length; i++) surfaces.push(ch.surfaces[i]);
        for (let i = 0; i < ch.walls.length; i++) walls.push(ch.walls[i]);
        for (let i = 0; i < ch.boosts.length; i++) boosts.push(ch.boosts[i]);
        for (let i = 0; i < ch.bounces.length; i++) bounces.push(ch.bounces[i]);
        for (let i = 0; i < ch.sweepers.length; i++) sweepers.push(ch.sweepers[i]);
        for (let i = 0; i < ch.pistons.length; i++) pistons.push(ch.pistons[i]);
        for (let i = 0; i < ch.bumpers.length; i++) bumpers.push(ch.bumpers[i]);
        for (let i = 0; i < ch.windZones.length; i++) windZones.push(ch.windZones[i]);
        for (let i = 0; i < ch.gates.length; i++) gates.push(ch.gates[i]);
        for (let i = 0; i < ch.rings.length; i++) rings.push(ch.rings[i]);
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
      for (const key of Array.from(chunks.keys())) {
        if (key < minKeep - 1 || key > maxKeep + 1) { disposeChunk(key); changed = true; }
      }
      for (let i = minKeep; i <= maxKeep; i++) {
        if (!chunks.has(i)) { buildChunk(i); changed = true; }
      }
      if (changed) rebuildPhysicsLists();
    }

    ensureWindow(0);

    function update(dt, time, focusPos) {
      for (let i = 0; i < surfaces.length; i++) {
        const s = surfaces[i];
        if (s.type === 'moving') {
          const prevX = s.x, prevY = s.y, prevZ = s.z;
          const offset = Math.sin(time * s.moveSpeed + s.movePhase) * s.moveAmp;
          if (s.moveAxis === 'x') s.x = s.baseX + offset;
          else if (s.moveAxis === 'y') s.y = s.baseY + offset;
          else s.z = s.baseZ + offset;
          s.vx = dt > 0 ? (s.x - prevX) / dt : 0;
          s.vy = dt > 0 ? (s.y - prevY) / dt : 0;
          s.vz = dt > 0 ? (s.z - prevZ) / dt : 0;
          s.mesh.position.set(s.x, s.y - s.thickness / 2, s.z);
        } else if (s.type === 'crumble') {
          if (s.crumbleState === 'shaking') {
            s.crumbleTimer += dt;
            s.mesh.position.x = s.baseX + (Math.random() - 0.5) * 0.25;
            s.mesh.position.y = s.baseY - s.thickness / 2 - s.crumbleTimer * 0.18;
            if (s.crumbleTimer >= s.crumbleDelay) { s.crumbleState = 'fallen'; s.crumbleTimer = 0; }
          } else if (s.crumbleState === 'fallen') {
            s.crumbleTimer += dt;
            s.mesh.position.y -= 26 * dt;
            s.mesh.visible = s.crumbleTimer < 0.7;
            if (s.crumbleTimer >= 3.0) {
              s.crumbleState = 'solid'; s.crumbleTimer = 0; s.mesh.visible = true;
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
        p.x = p.baseX + Math.sin(time * p.speed + p.phase) * p.amp;
        p.vx = dt > 0 ? (p.x - prevX) / dt : 0;
        p.mesh.position.x = p.x;
      }

      // Pinball bumper pop animation
      for (let i = 0; i < bumpers.length; i++) {
        const bm = bumpers[i];
        if (bm.popTimer > 0) {
          bm.popTimer = Math.max(0, bm.popTimer - dt);
          const sc = 1 + (bm.popTimer / 0.25) * 0.35;
          bm.group.scale.set(sc, sc, sc);
        } else {
          bm.group.scale.set(1, 1, 1);
        }
      }

      // Spin sky turbine fans & animate wind streaks
      for (let i = 0; i < windZones.length; i++) {
        const wz = windZones[i];
        wz.bladeGroup.rotation.x += dt * 11;
        for (let k = 0; k < wz.streaks.length; k++) {
          const st = wz.streaks[k];
          st.position.x += wz.dirSign * dt * 22;
          if (Math.abs(st.position.x - wz.x) > wz.w / 2 + 1) {
            st.position.x = wz.x - wz.dirSign * (wz.w / 2);
          }
        }
      }

      // Rising / lowering neon laser gates
      for (let i = 0; i < gates.length; i++) {
        const g = gates[i];
        g.y = g.baseY + Math.sin(time * g.speed + g.phase) * g.amp;
        g.mesh.position.y = g.y;
      }

      // Spin Turbo Sky Rings
      for (let i = 0; i < rings.length; i++) {
        const rg = rings[i];
        if (rg.cooldown > 0) rg.cooldown -= dt;
        rg.group.rotation.z = time * 1.8 + i;
      }

      for (let i = 0; i < pickups.length; i++) {
        const pk = pickups[i];
        if (!pk.collected) {
          pk.mesh.rotation.y = time * 2.2 + i;
          pk.mesh.position.y = pk.baseY + Math.sin(time * 3.0 + i) * 0.28;
        }
      }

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
          s.crumbleState = 'solid'; s.crumbleTimer = 0; s.mesh.visible = true;
          s.mesh.position.set(s.baseX, s.baseY - s.thickness / 2, s.baseZ);
        }
      }
    }

    return {
      TOTAL_STAGES, THEMES, STAGE_META,
      surfaces, walls, boosts, bounces, sweepers, pistons,
      bumpers, windZones, gates, rings, pickups, checkpoints,
      ensureWindow, update, resetCrumbleTiles,
    };
  }

  return { TOTAL_STAGES, THEMES, STAGE_META, buildWorld };
})();
