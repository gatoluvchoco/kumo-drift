// 300 Progressive Lofi Blocky Drift Obby Stages (15 Zones x 20 Stages, 22 Unique Archetypes)
// Strict Zero-Overlap Stage Boundary Contract:
//   - Every stage idx owns STRICTLY Z in [end.z, start.z] (driving toward -Z).
//   - Only Stage 0 adds a behind-start Launch Plaza at Z[0, +14].
//   - Every stage 0..298 ends with a clean 8-unit Checkpoint Exit Deck at Z[end.z, end.z + 8].
//   - Result: Zero overlapping roads, zero Z-fighting, zero start-spawn glitches on all 300 stages!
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

  // 32 Distinct Obby Archetypes spanning beginner chill -> nightmare sky apex!
  const ARCHETYPE_INFO = {
    s_curve:              { label: 'Drift Boulevard',   hint: 'Smooth steering + hold DRIFT in corners to charge Drift Boost!' },
    hairpin:              { label: 'Hairpin Terrace',   hint: 'Brake gently or hold DRIFT to glide cleanly around the terrace.' },
    boost_hops:           { label: 'Cloud Hopper',      hint: 'Line up straight on the mint Boost Pads to clear the cloud gaps!' },
    slalom:               { label: 'Bonsai Slalom',     hint: 'Weave smoothly around the chunky voxel bonsai planters.' },
    moving_bridges:       { label: 'Moving Bridges',    hint: 'Time your entry onto each floating wooden bridge!' },
    twin_split:           { label: 'Twin Split',        hint: 'Left: wide chill drift loop. Right: narrow boost shortcut!' },
    crumble_alley:        { label: 'Crumble Alley',     hint: 'Cracked orange tiles drop shortly after touch — keep rolling!' },
    sweeper_plaza:        { label: 'Sweeper Plaza',     hint: 'Steer around the giant rotating neon sweeper arms!' },
    ice_chicane:          { label: 'Ice Rink Drift',    hint: 'Frosted pastel ice is slippery — steer early and glide!' },
    spiral_climb:         { label: 'Spiral Ascent',     hint: 'Climb the wooden ramps higher into the lofi sky!' },
    piston_gauntlet:      { label: 'Bumper Gauntlet',   hint: 'Slip past the sliding pastel pistons before they shove you!' },
    bounce_climb:         { label: 'Bounce & Bank',     hint: 'Hit the pink-gold Bounce Pads straight to hop up the islands!' },
    zigzag_drift:         { label: 'Neon Zigzag',       hint: 'Chain rapid left-right drifts through the sky chicanes!' },
    sky_stairs:           { label: 'Sky Staircase',     hint: 'Power up the stacked wooden ramps and watch the drop-offs!' },
    checker_leap:         { label: 'Checker Leap',      hint: 'Aim diagonally across staggered sky pads — nail every landing!' },
    wave_ramps:           { label: 'Sky Rollercoaster', hint: 'Surf the up-and-down ramp waves and watch the crests!' },
    bounce_zigzag:        { label: 'Pinball Sky',       hint: 'Diagonal bounce pads sling you left & right across sky islands!' },
    crumble_maze:         { label: 'Shatter Labyrinth', hint: 'Weave around wall dividers on vanishing tiles — never stop!' },
    double_sweeper_bridge:{ label: 'Twin Vortex',       hint: 'Counter-rotating dual sweepers — time the gap and boost through!' },
    crumble_sweep:        { label: 'Shatter Spin',      hint: 'Sprint across crumbling tiles straight into a spinning sweeper!' },
    ice_pistons:          { label: 'Glacier Crush',     hint: 'Slippery ice + sliding pastel pistons — counter-steer early!' },
    mega_jump:            { label: 'Hyper Launch',      hint: 'Hit the double-boost ramps dead straight to clear huge canyons!' },
    piston_slalom:        { label: 'Crusher Alley',     hint: 'Opposing pistons slam from both sides — thread the needle!' },
    ice_spiral:           { label: 'Frozen Corkscrew',  hint: 'Elevated icy hairpins with steep ramps — feather the throttle!' },
    moving_crumble:       { label: 'Phantom Crossing',  hint: 'Alternating moving bridges and crumbling pads — commit fast!' },
    pendulum_bridge:      { label: 'Drift Pendulum',    hint: 'Cross swaying X & Z bridges around a sweeper rest island!' },
    narrow_beam:          { label: 'Skyline Tightrope', hint: 'Razor-thin beams with zero guardrails — stay steady!' },
    chaos_mix:            { label: 'Chaos Chicane',     hint: 'Crumble tiles, moving bridge & icy sweeper — stay sharp!' },
    laser_gauntlet:       { label: 'Neon Shredder',     hint: 'HARD OBBY: Fast sweepers, crusher pistons & canyon boost!' },
    gauntlet_tower:       { label: 'Astral Gauntlet',   hint: 'EXTREME OBBY: Ramp, crumble, pistons & ice sweeper in one run!' },
    apex_hell:            { label: 'Sky Apex Trial',    hint: 'NIGHTMARE OBBY: Tightrope, diagonal bounce, ice crumble & crushers!' },
    summit_finale:        { label: 'Astral Crown 300',  hint: 'STAGE 300 FINALE! Blast through the giant cassette arches to the Crown!' },
  };

  const DIFF_TIERS = [
    { maxStage: 20,  tag: 'CHILL',     stars: '★' },
    { maxStage: 60,  tag: 'SPICY',     stars: '★★' },
    { maxStage: 130, tag: 'HARD',      stars: '★★★' },
    { maxStage: 220, tag: 'EXTREME',   stars: '★★★★' },
    { maxStage: 300, tag: 'NIGHTMARE', stars: '★★★★★' },
  ];

  function getDiffTier(stageNum) {
    for (let i = 0; i < DIFF_TIERS.length; i++) {
      if (stageNum <= DIFF_TIERS[i].maxStage) return DIFF_TIERS[i];
    }
    return DIFF_TIERS[DIFF_TIERS.length - 1];
  }

  // Deterministic pseudo-random helper so every one of the 300 stages is always identical
  function seeded(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  // Tiered archetype picker: unlocks harder obbies as level increases, NEVER repeats last 8 stages!
  const pickedHistory = [];
  function pickArchetype(idx) {
    if (idx === TOTAL_STAGES - 1) return 'summit_finale';
    // First 20 stages: 20 COMPLETELY DIFFERENT obbies in a row so every single early stage feels brand new!
    const intro = [
      's_curve', 'boost_hops', 'slalom', 'moving_bridges', 'hairpin',
      'crumble_alley', 'bounce_climb', 'twin_split', 'sweeper_plaza', 'wave_ramps',
      'ice_chicane', 'piston_gauntlet', 'checker_leap', 'spiral_climb', 'zigzag_drift',
      'bounce_zigzag', 'sky_stairs', 'crumble_maze', 'double_sweeper_bridge', 'mega_jump'
    ];
    if (idx < intro.length) return intro[idx];

    let pool;
    if (idx < 60) {
      // Tier 2 SPICY (Stages 21-60): Rich mix of mid-tier obbies + waves, checker leap, pinball bounce, shatter labyrinth
      pool = [
        'checker_leap', 'wave_ramps', 'bounce_zigzag', 'crumble_maze', 'double_sweeper_bridge',
        'zigzag_drift', 'sky_stairs', 'moving_bridges', 'crumble_alley', 'sweeper_plaza',
        'ice_chicane', 'spiral_climb', 'piston_gauntlet', 'bounce_climb', 'twin_split',
        'boost_hops', 'mega_jump', 'slalom', 'hairpin'
      ];
    } else if (idx < 130) {
      // Tier 3 HARD (Stages 61-130): Drops easy curves, unlocks Crusher Alley, Frozen Corkscrew, Phantom Crossing, Shatter Spin, Glacier Crush, Chaos Chicane
      pool = [
        'piston_slalom', 'ice_spiral', 'moving_crumble', 'crumble_sweep', 'ice_pistons',
        'chaos_mix', 'double_sweeper_bridge', 'crumble_maze', 'bounce_zigzag', 'checker_leap',
        'wave_ramps', 'mega_jump', 'zigzag_drift', 'sky_stairs', 'moving_bridges',
        'crumble_alley', 'sweeper_plaza', 'piston_gauntlet', 'bounce_climb', 'spiral_climb'
      ];
    } else if (idx < 220) {
      // Tier 4 EXTREME (Stages 131-220): Unlocks Neon Shredder, Skyline Tightrope, Drift Pendulum, Astral Gauntlet
      pool = [
        'laser_gauntlet', 'gauntlet_tower', 'narrow_beam', 'pendulum_bridge', 'piston_slalom',
        'ice_spiral', 'moving_crumble', 'crumble_sweep', 'ice_pistons', 'chaos_mix',
        'double_sweeper_bridge', 'crumble_maze', 'bounce_zigzag', 'checker_leap', 'wave_ramps',
        'mega_jump', 'zigzag_drift', 'sky_stairs'
      ];
    } else {
      // Tier 5 NIGHTMARE (Stages 221-299): Unlocks Sky Apex Trial & emphasizes the hardest multi-hazard gauntlets!
      pool = [
        'apex_hell', 'gauntlet_tower', 'laser_gauntlet', 'narrow_beam', 'pendulum_bridge',
        'moving_crumble', 'piston_slalom', 'ice_spiral', 'crumble_sweep', 'ice_pistons',
        'chaos_mix', 'double_sweeper_bridge', 'crumble_maze', 'bounce_zigzag', 'checker_leap',
        'mega_jump', 'wave_ramps'
      ];
    }

    const recent = pickedHistory.slice(Math.max(0, idx - 8), idx);
    const startOff = Math.floor(seeded(idx * 17 + 11) * pool.length);
    for (let k = 0; k < pool.length; k++) {
      const cand = pool[(startOff + k) % pool.length];
      if (!recent.includes(cand)) return cand;
    }
    return pool[startOff];
  }

  // Precompute all 300 stage metadata + exact seamless anchor coordinates!
  const STAGE_META = [];
  const STAGE_ANCHORS = []; // length 301 (index 0..299 start of each stage, 300 = finish!)

  (function precomputeCourse() {
    let cx = 0;
    let cy = 0;
    let cz = 0;

    for (let i = 0; i < TOTAL_STAGES; i++) {
      // Rotate sky/atmosphere theme every 5 stages (with zone progression) so visuals constantly refresh!
      const themeIdx = i === TOTAL_STAGES - 1
        ? THEMES.length - 1
        : (Math.floor(i / 5) + Math.floor(i / 20) * 2) % THEMES.length;
      const arch = pickArchetype(i);
      pickedHistory[i] = arch;
      const diff = i / (TOTAL_STAGES - 1); // 0.0 -> 1.0
      const dirSign = (seeded(i + 42) > 0.5 ? 1 : -1);
      const turnDir = cx > 42 ? -1 : cx < -42 ? 1 : dirSign;
      const variant = Math.floor(seeded(i * 19 + 5) * 5); // 0..4 visual/surface/prop flavor
      const diffTier = getDiffTier(i + 1);

      const info = ARCHETYPE_INFO[arch];
      const suffix = i < 20 ? '' : ` ${diffTier.stars}`;
      STAGE_META.push({
        num: i + 1,
        name: i === TOTAL_STAGES - 1 ? 'Astral Crown Summit' : `${info.label}${suffix}`,
        themeIdx,
        arch,
        diff,
        diffTier: diffTier.tag,
        turnDir,
        variant,
        hint: info.hint,
      });

      STAGE_ANCHORS.push({ x: cx, y: cy, z: cz, yaw: 0 });

      let dx = 0, dy = 0, dz = -92;
      switch (arch) {
        case 's_curve': {
          const shift = 18 + Math.floor(seeded(i + 11) * 14);
          dx = turnDir * shift; dy = 0; dz = -92;
          break;
        }
        case 'hairpin': {
          const shift = 30 + Math.floor(seeded(i + 13) * 14);
          dx = turnDir * shift; dy = 0; dz = -90;
          break;
        }
        case 'boost_hops': {
          const hops = i >= 180 ? 5 : i >= 65 ? 4 : 3;
          dx = 0; dy = hops * 0.8; dz = -(hops * 36 + 26);
          break;
        }
        case 'slalom':
          dx = 0; dy = 0; dz = -104;
          break;
        case 'moving_bridges': {
          const count = i >= 180 ? 5 : i >= 70 ? 4 : 3;
          dx = 0; dy = 0; dz = -(14 + count * 24.5 + 24);
          break;
        }
        case 'twin_split':
          dx = 0; dy = 0; dz = -118;
          break;
        case 'crumble_alley': {
          const rows = i >= 180 ? 11 : i >= 65 ? 9 : 7;
          dx = 0; dy = 0; dz = -(14 + rows * 10 + 22);
          break;
        }
        case 'sweeper_plaza': {
          const numSweep = i >= 160 ? 4 : i >= 65 ? 3 : 2;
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
          const count = i >= 160 ? 7 : i >= 65 ? 6 : 5;
          dx = 0; dy = 0; dz = -(26 + count * 18 + 8);
          break;
        }
        case 'bounce_climb': {
          const pads = i >= 180 ? 5 : i >= 70 ? 4 : 3;
          dx = 0; dy = pads * 3; dz = -(pads * 34 + 24);
          break;
        }
        case 'zigzag_drift': {
          const segs = i >= 130 ? 4 : 3;
          dx = (segs % 2 === 1) ? turnDir * 22 : 0;
          dy = 0;
          dz = -(16 + segs * 34 + 24);
          break;
        }
        case 'sky_stairs': {
          const steps = i >= 130 ? 3 : 2;
          dx = 0; dy = steps * 4; dz = -(14 + steps * 48 + 8);
          break;
        }
        case 'checker_leap': {
          const hops = i >= 170 ? 5 : i >= 65 ? 4 : 3;
          dx = 0; dy = hops * 1.0; dz = -(16 + hops * 34 + 22);
          break;
        }
        case 'wave_ramps': {
          const waves = i >= 150 ? 3 : 2;
          dx = 0; dy = 0; dz = -(14 + waves * 52 + 16);
          break;
        }
        case 'bounce_zigzag': {
          const hops = i >= 160 ? 4 : 3;
          dx = (hops % 2 === 1) ? turnDir * 14 : 0;
          dy = hops * 2.5;
          dz = -(16 + hops * 34 + 22);
          break;
        }
        case 'crumble_maze': {
          const segs = i >= 160 ? 4 : 3;
          dx = 0; dy = 0; dz = -(14 + segs * 30 + 20);
          break;
        }
        case 'double_sweeper_bridge': {
          const pairs = i >= 160 ? 3 : 2;
          dx = 0; dy = 0; dz = -(16 + pairs * 46 + 16);
          break;
        }
        case 'crumble_sweep':
          dx = 0; dy = 0; dz = -150;
          break;
        case 'ice_pistons': {
          const count = i >= 150 ? 7 : 5;
          dx = 0; dy = 0; dz = -(28 + count * 19 + 8);
          break;
        }
        case 'mega_jump': {
          const jumps = i >= 160 ? 3 : 2;
          dx = 0; dy = jumps * 1.5; dz = -(jumps * 66 + 30);
          break;
        }
        case 'piston_slalom': {
          const pairs = i >= 160 ? 6 : 4;
          dx = 0; dy = 0; dz = -(24 + pairs * 22 + 14);
          break;
        }
        case 'ice_spiral':
          dx = 0; dy = 12; dz = -124;
          break;
        case 'moving_crumble': {
          const cycles = i >= 170 ? 3 : 2;
          dx = 0; dy = 0; dz = -(14 + cycles * 52 + 18);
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
        case 'laser_gauntlet':
          dx = 0; dy = 1.5; dz = -168;
          break;
        case 'gauntlet_tower':
          dx = 0; dy = 5; dz = -160;
          break;
        case 'apex_hell':
          dx = 0; dy = 5; dz = -182;
          break;
        case 'summit_finale':
          dx = 0; dy = 6; dz = -136;
          break;
      }

      cx += dx;
      cy += dy;
      cz += dz;
    }
    // Finish plaza anchor (index 300)
    STAGE_ANCHORS.push({ x: cx, y: cy, z: cz, yaw: 0 });
  })();

  function buildWorld(scene) {
    const Tex = window.DRIFT.Textures;
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // Active streamed chunks keyed by stageIndex (0..299)
    const chunks = new Map();

    // Active flattened physics arrays (rebuilt only when chunks load/unload!)
    const surfaces = [];
    const walls = [];
    const boosts = [];
    const bounces = [];
    const sweepers = [];
    const pistons = [];
    const pickups = [];

    // All 301 checkpoint coordinates (always available for warping & detection!)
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

    // Floating clouds pool: strictly BELOW the road (-34 to -18) or far to the sides so they NEVER block the road!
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

    // Build a single stage chunk cleanly into its own Group + local physics lists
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

      // Progressive width & speed scaling across 300 stages:
      // Stage 1: wide 16.5u -> Stage 100: ~11.5u -> Stage 200: ~8.5u -> Stage 300: razor-sharp 6.8u!
      const roadW = Math.max(6.8, Math.round((16.5 - Math.pow(diff, 0.85) * 9.7) * 2) / 2);
      const speedMul = 1.0 + diff * 1.55;
      // Guardrails fade out quickly as difficulty climbs: early safe -> mid partial -> high ZERO guardrails!
      const curbSafe = diff < 0.22 ? 'LR' : (diff < 0.40 && variant === 0 ? 'LR' : '');

      // Per-stage road texture & neon rail flavor so every stage looks visually distinct!
      const neonPalette = [0xff9a76, 0x7ef2c8, 0xff7eb3, 0xffd166, 0xb99aff, 0x6ce5ff];
      const stageNeon = neonPalette[(idx * 3 + variant) % neonPalette.length];
      let stageRoadTex = theme.roadTex;
      if (!meta.arch.includes('ice')) {
        if (variant === 1) stageRoadTex = 'asphalt_night';
        else if (variant === 2) stageRoadTex = 'wood';
        else if (variant === 3 && diff > 0.15) stageRoadTex = 'asphalt_night';
      }
      const stageRoadTint = stageRoadTex === 'wood' ? 0xffffff : theme.roadTint;
      const showNeonRails = (variant === 1 || variant === 3 || diff > 0.45);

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
          const trimCol = showNeonRails ? stageNeon : 0x4a3b5c;
          const trimMat = new THREE.MeshStandardMaterial({
            color: trimCol,
            emissive: showNeonRails ? trimCol : 0x000000,
            emissiveIntensity: showNeonRails ? 0.45 : 0,
            roughness: showNeonRails ? 0.35 : 0.9,
          });
          const trim = new THREE.Mesh(new THREE.BoxGeometry(Math.max(1, w - 0.5), 0.55, Math.max(1, d - 0.5)), trimMat);
          trim.position.set(x, topY + yVisualShift - thickness - 0.28, z);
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
          crumbleDelay: Math.max(0.40, 1.15 - diff * 0.75),
        };
        chunk.surfaces.push(surf);
        if (o.curbs) addCurbs(x, topY, z, w, d, o.curbs);
        return surf;
      }

      // Exact Z-bounded road helper: zNear > zFar (since driving direction is -Z)
      // Guarantees ZERO boundary overshoot and ZERO start/end overlap!
      function addSpanRoad(x, topY, zNear, zFar, w, opts) {
        const d = zNear - zFar;
        if (d <= 0.1) return null;
        return addRoad(x, topY, (zNear + zFar) / 2, w, d, opts);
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
        // Trim longitudinal curbs slightly from both ends so they NEVER clip into checkpoint gate pillars!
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

      function addCrystalPillar(x, y, z) {
        const cg = new THREE.Group();
        cg.position.set(x, y, z);
        const base = new THREE.Mesh(
          new THREE.BoxGeometry(3.6, 12, 3.6),
          new THREE.MeshStandardMaterial({ color: 0x2d2244, roughness: 0.65 })
        );
        base.position.y = -4;
        cg.add(base);
        const crystal = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, 7.5, 2.2),
          new THREE.MeshStandardMaterial({ color: theme.accent, emissive: theme.accent, emissiveIntensity: 0.65, roughness: 0.25 })
        );
        crystal.position.y = 5.5;
        crystal.rotation.y = Math.PI / 4;
        cg.add(crystal);
        group.add(cg);
      }

      function addSkyLantern(x, y, z) {
        const lg = new THREE.Group();
        lg.position.set(x, y, z);
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, 3.2, 2.2),
          new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xff9a76, emissiveIntensity: 0.75, roughness: 0.4 })
        );
        lg.add(body);
        const cap = new THREE.Mesh(
          new THREE.BoxGeometry(2.8, 0.5, 2.8),
          new THREE.MeshStandardMaterial({ color: 0x2b1f3b })
        );
        cap.position.y = 1.8;
        lg.add(cap);
        group.add(lg);
      }

      function addToriiProp(x, y, z) {
        const tg = new THREE.Group();
        tg.position.set(x, y, z);
        const red = new THREE.MeshStandardMaterial({ color: 0xff6b7a, roughness: 0.65 });
        const dark = new THREE.MeshStandardMaterial({ color: 0x2b1f3b, roughness: 0.7 });
        const pL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 7.5, 0.9), red); pL.position.set(-3.2, 3.75, 0); tg.add(pL);
        const pR = new THREE.Mesh(new THREE.BoxGeometry(0.9, 7.5, 0.9), red); pR.position.set(3.2, 3.75, 0); tg.add(pR);
        const top = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.9, 1.2), dark); top.position.set(0, 7.8, 0); tg.add(top);
        const mid = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.6, 0.8), red); mid.position.set(0, 6.2, 0); tg.add(mid);
        group.add(tg);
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
        const gateW = w + 1.4; // Pillars sit strictly OUTSIDE road curbs!
        const pillarMat = new THREE.MeshStandardMaterial({ color: isFinish ? 0xffd166 : 0xfff5e6, roughness: 0.6 });
        const glowColor = isFinish ? 0xffd166 : (cpRef && cpRef.triggered ? 0xffd166 : 0x7ef2c8);
        const glowMat = new THREE.MeshStandardMaterial({ color: glowColor, emissive: glowColor, emissiveIntensity: 0.75, roughness: 0.25 });

        const pL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 6.2, 0.85), pillarMat);
        pL.position.set(-gateW / 2, 3.1, 0);
        g.add(pL);
        const pR = new THREE.Mesh(new THREE.BoxGeometry(0.85, 6.2, 0.85), pillarMat);
        pR.position.set(gateW / 2, 3.1, 0);
        g.add(pR);
        const topBar = new THREE.Mesh(new THREE.BoxGeometry(gateW + 1.4, 0.95, 1.05), pillarMat);
        topBar.position.set(0, 6.3, 0);
        g.add(topBar);
        const neonStrip = new THREE.Mesh(new THREE.BoxGeometry(gateW - 0.2, 0.3, 0.3), glowMat);
        neonStrip.position.set(0, 5.65, 0);
        g.add(neonStrip);

        // Crisp checkered start/checkpoint strip sitting cleanly on the seam with negative polygonOffset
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

      // Check if a decorative landmark box overlaps ANY road in this stage
      function overlapsAnyRoad(px, pz, padW, padD) {
        for (let i = 0; i < chunk.surfaces.length; i++) {
          const s = chunk.surfaces[i];
          const maxW = (s.w + padW) / 2 + 5.5;
          const maxD = (s.d + padD) / 2 + 5.5;
          if (Math.abs(px - s.x) < maxW && Math.abs(pz - s.z) < maxD) return true;
        }
        return false;
      }

      // ONLY Stage 0 adds a Launch Plaza behind z = 0 (Z[0, +14]).
      // All stages idx >= 1 seamlessly sit right after Stage idx-1's 8-unit Checkpoint Exit Deck!
      const gateBaseW = Math.max(12, roadW);
      if (idx === 0) {
        addSpanRoad(sx, sy, sz + 14, sz, gateBaseW + 2, { tex: theme.roadTex, curbs: 'LRB', yLayer: 0 });
      }

      // Checkpoint Gate Arch cleanly at z = sz
      addArch(sx, sy, sz, gateBaseW, false, checkpoints[idx]);

      // Track on-road middle cassette position
      let midCassette = { x: sx, y: sy, z: (sz + ez) / 2 };

      // Standardized 8-unit Checkpoint Exit Deck at Z[ez + 8, ez] for all stages except Stage 300 finale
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
          // Higher-stage escalation: add a sweeper or bonsai chicane on the exit straight!
          if (diff > 0.3) {
            addSweeper(ex, sy, sz - 64, Math.max(7, roadW - 3), (tDir) * 0.95 * speedMul, theme.accent);
          }
          midCassette = { x: sx + shift / 2, y: sy, z: sz - 35 };
          break;
        }

        case 'hairpin': {
          const shift = ex - sx;
          const icyTerrace = diff > 0.35 && variant === 1;
          addSpanRoad(sx, sy, sz, sz - 22, roadW, { curbs: curbSafe, dashes: 'z', yLayer: 0 });
          addSpanRoad(sx + shift / 2, sy, sz - 22, sz - 42, Math.abs(shift) + roadW, {
            tex: icyTerrace ? 'ice' : stageRoadTex, ice: icyTerrace, dashes: 'x', yLayer: 1
          });
          addTurnSign(sx, sy, sz - 41, 0, theme.accent);
          addTurnSign(ex + tDir * (roadW / 2 - 1), sy, sz - 32, -tDir * Math.PI / 2, 0x7ef2c8);
          addSpanRoad(ex, sy, sz - 42, exitDeckZ, roadW, { curbs: curbSafe, dashes: 'z', yLayer: 0 });
          if (diff > 0.45) {
            addPiston(ex, sy, sz - 62, roadW * 0.4, 2.0, 2.8, roadW * 0.25, 1.5 * speedMul, 0.5, theme.accent);
          }
          midCassette = { x: sx + shift / 2, y: sy, z: sz - 32 };
          break;
        }

        case 'boost_hops': {
          const hops = idx >= 180 ? 5 : idx >= 65 ? 4 : 3;
          let curZ = sz;
          let curY = sy;
          const deckW = Math.max(9.5, roadW + 1);
          for (let h = 0; h < hops; h++) {
            addSpanRoad(sx, curY, curZ, curZ - 22, deckW, { curbs: curbSafe, dashes: 'z' });
            addBoost(sx, curY, curZ - 17, Math.min(7.5, deckW - 2.5), 7.5, 0, -1, 51, 11.8);
            if (h === 1) midCassette = { x: sx, y: curY, z: curZ - 9 };
            curZ -= 36;
            curY += 0.8;
          }
          addSpanRoad(sx, curY, curZ, exitDeckZ, Math.max(11, roadW + 2), { curbs: curbSafe, dashes: 'z' });
          break;
        }

        case 'slalom': {
          const w = Math.max(13, roadW + 3.5);
          const icySlalom = diff > 0.5 && variant === 1;
          addSpanRoad(sx, sy, sz, exitDeckZ, w, { tex: icySlalom ? 'ice' : stageRoadTex, ice: icySlalom, curbs: curbSafe, dashes: 'z' });
          const count = idx >= 150 ? 6 : idx >= 60 ? 5 : 4;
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
          const count = idx >= 180 ? 5 : idx >= 70 ? 4 : 3;
          addSpanRoad(sx, sy, sz, sz - 14, Math.max(12, roadW + 2), { curbs: curbSafe });
          const bw = Math.max(8.0, 14 - diff * 5.5);
          for (let m = 0; m < count; m++) {
            const bNear = sz - 14 - m * 24.5;
            addSpanRoad(sx, sy, bNear, bNear - 24, bw, {
              tex: 'wood',
              moving: true,
              moveAxis: 'x',
              moveAmp: 7.5 + diff * 5.0,
              moveSpeed: (0.85 + (m % 2) * 0.18) * speedMul,
              movePhase: m * 2.1,
            });
          }
          const lastEndZ = sz - 14 - count * 24.5;
          addSpanRoad(sx, sy, lastEndZ, exitDeckZ, Math.max(12, roadW + 2), { curbs: curbSafe });
          break;
        }

        case 'twin_split': {
          addSpanRoad(sx, sy, sz, sz - 20, 24, { yLayer: 0 });
          // Left wide drift loop
          addSpanRoad(sx - 16, sy, sz - 16, sz - 32, 22, { yLayer: 1 });
          addSpanRoad(sx - 22, sy, sz - 32, sz - 82, Math.max(10.5, roadW), { curbs: 'L', dashes: 'z', yLayer: 2 });
          addSpanRoad(sx - 14, sy, sz - 82, sz - 96, 26, { yLayer: 1 });
          // Right narrow boost shortcut
          const sw = Math.max(7.0, 10 - diff * 2.5);
          addSpanRoad(sx + 12, sy, sz - 20, sz - 46, sw, { tex: 'wood', dashes: 'z', yLayer: 1 });
          addBoost(sx + 12, sy, sz - 41, Math.min(5.8, sw - 1.4), 7, 0, -1, 52, 10.5);
          addSpanRoad(sx + 12, sy, sz - 58, sz - 92, sw, { tex: 'wood', dashes: 'z', yLayer: 1 });
          addBoost(sx + 12, sy, sz - 84, Math.min(5.8, sw - 1.4), 7, 0, -1, 46, 0);
          // Rejoin plaza
          addSpanRoad(sx, sy, sz - 92, exitDeckZ, 34, { curbs: curbSafe, yLayer: 0 });
          midCassette = { x: sx - 22, y: sy, z: sz - 56 };
          break;
        }

        case 'crumble_alley': {
          const rows = idx >= 180 ? 11 : idx >= 65 ? 9 : 7;
          const cols = idx >= 140 ? 2 : 3;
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
          const numSweep = idx >= 160 ? 4 : idx >= 65 ? 3 : 2;
          const w = Math.max(19, 30 - diff * 8);
          const icyPlaza = diff > 0.55 && variant === 2;
          addSpanRoad(sx, sy, sz, exitDeckZ, w, { tex: icyPlaza ? 'ice' : stageRoadTex, ice: icyPlaza, curbs: curbSafe, dashes: 'z' });
          for (let s = 0; s < numSweep; s++) {
            const szPos = sz - 24 - s * 34;
            addSweeper(sx, sy, szPos, w - 5, (s % 2 === 0 ? 1 : -1) * (0.95 * speedMul), s % 2 === 0 ? 0xff7eb3 : 0x7ef2c8);
          }
          break;
        }

        case 'ice_chicane': {
          const shift = ex - sx;
          const iw = Math.max(12, roadW + 1);
          addSpanRoad(sx, sy, sz, sz - 34, iw, { tex: 'ice', ice: true, curbs: curbSafe, yLayer: 0 });
          addSpanRoad(sx + shift / 2, sy, sz - 34, sz - 54, Math.abs(shift) + iw, { tex: 'ice', ice: true, yLayer: 1 });
          addTurnSign(sx, sy, sz - 53, 0, 0x7ef2c8);
          addTurnSign(ex + tDir * (iw / 2 - 1), sy, sz - 44, -tDir * Math.PI / 2, 0xffd166);
          addSpanRoad(ex, sy, sz - 54, exitDeckZ, iw, { tex: 'ice', ice: true, curbs: curbSafe, yLayer: 0 });
          if (diff > 0.4) {
            addSweeper(ex, sy, sz - 80, Math.max(8, iw - 3), -tDir * 0.9 * speedMul, 0x7ef2c8);
          }
          midCassette = { x: sx + shift / 2, y: sy, z: sz - 44 };
          break;
        }

        case 'spiral_climb': {
          const rw = Math.max(11.5, roadW);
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
          const count = idx >= 160 ? 7 : idx >= 65 ? 6 : 5;
          const pw = Math.max(11.5, 18 - diff * 5.0);
          addSpanRoad(sx, sy, sz, exitDeckZ, pw, { dashes: 'z' });
          const cols = [0xff9a76, 0xff7eb3, 0x7ef2c8, 0xffd166, 0xb99aff, 0xff9ec4];
          for (let p = 0; p < count; p++) {
            addPiston(sx, sy, sz - 20 - p * 18, pw * 0.42, 2.2, 3.0, pw * 0.29, (1.45 + (p % 3) * 0.22) * speedMul, p * 1.4, cols[p % cols.length]);
          }
          break;
        }

        case 'bounce_climb': {
          const pads = idx >= 180 ? 5 : idx >= 70 ? 4 : 3;
          let czPos = sz;
          let cyPos = sy;
          for (let b = 0; b < pads; b++) {
            addSpanRoad(sx, cyPos, czPos, czPos - 20, Math.max(12, roadW + 2), { curbs: curbSafe });
            addBounce(sx, cyPos, czPos - 15, 8.5, 6, 21.5, -29, 0);
            if (b === 1) midCassette = { x: sx, y: cyPos, z: czPos - 8 };
            czPos -= 34;
            cyPos += 3;
          }
          addSpanRoad(sx, cyPos, czPos, exitDeckZ, Math.max(13, roadW + 2), { curbs: curbSafe });
          break;
        }

        // ===== NEW ARCHETYPE 13: NEON ZIGZAG (Multi-Corner Rapid Drift Chicanes) =====
        case 'zigzag_drift': {
          const segs = idx >= 130 ? 4 : 3;
          const zw = Math.max(9.5, roadW);
          let curX = sx;
          let curZ = sz;
          addSpanRoad(curX, sy, curZ, curZ - 16, zw, { curbs: curbSafe, dashes: 'z', yLayer: 0 });
          curZ -= 16;
          for (let k = 0; k < segs; k++) {
            const stepDir = (k % 2 === 0 ? 1 : -1) * tDir;
            const nextX = curX + stepDir * 22;
            // Cross connector
            addSpanRoad((curX + nextX) / 2, sy, curZ, curZ - 16, 22 + zw, { dashes: 'x', yLayer: 1 });
            addTurnSign(curX, sy, curZ - 15, 0, k % 2 === 0 ? theme.accent : 0x7ef2c8);
            // Forward leg
            addSpanRoad(nextX, sy, curZ - 16, curZ - 34, zw, { curbs: curbSafe, dashes: 'z', yLayer: 0 });
            if (k === 1) midCassette = { x: (curX + nextX) / 2, y: sy, z: curZ - 8 };
            curX = nextX;
            curZ -= 34;
          }
          addSpanRoad(ex, sy, curZ, exitDeckZ, zw, { curbs: curbSafe, dashes: 'z', yLayer: 0 });
          break;
        }

        // ===== NEW ARCHETYPE 14: SKY STAIRCASE (Stacked Wooden Ramps + Elevated Decks) =====
        case 'sky_stairs': {
          const steps = idx >= 130 ? 3 : 2;
          const sw = Math.max(9.0, roadW);
          let curZ = sz;
          let curY = sy;
          addSpanRoad(sx, curY, curZ, curZ - 14, sw + 2, { curbs: curbSafe, dashes: 'z' });
          curZ -= 14;
          for (let st = 0; st < steps; st++) {
            addRamp(sx, curZ - 12, sw, 24, curY, curY + 4, '-z');
            curZ -= 24;
            curY += 4;
            addSpanRoad(sx, curY, curZ, curZ - 24, sw + 2, { dashes: 'z' });
            if (diff > 0.30) {
              addSweeper(sx, curY, curZ - 12, sw - 1.5, (st % 2 === 0 ? 1 : -1) * 1.0 * speedMul, theme.accent);
            } else {
              addBoost(sx, curY, curZ - 18, Math.min(6, sw - 2), 6, 0, -1, 46, 0);
            }
            if (st === 0) midCassette = { x: sx, y: curY, z: curZ - 12 };
            curZ -= 24;
          }
          break;
        }

        // ===== NEW ARCHETYPE: CHECKERBOARD LEAP (Staggered Floating Sky Islands) =====
        case 'checker_leap': {
          const hops = idx >= 170 ? 5 : idx >= 65 ? 4 : 3;
          const padW = Math.max(8.5, 13.5 - diff * 4.5);
          const offsetX = 7.0 + diff * 3.5;
          addSpanRoad(sx, sy, sz, sz - 16, Math.max(12, roadW + 1), { curbs: curbSafe, dashes: 'z' });
          addBoost(sx, sy, sz - 11, Math.min(7, padW - 1), 6, (tDir) * 0.22, -1, 48, 10.5);
          let curZ = sz - 16;
          let curY = sy;
          for (let h = 0; h < hops; h++) {
            const side = (h % 2 === 0 ? 1 : -1) * tDir;
            const px = sx + side * offsetX;
            const nextSide = (h === hops - 1) ? 0 : ((h + 1) % 2 === 0 ? 1 : -1) * tDir;
            const nextX = sx + nextSide * offsetX;
            const dirX = Math.max(-0.38, Math.min(0.38, (nextX - px) / 34));
            curY += 1.0;
            const isCrumblePad = diff > 0.55 && h % 2 === 1;
            addSpanRoad(px, curY, curZ - 12, curZ - 34, padW, {
              tex: isCrumblePad ? 'crumble' : (h % 2 === 0 ? 'wood' : 'asphalt_night'),
              crumble: isCrumblePad,
              dashes: 'z',
            });
            addBoost(px, curY, curZ - 29, Math.min(6.5, padW - 1.5), 6.5, dirX, -1, 49, 10.8);
            if (diff > 0.72 && h === 1) {
              addSweeper(px, curY, curZ - 20, padW - 2, side * 1.15 * speedMul, stageNeon);
            }
            if (h === 1) midCassette = { x: px, y: curY, z: curZ - 20 };
            curZ -= 34;
          }
          addSpanRoad(sx, curY, curZ, exitDeckZ, Math.max(12, roadW + 2), { dashes: 'z' });
          break;
        }

        // ===== NEW ARCHETYPE: SKY ROLLERCOASTER (Undulating Wave Ramps + Crest Hazards) =====
        case 'wave_ramps': {
          const waves = idx >= 150 ? 3 : 2;
          const ww = Math.max(9.0, roadW + 0.5);
          let curZ = sz;
          addSpanRoad(sx, sy, curZ, curZ - 14, ww + 2, { curbs: curbSafe, dashes: 'z' });
          curZ -= 14;
          for (let w = 0; w < waves; w++) {
            addRamp(sx, curZ - 8, ww, 16, sy, sy + 4.5, '-z');
            curZ -= 16;
            addSpanRoad(sx, sy + 4.5, curZ, curZ - 14, ww + 1.5, { tex: w % 2 === 0 ? 'asphalt_night' : 'wood', dashes: 'z' });
            if (diff > 0.25) {
              addPiston(sx, sy + 4.5, curZ - 7, ww * 0.42, 2.0, 2.6, ww * 0.26, 1.45 * speedMul, w * 1.7, stageNeon);
            }
            if (w === 0) midCassette = { x: sx, y: sy + 4.5, z: curZ - 7 };
            curZ -= 14;
            addRamp(sx, curZ - 8, ww, 16, sy + 4.5, sy, '-z');
            curZ -= 16;
            addSpanRoad(sx, sy, curZ, curZ - 6, ww + 1.5);
            addBoost(sx, sy, curZ - 3, Math.min(6.5, ww - 2), 4.5, 0, -1, 46, 0);
            curZ -= 6;
          }
          addSpanRoad(sx, sy, curZ, exitDeckZ, ww + 2, { dashes: 'z' });
          break;
        }

        // ===== NEW ARCHETYPE: PINBALL SKY (Diagonal Zigzag Bounce Pads!) =====
        case 'bounce_zigzag': {
          const hops = idx >= 160 ? 4 : 3;
          const bw = Math.max(10.5, roadW + 1.5);
          let curX = sx;
          let curY = sy;
          let curZ = sz;
          for (let h = 0; h < hops; h++) {
            const nextX = (h % 2 === 0) ? (sx + tDir * 14) : sx;
            const fwdX = (nextX - curX) * 0.92;
            addSpanRoad(curX, curY, curZ, curZ - 20, bw, { tex: h % 2 === 0 ? stageRoadTex : 'wood', curbs: curbSafe });
            addBounce(curX, curY, curZ - 15, 7.8, 5.8, 21.2, -29.5, fwdX);
            if (diff > 0.65 && h > 0) {
              addSweeper(curX, curY, curZ - 7, bw - 3, (h % 2 === 0 ? 1 : -1) * 1.1 * speedMul, 0xffd166);
            }
            if (h === 1) midCassette = { x: curX, y: curY, z: curZ - 8 };
            curX = nextX;
            curY += 2.5;
            curZ -= 34;
          }
          addSpanRoad(ex, ey, curZ, exitDeckZ, Math.max(13, roadW + 2), { curbs: curbSafe });
          break;
        }

        // ===== NEW ARCHETYPE: SHATTER LABYRINTH (Crumble Grid + Wall S-Dividers) =====
        case 'crumble_maze': {
          const segs = idx >= 160 ? 4 : 3;
          addSpanRoad(sx, sy, sz, sz - 14, 20);
          let curZ = sz - 14;
          for (let s = 0; s < segs; s++) {
            const blockSide = (s % 2 === 0 ? 1 : -1) * tDir;
            for (let r = 0; r < 3; r++) {
              const zNear = curZ - r * 10;
              for (let c = -1; c <= 1; c++) {
                addSpanRoad(sx + c * 6.4, sy, zNear, zNear - 9.6, 6.1, { tex: 'crumble', crumble: true, thickness: 1.2 });
              }
            }
            // Wall divider blocking 2/3 of the lane on the middle row so you must weave!
            addWall(sx + blockSide * 3.2, sy, curZ - 15, 11.5, 2.2, 2.2, stageNeon);
            if (s === 1) midCassette = { x: sx - blockSide * 6.4, y: sy, z: curZ - 15 };
            curZ -= 30;
          }
          addSpanRoad(sx, sy, curZ, exitDeckZ, 18, { curbs: curbSafe });
          break;
        }

        // ===== NEW ARCHETYPE: TWIN VORTEX (Counter-Rotating Dual Sweeper Arenas) =====
        case 'double_sweeper_bridge': {
          const pairs = idx >= 160 ? 3 : 2;
          const arenaW = Math.max(18, 25 - diff * 5);
          const neckW = Math.max(7.2, roadW - 1.0);
          let curZ = sz;
          addSpanRoad(sx, sy, curZ, curZ - 16, Math.max(12, roadW + 1), { dashes: 'z' });
          curZ -= 16;
          for (let p = 0; p < pairs; p++) {
            const icy = diff > 0.60 && p % 2 === 1;
            addSpanRoad(sx, sy, curZ, curZ - 36, arenaW, { tex: icy ? 'ice' : 'asphalt_night', ice: icy });
            addSweeper(sx - arenaW * 0.14, sy, curZ - 11, arenaW * 0.62, 1.15 * speedMul, 0xff7eb3);
            addSweeper(sx + arenaW * 0.14, sy, curZ - 25, arenaW * 0.62, -1.2 * speedMul, 0x7ef2c8);
            if (p === 0) midCassette = { x: sx, y: sy, z: curZ - 18 };
            curZ -= 36;
            addSpanRoad(sx, sy, curZ, curZ - 10, neckW, { tex: 'wood', dashes: 'z' });
            curZ -= 10;
          }
          addSpanRoad(sx, sy, curZ, exitDeckZ, Math.max(12, roadW + 1), { dashes: 'z' });
          break;
        }

        // ===== NEW ARCHETYPE 15: SHATTER SPIN (Crumble -> Sweeper Island -> Crumble) =====
        case 'crumble_sweep': {
          addSpanRoad(sx, sy, sz, sz - 14, 16);
          for (let r = 0; r < 4; r++) {
            const zNear = sz - 14 - r * 10;
            for (let c = -1; c <= 1; c++) {
              addSpanRoad(sx + c * 6.4, sy, zNear, zNear - 9.6, 6.1, { tex: 'crumble', crumble: true, thickness: 1.2 });
            }
          }
          // Center Sweeper Plaza
          addSpanRoad(sx, sy, sz - 54, sz - 90, 24, { tex: 'asphalt_night', dashes: 'z' });
          addSweeper(sx, sy, sz - 72, 19, 1.15 * speedMul, 0xff7eb3);
          midCassette = { x: sx + 7, y: sy, z: sz - 72 };
          // Second Crumble Bridge (narrower on high levels!)
          const cols2 = idx >= 150 ? 2 : 3;
          for (let r = 0; r < 4; r++) {
            const zNear = sz - 90 - r * 10;
            for (let c = 0; c < cols2; c++) {
              const cxOff = (c - (cols2 - 1) / 2) * 6.4;
              addSpanRoad(sx + cxOff, sy, zNear, zNear - 9.6, 6.1, { tex: 'crumble', crumble: true, thickness: 1.2 });
            }
          }
          addSpanRoad(sx, sy, sz - 130, exitDeckZ, 16);
          break;
        }

        // ===== NEW ARCHETYPE 16: GLACIER CRUSH (Slippery Ice + Sliding Pistons) =====
        case 'ice_pistons': {
          const count = idx >= 150 ? 7 : 5;
          const pw = Math.max(12, 17.5 - diff * 4.5);
          addSpanRoad(sx, sy, sz, exitDeckZ, pw, { tex: 'ice', ice: true, curbs: diff < 0.5 ? 'LR' : '' });
          const cols = [0x7ef2c8, 0xff7eb3, 0xffd166, 0xb99aff];
          for (let p = 0; p < count; p++) {
            addPiston(sx, sy, sz - 22 - p * 19, pw * 0.44, 2.2, 3.0, pw * 0.28, (1.35 + (p % 2) * 0.25) * speedMul, p * 1.5, cols[p % cols.length]);
          }
          break;
        }

        // ===== NEW ARCHETYPE 17: HYPER LAUNCH (Double-Boost Ramp Mega Gaps) =====
        case 'mega_jump': {
          const jumps = idx >= 160 ? 3 : 2;
          let curZ = sz;
          let curY = sy;
          const jw = Math.max(9.5, roadW + 1);
          for (let j = 0; j < jumps; j++) {
            addSpanRoad(sx, curY, curZ, curZ - 26, jw, { dashes: 'z' });
            addBoost(sx, curY, curZ - 16, Math.min(7, jw - 2.5), 9, 0, -1, 56, 0);
            addRamp(sx, curZ - 34, jw, 16, curY, curY + 3, '-z');
            addBoost(sx, curY + 2.2, curZ - 39, Math.min(6.5, jw - 2.5), 6, 0, -1, 56, 13.5);
            if (j === 0) midCassette = { x: sx, y: curY, z: curZ - 12 };
            curZ -= 66;
            curY += 1.5;
          }
          addSpanRoad(sx, curY, curZ, exitDeckZ, Math.max(12, roadW + 2), { dashes: 'z' });
          break;
        }

        // ===== NEW ARCHETYPE: CRUSHER ALLEY (Opposing Left+Right Slamming Pistons!) =====
        case 'piston_slalom': {
          const pairs = idx >= 160 ? 6 : 4;
          const pw = Math.max(12.5, 17.5 - diff * 4.2);
          const icyFloor = diff > 0.50;
          addSpanRoad(sx, sy, sz, exitDeckZ, pw, { tex: icyFloor ? 'ice' : 'asphalt_night', ice: icyFloor, dashes: 'z' });
          const cols = [0xff7eb3, 0x7ef2c8, 0xffd166, 0xb99aff];
          for (let p = 0; p < pairs; p++) {
            const pz = sz - 22 - p * 22;
            const col = cols[p % cols.length];
            const spd = (1.55 + (p % 2) * 0.25) * speedMul;
            const ph = p * 1.3;
            const jawW = pw * 0.34;
            const amp = pw * 0.16;
            addPiston(sx - pw * 0.30, sy, pz, jawW, 2.3, 3.2, amp, spd, ph, col);
            addPiston(sx + pw * 0.30, sy, pz, jawW, 2.3, 3.2, amp, spd, ph + Math.PI, col);
          }
          break;
        }

        // ===== NEW ARCHETYPE: FROZEN CORKSCREW (Elevated Icy Spiral + Sweeper!) =====
        case 'ice_spiral': {
          const rw = Math.max(10.0, roadW);
          addSpanRoad(sx, sy, sz, sz - 14, rw + 3, { tex: 'ice', ice: true, yLayer: 0 });
          addRamp(sx, sz - 27, rw, 26, sy, sy + 6, '-z');
          const sideDist = 36;
          const sideX = tDir * sideDist;
          addSpanRoad(sx + sideX / 2, sy + 6, sz - 40, sz - 58, sideDist + rw + 3, { tex: 'ice', ice: true, yLayer: 0 });
          addTurnSign(sx, sy + 6, sz - 57, 0, 0x7ef2c8);
          addSpanRoad(sx + sideX, sy + 6, sz - 58, sz - 94, rw + 2, { tex: 'ice', ice: true, dashes: 'z', yLayer: 1 });
          addSweeper(sx + sideX, sy + 6, sz - 74, rw - 1.5, -tDir * 1.15 * speedMul, 0xff7eb3);
          const rampSpan = sideDist - (rw + 2) / 2 - (rw + 3) / 2;
          const rampCenterX = sx + tDir * ((rw + 3) / 2 + rampSpan / 2);
          addRamp(rampCenterX, sz - 86, rampSpan, rw, sy + 6, sy + 12, tDir > 0 ? '-x' : '+x');
          addSpanRoad(sx, sy + 12, sz - 78, exitDeckZ, rw + 3, { tex: 'ice', ice: true, yLayer: 0 });
          midCassette = { x: sx + sideX, y: sy + 6, z: sz - 66 };
          break;
        }

        // ===== NEW ARCHETYPE: PHANTOM CROSSING (Alternating Moving Bridges + Crumble Pads) =====
        case 'moving_crumble': {
          const cycles = idx >= 170 ? 3 : 2;
          const bw = Math.max(7.6, 12.0 - diff * 3.8);
          let curZ = sz;
          addSpanRoad(sx, sy, curZ, curZ - 14, 15);
          curZ -= 14;
          for (let cy = 0; cy < cycles; cy++) {
            addSpanRoad(sx, sy, curZ, curZ - 22, bw, {
              tex: 'wood', moving: true, moveAxis: 'x',
              moveAmp: 7.5 + diff * 4.5,
              moveSpeed: (1.05 + cy * 0.14) * speedMul,
              movePhase: cy * 2.2,
            });
            curZ -= 22;
            const cols = diff > 0.65 ? 2 : 3;
            for (let r = 0; r < 3; r++) {
              const zNear = curZ - r * 10;
              for (let c = 0; c < cols; c++) {
                const cxOff = (c - (cols - 1) / 2) * 6.4;
                addSpanRoad(sx + cxOff, sy, zNear, zNear - 9.5, 6.1, { tex: 'crumble', crumble: true, thickness: 1.2 });
              }
            }
            if (cy === 0) midCassette = { x: sx, y: sy, z: curZ - 15 };
            curZ -= 30;
          }
          addSpanRoad(sx, sy, curZ, exitDeckZ, 15);
          break;
        }

        // ===== NEW ARCHETYPE 18: DRIFT PENDULUM (X & Z Moving Bridges + Sweeper Island) =====
        case 'pendulum_bridge': {
          const bw = Math.max(8.5, 13 - diff * 4.0);
          addSpanRoad(sx, sy, sz, sz - 14, 15);
          // X-moving bridge
          addSpanRoad(sx, sy, sz - 14, sz - 38, bw, {
            tex: 'wood', moving: true, moveAxis: 'x', moveAmp: 8.5, moveSpeed: 1.05 * speedMul, movePhase: 0.4,
          });
          // Center Sweeper Island
          addSpanRoad(sx, sy, sz - 38, sz - 62, 20, { tex: 'asphalt_night' });
          addSweeper(sx, sy, sz - 50, 16, -1.1 * speedMul, 0xffd166);
          midCassette = { x: sx, y: sy, z: sz - 50 };
          // Z-moving shuttle bridge
          addSpanRoad(sx, sy, sz - 66, sz - 84, bw + 1, {
            tex: 'wood', moving: true, moveAxis: 'z', moveAmp: 4.5, moveSpeed: 1.15 * speedMul, movePhase: 1.2,
          });
          // Final X-moving bridge
          addSpanRoad(sx, sy, sz - 88, sz - 112, bw, {
            tex: 'wood', moving: true, moveAxis: 'x', moveAmp: 9.0, moveSpeed: 1.15 * speedMul, movePhase: 2.5,
          });
          addSpanRoad(sx, sy, sz - 112, exitDeckZ, 15);
          break;
        }

        // ===== NEW ARCHETYPE 19: SKYLINE TIGHTROPE (Razor-Thin High-Altitude Beams) =====
        case 'narrow_beam': {
          const beamW = Math.max(6.2, 8.2 - diff * 1.8);
          addSpanRoad(sx, sy, sz, sz - 14, 14);
          addSpanRoad(sx, sy, sz - 14, sz - 48, beamW, { tex: 'wood', dashes: 'z' });
          // Split twin narrow beams
          addSpanRoad(sx, sy, sz - 48, sz - 56, 18, { yLayer: 1 });
          addSpanRoad(sx - 6.5, sy, sz - 56, sz - 86, beamW * 0.88, { tex: 'ice', ice: true, yLayer: 0 });
          addSpanRoad(sx + 6.5, sy, sz - 56, sz - 86, beamW * 0.88, { tex: 'wood', yLayer: 0 });
          midCassette = { x: sx + 6.5, y: sy, z: sz - 71 };
          // Rejoin + Bounce Hop
          addSpanRoad(sx, sy, sz - 86, sz - 102, 14, { yLayer: 1 });
          addBounce(sx, sy, sz - 98, 7.5, 5.5, 20.5, -28, 0);
          addSpanRoad(sx, sy + 2, sz - 118, exitDeckZ, 13);
          break;
        }

        case 'chaos_mix': {
          addSpanRoad(sx, sy, sz, sz - 14, 18);
          for (let r = 0; r < 3; r++) {
            const zNear = sz - 14 - r * 10;
            for (let c = -1; c <= 1; c++) {
              addSpanRoad(sx + c * 6.4, sy, zNear, zNear - 9.5, 6.1, { tex: 'crumble', crumble: true, thickness: 1.2 });
            }
          }
          addSpanRoad(sx, sy, sz - 44, sz - 66, Math.max(9.5, 13.5 - diff * 3.5), {
            tex: 'wood', moving: true, moveAxis: 'x', moveAmp: 8.5, moveSpeed: 1.1 * speedMul, movePhase: 1.0,
          });
          addSpanRoad(sx, sy, sz - 66, exitDeckZ, 24, { tex: 'ice', ice: true, curbs: curbSafe });
          addSweeper(sx, sy, sz - 94, 19, 1.15 * speedMul, 0xffd166);
          break;
        }

        // ===== NEW ARCHETYPE: NEON SHREDDER (High-Level Sweeper + Canyon Boost + Crushers!) =====
        case 'laser_gauntlet': {
          const lw = Math.max(11.5, roadW + 2.5);
          addSpanRoad(sx, sy, sz, sz - 56, lw, { tex: 'asphalt_night', dashes: 'z' });
          addSweeper(sx, sy, sz - 22, lw - 2.5, 1.3 * speedMul, 0xff7eb3);
          addSweeper(sx, sy, sz - 44, lw - 2.5, -1.35 * speedMul, 0x7ef2c8);
          addRamp(sx, sz - 64, lw - 1, 16, sy, sy + 1.5, '-z');
          addBoost(sx, sy + 1.0, sz - 69, Math.min(6.5, lw - 3), 6, 0, -1, 55, 12.2);
          // Landing + Opposing Crushers
          addSpanRoad(sx, sy + 1.5, sz - 92, exitDeckZ, lw + 2, { tex: 'asphalt_night', dashes: 'z' });
          for (let p = 0; p < 3; p++) {
            const pz = sz - 108 - p * 18;
            addPiston(sx - lw * 0.32, sy + 1.5, pz, lw * 0.34, 2.3, 3.0, lw * 0.16, 1.65 * speedMul, p * 1.4, 0xffd166);
            addPiston(sx + lw * 0.32, sy + 1.5, pz, lw * 0.34, 2.3, 3.0, lw * 0.16, 1.65 * speedMul, p * 1.4 + Math.PI, 0xff7eb3);
          }
          midCassette = { x: sx, y: sy + 1.5, z: sz - 99 };
          break;
        }

        // ===== NEW ARCHETYPE 21: ASTRAL GAUNTLET (Master Multi-Hazard Tower) =====
        case 'gauntlet_tower': {
          const gw = Math.max(9.5, roadW + 1);
          addSpanRoad(sx, sy, sz, sz - 14, 16);
          addRamp(sx, sz - 26, gw, 24, sy, sy + 5, '-z');
          // Crumble sprint at y+5
          for (let r = 0; r < 3; r++) {
            const zNear = sz - 38 - r * 10;
            for (let c = -1; c <= 1; c += 2) {
              addSpanRoad(sx + c * 3.5, sy + 5, zNear, zNear - 9.5, 6.2, { tex: 'crumble', crumble: true, thickness: 1.2 });
            }
          }
          // Piston bridge at y+5
          addSpanRoad(sx, sy + 5, sz - 68, sz - 108, 13, { dashes: 'z' });
          addPiston(sx, sy + 5, sz - 80, 5.4, 2.2, 3.0, 3.8, 1.75 * speedMul, 0.3, 0xff7eb3);
          addPiston(sx, sy + 5, sz - 98, 5.4, 2.2, 3.0, 3.8, 1.85 * speedMul, 2.1, 0x7ef2c8);
          midCassette = { x: sx, y: sy + 5, z: sz - 89 };
          // Ice Double-Sweeper Finale
          addSpanRoad(sx, sy + 5, sz - 108, exitDeckZ, 22, { tex: 'ice', ice: true });
          addSweeper(sx, sy + 5, sz - 128, 18, 1.3 * speedMul, 0xffd166);
          break;
        }

        // ===== NEW ARCHETYPE: SKY APEX TRIAL (NIGHTMARE HIGH-LEVEL GAUNTLET!) =====
        case 'apex_hell': {
          // 1) Razor-thin tightrope
          addSpanRoad(sx, sy, sz, sz - 14, 14);
          addSpanRoad(sx, sy, sz - 14, sz - 48, 6.4, { tex: 'wood', dashes: 'z' });
          // 2) Bounce launch up +5
          addSpanRoad(sx, sy, sz - 48, sz - 62, 12, { tex: 'asphalt_night' });
          addBounce(sx, sy, sz - 57, 7.2, 5.5, 23.0, -29.0, 0);
          // 3) Elevated landing + narrow 2-column crumble bridge
          addSpanRoad(sx, sy + 5, sz - 76, sz - 92, 13, { tex: 'asphalt_night' });
          for (let r = 0; r < 3; r++) {
            const zNear = sz - 92 - r * 10;
            for (let c = -1; c <= 1; c += 2) {
              addSpanRoad(sx + c * 3.3, sy + 5, zNear, zNear - 9.5, 5.8, { tex: 'crumble', crumble: true, thickness: 1.2 });
            }
          }
          // 4) Icy opposing crusher + fast sweeper finale!
          addSpanRoad(sx, sy + 5, sz - 122, exitDeckZ, 18, { tex: 'ice', ice: true });
          addPiston(sx - 5.5, sy + 5, sz - 134, 5.8, 2.3, 3.0, 2.8, 1.85 * speedMul, 0.2, 0xff7eb3);
          addPiston(sx + 5.5, sy + 5, sz - 134, 5.8, 2.3, 3.0, 2.8, 1.85 * speedMul, Math.PI + 0.2, 0x7ef2c8);
          addSweeper(sx, sy + 5, sz - 156, 15.5, 1.45 * speedMul, 0xffd166);
          midCassette = { x: sx, y: sy + 5, z: sz - 84 };
          break;
        }

        case 'summit_finale': {
          // STAGE 300 GRAND ASTRAL CROWN FINALE!
          addSpanRoad(sx, sy, sz, sz - 42, 20, { tex: 'asphalt_night', curbs: 'LR', dashes: 'z' });
          addCassetteArch(sx, sy, sz - 14, 0x2d2244);
          addBoost(sx, sy, sz - 32, 9, 10, 0, -1, 56, 0);
          addRamp(sx, sz - 59, 18, 34, sy, sy + 6, '-z');
          addCassetteArch(sx, sy + 4, sz - 70, 0x4b3d7a);
          addSpanRoad(sx, sy + 6, sz - 76, sz - 92, 20, { tex: 'asphalt_night', curbs: 'LR' });
          addBoost(sx, sy + 6, sz - 85, 9, 8, 0, -1, 52, 10);
          // GRAND ROOFTOP PLAZA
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

      // Place 3 Collectible Golden Lofi Cassettes cleanly ON-ROAD!
      addCassettePickup(sx, sy, sz - 10, 'a');
      addCassettePickup(midCassette.x, midCassette.y, midCassette.z, 'b');
      if (meta.arch !== 'summit_finale') {
        addCassettePickup(ex, ey, ez + 4, 'c');
      } else {
        addCassettePickup(ex, ey, sz - 122, 'c');
      }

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

      for (const key of Array.from(chunks.keys())) {
        if (key < minKeep - 1 || key > maxKeep + 1) {
          disposeChunk(key);
          changed = true;
        }
      }
      for (let i = minKeep; i <= maxKeep; i++) {
        if (!chunks.has(i)) {
          buildChunk(i);
          changed = true;
        }
      }
      if (changed) rebuildPhysicsLists();
    }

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
