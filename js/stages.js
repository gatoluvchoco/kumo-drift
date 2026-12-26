// 300 Progressive Lofi Blocky Drift Obby Stages (30 Unique Archetypes + 336-Combo Modular Mixer)
// Consumes: window.DRIFT.Config, window.DRIFT.Props, window.DRIFT.Textures
// Zero-Overlap Boundary Contract: every stage idx owns STRICTLY Z in [end.z, start.z].
window.DRIFT = window.DRIFT || {};

window.DRIFT.Stages = (function () {
  const Cfg = window.DRIFT.Config;
  const TOTAL_STAGES = Cfg.TOTAL_STAGES;
  const THEMES = Cfg.THEMES;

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
    if (idx % 4 === 3) return 'gauntlet_chaos';

    const pool = idx < 60
      ? ['gauntlet_chaos', 'pinball_plaza', 'wind_bridge', 'laser_run', 'elevator_climb', 'ring_flight', 'zigzag_drift', 'sky_stairs', 'crumble_sweep', 'ice_pinball', 'wind_crumble', 'ice_pistons', 'mega_jump', 'slalom', 'moving_bridges', 'crumble_alley', 'sweeper_plaza', 'ice_chicane', 'spiral_climb', 'piston_gauntlet', 'bounce_climb', 'twin_split', 'boost_hops']
      : idx < 140
      ? ['gauntlet_chaos', 'laser_ice', 'pinball_wind', 'pendulum_bridge', 'narrow_beam', 'crumble_sweep', 'ice_pinball', 'wind_crumble', 'ice_pistons', 'mega_jump', 'ring_flight', 'elevator_climb', 'laser_run', 'wind_bridge', 'pinball_plaza', 'chaos_mix', 'zigzag_drift', 'sky_stairs', 'sweeper_plaza', 'piston_gauntlet', 'bounce_climb', 'spiral_climb', 'moving_bridges', 'crumble_alley']
      : ['gauntlet_chaos', 'gauntlet_tower', 'laser_ice', 'pinball_wind', 'narrow_beam', 'pendulum_bridge', 'crumble_sweep', 'ice_pinball', 'wind_crumble', 'ice_pistons', 'mega_jump', 'ring_flight', 'elevator_climb', 'laser_run', 'chaos_mix', 'zigzag_drift', 'sky_stairs', 'sweeper_plaza', 'piston_gauntlet', 'bounce_climb'];

    const recent = pickedHistory.slice(Math.max(0, idx - 5), idx);
    const startOff = Math.floor(seeded(idx * 17 + 11) * pool.length);
    for (let k = 0; k < pool.length; k++) {
      const cand = pool[(startOff + k) % pool.length];
      if (!recent.includes(cand)) return cand;
    }
    return pool[startOff];
  }

  function pickMixSegments(idx) {
    const segs = [];
    let salt = idx * 31 + 7;
    while (segs.length < 3) {
      const pick = Math.floor(seeded(salt++) * 8);
      if (!segs.includes(pick)) segs.push(pick);
    }
    return segs;
  }

  const MIX_NAMES = ['Crumble', 'Pinball', 'Typhoon', 'Laser', 'Sweeper', 'Piston', 'Bridge', 'Ice'];

  function pickMutator(idx, arch) {
    if (idx < 20 || arch === 'gauntlet_chaos' || arch === 'summit_finale') return null;
    const r = seeded(idx * 23 + 19);
    if (r < 0.35) return null;
    if (r < 0.52 && !arch.includes('wind')) return { id: 'wind', tag: '💨 WINDY' };
    if (r < 0.68 && !arch.includes('pinball')) return { id: 'pinball', tag: '🔥 PINBALL' };
    if (r < 0.84 && !arch.includes('laser')) return { id: 'laser', tag: '⚡ LASERS' };
    return { id: 'rings', tag: '🎯 TURBO' };
  }

  const STAGE_META = [];
  const STAGE_ANCHORS = [];

  (function precomputeCourse() {
    let cx = 0, cy = 0, cz = 0;
    for (let i = 0; i < TOTAL_STAGES; i++) {
      const themeIdx = Math.min(THEMES.length - 1, Math.floor(i / 20));
      const arch = pickArchetype(i);
      pickedHistory[i] = arch;
      const diff = Math.min(1.0, Math.pow(i / 220, 0.72));
      const turnDir = cx > 42 ? -1 : cx < -42 ? 1 : (seeded(i + 42) > 0.5 ? 1 : -1);
      const variant = Math.floor(seeded(i * 19 + 5) * 3);
      const mutator = pickMutator(i, arch);
      const mixSegs = arch === 'gauntlet_chaos' ? pickMixSegments(i) : null;
      const info = ARCHETYPE_INFO[arch];

      const displayName = i === TOTAL_STAGES - 1
        ? 'Astral Crown Summit'
        : arch === 'gauntlet_chaos'
        ? `${MIX_NAMES[mixSegs[0]]} → ${MIX_NAMES[mixSegs[1]]} → ${MIX_NAMES[mixSegs[2]]}`
        : `${info.label}${mutator ? ` (${mutator.tag})` : (i < 20 ? '' : ` ${Math.floor(i / 20) + 1}-${(i % 20) + 1}`)}`;

      STAGE_META.push({ num: i + 1, name: displayName, themeIdx, arch, diff, turnDir, variant, mutator, mixSegs, hint: info.hint });
      STAGE_ANCHORS.push({ x: cx, y: cy, z: cz, yaw: 0 });

      let dx = 0, dy = 0, dz = -92;
      switch (arch) {
        case 's_curve':        dx = turnDir * (18 + Math.floor(seeded(i + 11) * 10)); dz = -92; break;
        case 'hairpin':        dx = turnDir * (30 + Math.floor(seeded(i + 13) * 12)); dz = -90; break;
        case 'boost_hops':     { const h = i >= 140 ? 5 : i >= 55 ? 4 : 3; dy = h * 0.8; dz = -(h * 36 + 26); break; }
        case 'slalom':         dz = -104; break;
        case 'moving_bridges': { const c = i >= 140 ? 5 : i >= 55 ? 4 : 3; dz = -(14 + c * 24.5 + 24); break; }
        case 'twin_split':     dz = -118; break;
        case 'crumble_alley':  { const r = i >= 140 ? 11 : i >= 55 ? 9 : 7; dz = -(14 + r * 10 + 22); break; }
        case 'sweeper_plaza':  { const s = i >= 120 ? 4 : i >= 50 ? 3 : 2; dz = -(22 + s * 34 + 8); break; }
        case 'ice_chicane':    dx = turnDir * (34 + Math.floor(seeded(i + 17) * 12)); dz = -114; break;
        case 'spiral_climb':   dy = 12; dz = -112; break;
        case 'piston_gauntlet':{ const c = i >= 120 ? 7 : i >= 50 ? 6 : 5; dz = -(26 + c * 18 + 8); break; }
        case 'bounce_climb':   { const p = i >= 140 ? 5 : i >= 55 ? 4 : 3; dy = p * 3; dz = -(p * 34 + 24); break; }
        case 'zigzag_drift':   { const s = i >= 100 ? 4 : 3; dx = (s % 2 === 1) ? turnDir * 22 : 0; dz = -(16 + s * 34 + 24); break; }
        case 'sky_stairs':     { const s = i >= 110 ? 3 : 2; dy = s * 4; dz = -(14 + s * 48 + 8); break; }
        case 'crumble_sweep':  dz = -150; break;
        case 'ice_pistons':    { const c = i >= 120 ? 6 : 5; dz = -(28 + c * 19 + 8); break; }
        case 'mega_jump':      { const j = i >= 140 ? 3 : 2; dy = j * 1.5; dz = -(j * 66 + 30); break; }
        case 'pendulum_bridge':dz = -134; break;
        case 'narrow_beam':    dy = 2; dz = -142; break;
        case 'chaos_mix':      dz = -130; break;
        case 'gauntlet_tower': dy = 5; dz = -160; break;
        case 'pinball_plaza':  dz = -116; break;
        case 'wind_bridge':    dz = -124; break;
        case 'laser_run':      dz = -126; break;
        case 'elevator_climb': { const l = i >= 110 ? 3 : 2; dy = l * 5; dz = -(14 + l * 44 + 22); break; }
        case 'ring_flight':    { const f = i >= 120 ? 3 : 2; dy = f * 2; dz = -(f * 60 + 30); break; }
        case 'ice_pinball':    dz = -124; break;
        case 'wind_crumble':   dz = -128; break;
        case 'laser_ice':      dz = -130; break;
        case 'pinball_wind':   dz = -128; break;
        case 'gauntlet_chaos': dz = -154; break;
        case 'summit_finale':  dy = 6; dz = -136; break;
      }
      cx += dx; cy += dy; cz += dz;
    }
    STAGE_ANCHORS.push({ x: cx, y: cy, z: cz, yaw: 0 });
  })();

  function buildWorld(scene) {
    const Tex = window.DRIFT.Textures;
    const Props = window.DRIFT.Props.createFactory();
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    const chunks = new Map();
    const trimMatShared = Props.getStdMat(0x4a3b5c, 0.9);
    const dashMatShared = Props.getBasicMat(0xffe8c8, 0.45);

    const surfaces = [], walls = [], boosts = [], bounces = [], sweepers = [];
    const pistons = [], bumpers = [], windZones = [], gates = [], rings = [], pickups = [];

    const checkpoints = STAGE_ANCHORS.map((a, idx) => ({
      stageIndex: idx,
      isFinish: idx === TOTAL_STAGES,
      x: a.x, y: a.y, z: a.z, yaw: 0,
      radius: idx === TOTAL_STAGES ? 14 : 9.5,
      neonStrip: null,
      triggered: idx === 0,
    }));

    // Floating cloud sea strictly below track or far outside sides
    const clouds = [];
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xfff4eb, roughness: 0.95, transparent: true, opacity: 0.86 });
    cloudMat.userData.shared = true;
    for (let i = 0; i < 36; i++) {
      const cg = new THREE.Group();
      const cw = 14 + Math.random() * 22, ch = 2.6 + Math.random() * 2.8, cd = 9 + Math.random() * 14;
      Props.mkBox(cg, cw, ch, cd, 0, 0, 0, cloudMat);
      Props.mkBox(cg, cw * 0.6, ch * 0.85, cd * 0.7, (Math.random() - 0.5) * cw * 0.3, ch * 0.65, 0, cloudMat);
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
      const start = STAGE_ANCHORS[idx], end = STAGE_ANCHORS[idx + 1];
      const sx = start.x, sy = start.y, sz = start.z;
      const ex = end.x, ey = end.y, ez = end.z;
      const diff = meta.diff, tDir = meta.turnDir, variant = meta.variant;

      const roadW = Math.max(7.5, Math.round((16.5 - diff * 9.0) * 2) / 2);
      const speedMul = 1.05 + diff * 1.35;
      const curbSafe = diff < 0.22 ? 'LR' : '';
      const stageRoadTex = (variant === 2 && !meta.arch.includes('ice')) ? 'wood' : theme.roadTex;
      const stageRoadTint = stageRoadTex === 'wood' ? 0xffffff : theme.roadTint;

      const group = new THREE.Group();
      worldGroup.add(group);
      const chunk = { idx, group, surfaces: [], walls: [], boosts: [], bounces: [], sweepers: [], pistons: [], bumpers: [], windZones: [], gates: [], rings: [], pickups: [] };

      function addCurbs(x, topY, z, w, d, sides) {
        const trimD = Math.max(1, d - 1.6);
        const curbMatZ = new THREE.MeshStandardMaterial({ map: Tex.get('curb', Math.max(1, Math.round(trimD / 3)), 1), roughness: 0.75 });
        const curbMatX = new THREE.MeshStandardMaterial({ map: Tex.get('curb', Math.max(1, Math.round(w / 3)), 1), roughness: 0.75 });
        if (sides.includes('L')) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, trimD), curbMatZ);
          m.position.set(x - w / 2 + 0.325, topY + 0.275, z); group.add(m);
          chunk.walls.push({ x: m.position.x, y: m.position.y, z, w: 0.65, h: 0.55, d: trimD, mesh: m });
        }
        if (sides.includes('R')) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, trimD), curbMatZ);
          m.position.set(x + w / 2 - 0.325, topY + 0.275, z); group.add(m);
          chunk.walls.push({ x: m.position.x, y: m.position.y, z, w: 0.65, h: 0.55, d: trimD, mesh: m });
        }
        if (sides.includes('F')) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.55, 0.65), curbMatX);
          m.position.set(x, topY + 0.275, z - d / 2 + 0.325); group.add(m);
          chunk.walls.push({ x, y: m.position.y, z: m.position.z, w, h: 0.55, d: 0.65, mesh: m });
        }
        if (sides.includes('B')) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.55, 0.65), curbMatX);
          m.position.set(x, topY + 0.275, z + d / 2 - 0.325); group.add(m);
          chunk.walls.push({ x, y: m.position.y, z: m.position.z, w, h: 0.55, d: 0.65, mesh: m });
        }
      }

      function addRoad(x, topY, z, w, d, opts) {
        const o = opts || {};
        const thickness = o.thickness || 2.0;
        const texName = o.tex || stageRoadTex;
        const tex = Tex.get(texName, Math.max(1, Math.round(w / 4)), Math.max(1, Math.round(d / 4)));
        const mat = new THREE.MeshStandardMaterial({
          map: tex, color: o.color || (o.tex ? 0xffffff : stageRoadTint),
          roughness: o.ice ? 0.18 : 0.82, metalness: o.ice ? 0.12 : 0.05,
          polygonOffset: true, polygonOffsetFactor: o.yLayer ? 2 : 1, polygonOffsetUnits: o.yLayer ? 2 : 1,
        });
        const yShift = o.yLayer ? -0.025 * o.yLayer : 0;
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, thickness, d), mat);
        mesh.position.set(x, topY + yShift - thickness / 2, z);
        mesh.receiveShadow = true; mesh.castShadow = true;
        group.add(mesh);

        if (!o.noTrim && !o.crumble && !o.moving) {
          Props.mkBox(group, Math.max(1, w - 0.8), 0.7, Math.max(1, d - 0.8), x, topY + yShift - thickness - 0.35, z, trimMatShared);
        }
        if (o.dashes === 'z') {
          for (let dz = -d / 2 + 4; dz < d / 2 - 3; dz += 8) Props.mkBox(group, 0.45, 0.04, 3.2, x, topY + yShift + 0.03, z + dz, dashMatShared);
        } else if (o.dashes === 'x') {
          for (let dx = -w / 2 + 4; dx < w / 2 - 3; dx += 8) Props.mkBox(group, 3.2, 0.04, 0.45, x + dx, topY + yShift + 0.03, z, dashMatShared);
        }

        const surf = {
          type: o.crumble ? 'crumble' : o.moving ? 'moving' : 'flat',
          mesh, x, y: topY, z, w, d, thickness, ice: !!o.ice,
          baseX: x, baseY: topY, baseZ: z,
          moveAxis: o.moveAxis || 'x', moveAmp: o.moveAmp || 0, moveSpeed: o.moveSpeed || 1, movePhase: o.movePhase || 0,
          vx: 0, vy: 0, vz: 0, crumbleState: 'solid', crumbleTimer: 0,
          crumbleDelay: Math.max(0.40, 1.08 - diff * 0.64),
        };
        chunk.surfaces.push(surf);
        if (o.curbs) addCurbs(x, topY, z, w, d, o.curbs);
        return surf;
      }

      function addSpanRoad(x, topY, zNear, zFar, w, opts) {
        const d = zNear - zFar;
        return d > 0.1 ? addRoad(x, topY, (zNear + zFar) / 2, w, d, opts) : null;
      }

      function addWall(x, baseY, z, w, h, d, color) {
        const mesh = Props.mkBox(group, w, h, d, x, baseY + h / 2, z, Props.getStdMat(color || 0xfff0e6, 0.7), true);
        chunk.walls.push({ x, y: baseY + h / 2, z, w, h, d, mesh });
      }

      function addRamp(x, z, w, d, yStart, yEnd, dir) {
        const dy = yEnd - yStart;
        const run = (dir === '-z' || dir === '+z') ? d : w;
        const len = Math.sqrt(run * run + dy * dy) + 0.6;
        const angle = Math.atan2(dy, run);
        const mat = new THREE.MeshStandardMaterial({ map: Tex.get('wood', Math.max(1, Math.round(w / 4)), Math.max(1, Math.round(d / 4))), roughness: 0.78 });
        const geo = (dir === '-z' || dir === '+z') ? new THREE.BoxGeometry(w, 1.4, len) : new THREE.BoxGeometry(len, 1.4, d);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, (yStart + yEnd) / 2 - 0.7 + 0.12, z);
        if (dir === '-z') mesh.rotation.x = angle;
        else if (dir === '+z') mesh.rotation.x = -angle;
        else if (dir === '+x') mesh.rotation.z = angle;
        else if (dir === '-x') mesh.rotation.z = -angle;
        mesh.receiveShadow = true; mesh.castShadow = true;
        group.add(mesh);
        chunk.surfaces.push({ type: 'ramp', mesh, x, z, w, d, yStart, yEnd: yEnd + 0.08, dir, ice: false });
      }

      function addBoost(x, topY, z, w, d, dirX, dirZ, power, lift) {
        const mat = new THREE.MeshStandardMaterial({ map: Tex.get('boost', 1, Math.max(1, Math.round(d / 4))), emissive: 0x3de8b0, emissiveIntensity: 0.55, roughness: 0.3 });
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, d), mat);
        mesh.position.set(x, topY + 0.08, z);
        group.add(mesh);
        chunk.boosts.push({ x, y: topY, z, w, d, dirX: dirX || 0, dirZ: dirZ !== undefined ? dirZ : -1, power: power || 50, lift: lift || 0 });
      }

      function addBounce(x, topY, z, w, d, lift, fwdZ, fwdX) {
        const mat = new THREE.MeshStandardMaterial({ map: Tex.get('bounce', 1, 1), emissive: 0xff7eb3, emissiveIntensity: 0.5, roughness: 0.35 });
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.32, d), mat);
        mesh.position.set(x, topY + 0.16, z);
        group.add(mesh);
        chunk.bounces.push({ x, y: topY, z, w, d, lift: lift || 21, fwdZ: fwdZ !== undefined ? fwdZ : -28, fwdX: fwdX || 0, mesh });
      }

      // Shorthand wrappers delegating to shared Props factory
      const addSweeper = (x, y, z, l, sp, c) => Props.addSweeper(chunk, x, y, z, l, sp, c, seeded(idx + z) * Math.PI * 2);
      const addPiston = (x, y, z, w, h, d, a, sp, ph, c) => Props.addPiston(chunk, x, y, z, w, h, d, a, sp, ph, c);
      const addBumper = (x, y, z, r, c, p) => Props.addPinballBumper(chunk, x, y, z, r, c, p || (24 + diff * 10));
      const addWind = (x, y, z, w, d, dir, st) => Props.addWindZone(chunk, x, y, z, w, d, dir, st || (18 + diff * 16));
      const addLaser = (x, y, z, w, sp, ph, c) => Props.addLaserGate(chunk, x, y, z, w, sp || (1.8 * speedMul), ph, c);
      const addRing = (x, y, z, s, dx, dz, p, l) => Props.addTurboRing(chunk, x, y, z, s, dx, dz, p, l);

      function addModularSegment(segType, x, y, zNear, w) {
        const zFar = zNear - 40, zMid = (zNear + zFar) / 2;
        switch (segType) {
          case 0:
            for (let r = 0; r < 4; r++) {
              const zn = zNear - r * 10, cols = diff > 0.55 ? 2 : 3;
              for (let c = 0; c < cols; c++) addSpanRoad(x + (c - (cols - 1) / 2) * 6.4, y, zn, zn - 9.5, 6.1, { tex: 'crumble', crumble: true, thickness: 1.2 });
            }
            break;
          case 1:
            addSpanRoad(x, y, zNear, zFar, Math.max(15, w + 4), { dashes: 'z' });
            addBumper(x - 3.5, y, zNear - 11, 1.7, 0xff7eb3);
            addBumper(x + 3.5, y, zNear - 20, 1.7, 0x7ef2c8);
            addBumper(x - 1.5, y, zNear - 30, 1.8, 0xffd166);
            break;
          case 2:
            addSpanRoad(x, y, zNear, zFar, Math.max(8.5, w - 1), { tex: 'wood', dashes: 'z' });
            addWind(x, y, zMid, Math.max(9.5, w), 36, idx % 2 === 0 ? 1 : -1, 22 + diff * 14);
            break;
          case 3:
            addSpanRoad(x, y, zNear, zFar, Math.max(11, w + 1), { tex: 'asphalt_night', dashes: 'z' });
            addLaser(x, y, zNear - 13, Math.max(11, w + 1), 1.9 * speedMul, 0, 0xff4d88);
            addLaser(x, y, zNear - 29, Math.max(11, w + 1), 1.9 * speedMul, Math.PI, 0x7ef2c8);
            break;
          case 4:
            addSpanRoad(x, y, zNear, zFar, Math.max(18, w + 6), { dashes: 'z' });
            addSweeper(x, y, zMid, Math.max(14, w + 2), (idx % 2 === 0 ? 1 : -1) * 1.1 * speedMul, 0xff7eb3);
            break;
          case 5:
            addSpanRoad(x, y, zNear, zFar, Math.max(12, w + 1), { dashes: 'z' });
            addPiston(x, y, zNear - 12, 5.2, 2.2, 2.8, 4.0, 1.65 * speedMul, 0.2, 0xff9a76);
            addPiston(x, y, zNear - 28, 5.2, 2.2, 2.8, 4.0, 1.75 * speedMul, 2.4, 0xb99aff);
            break;
          case 6:
            addSpanRoad(x, y, zNear, zNear - 20, Math.max(8.5, w), { tex: 'wood', moving: true, moveAxis: 'x', moveAmp: 7.5 + diff * 3.5, moveSpeed: 1.05 * speedMul, movePhase: 0.5 });
            addSpanRoad(x, y, zNear - 20, zFar, Math.max(8.5, w), { tex: 'wood', moving: true, moveAxis: 'x', moveAmp: 7.5 + diff * 3.5, moveSpeed: 1.05 * speedMul, movePhase: 3.6 });
            break;
          case 7:
            addSpanRoad(x, y, zNear, zFar, Math.max(12, w + 2), { tex: 'ice', ice: true });
            addBoost(x, y, zNear - 10, 6, 7, 0, -1, 48, 0);
            addRing(x, y + 2.6, zMid, 6.2, 0, -1, 52, 0);
            addBumper(x, y, zNear - 31, 1.6, 0xffd166);
            break;
        }
      }

      function overlapsAnyRoad(px, pz, padW, padD) {
        for (let i = 0; i < chunk.surfaces.length; i++) {
          const s = chunk.surfaces[i];
          if (Math.abs(px - s.x) < (s.w + padW) / 2 + 5.5 && Math.abs(pz - s.z) < (s.d + padD) / 2 + 5.5) return true;
        }
        return false;
      }

      // Stage 0 Launch Plaza + Checkpoint Arch + Flush 8-unit Exit Deck
      const gateBaseW = Math.max(12, roadW);
      if (idx === 0) addSpanRoad(sx, sy, sz + 14, sz, gateBaseW + 2, { tex: theme.roadTex, curbs: 'LRB', yLayer: 0 });
      Props.addArch(group, sx, sy, sz, gateBaseW, false, checkpoints[idx]);

      let midCassette = { x: sx, y: sy, z: (sz + ez) / 2 };
      const exitDeckZ = ez + 8;
      if (meta.arch !== 'summit_finale') addSpanRoad(ex, ey, exitDeckZ, ez, Math.max(13, roadW + 2), { tex: theme.roadTex, yLayer: 0 });

      switch (meta.arch) {
        case 's_curve': {
          const shift = ex - sx;
          addSpanRoad(sx, sy, sz, sz - 26, roadW, { curbs: curbSafe, dashes: 'z', yLayer: 0 });
          addSpanRoad(sx + shift / 2, sy, sz - 26, sz - 44, Math.abs(shift) + roadW, { dashes: 'x', yLayer: 1 });
          Props.addTurnSign(group, sx, sy, sz - 43, 0, theme.accent);
          addSpanRoad(ex, sy, sz - 44, exitDeckZ, roadW, { curbs: curbSafe, dashes: 'z', yLayer: 0 });
          if (diff > 0.25) addSweeper(ex, sy, sz - 64, Math.max(7, roadW - 2.5), tDir * 1.0 * speedMul, theme.accent);
          midCassette = { x: sx + shift / 2, y: sy, z: sz - 35 };
          break;
        }
        case 'hairpin': {
          const shift = ex - sx, icy = diff > 0.3 && variant === 1;
          addSpanRoad(sx, sy, sz, sz - 22, roadW, { curbs: curbSafe, dashes: 'z', yLayer: 0 });
          addSpanRoad(sx + shift / 2, sy, sz - 22, sz - 42, Math.abs(shift) + roadW, { tex: icy ? 'ice' : stageRoadTex, ice: icy, dashes: 'x', yLayer: 1 });
          Props.addTurnSign(group, sx, sy, sz - 41, 0, theme.accent);
          Props.addTurnSign(group, ex + tDir * (roadW / 2 - 1), sy, sz - 32, -tDir * Math.PI / 2, 0x7ef2c8);
          addSpanRoad(ex, sy, sz - 42, exitDeckZ, roadW, { curbs: curbSafe, dashes: 'z', yLayer: 0 });
          if (diff > 0.35) addPiston(ex, sy, sz - 62, roadW * 0.42, 2.0, 2.8, roadW * 0.25, 1.55 * speedMul, 0.5, theme.accent);
          midCassette = { x: sx + shift / 2, y: sy, z: sz - 32 };
          break;
        }
        case 'boost_hops': {
          const hops = idx >= 140 ? 5 : idx >= 55 ? 4 : 3, deckW = Math.max(9.5, roadW + 1);
          let curZ = sz, curY = sy;
          for (let h = 0; h < hops; h++) {
            addSpanRoad(sx, curY, curZ, curZ - 22, deckW, { curbs: curbSafe, dashes: 'z' });
            addBoost(sx, curY, curZ - 17, Math.min(7.5, deckW - 2.5), 7.5, 0, -1, 51, 11.8);
            addRing(sx, curY + 3.2, curZ - 28, 6.2, 0, -1, 52, 0);
            if (h === 1) midCassette = { x: sx, y: curY, z: curZ - 9 };
            curZ -= 36; curY += 0.8;
          }
          addSpanRoad(sx, curY, curZ, exitDeckZ, Math.max(11, roadW + 2), { curbs: curbSafe, dashes: 'z' });
          break;
        }
        case 'slalom': {
          const w = Math.max(13, roadW + 3.5), icy = diff > 0.45 && variant === 1;
          addSpanRoad(sx, sy, sz, exitDeckZ, w, { tex: icy ? 'ice' : stageRoadTex, ice: icy, curbs: curbSafe, dashes: 'z' });
          const count = idx >= 120 ? 6 : idx >= 50 ? 5 : 4;
          for (let k = 0; k < count; k++) {
            const px = sx + (k % 2 === 0 ? -1 : 1) * (w * 0.24), pz = sz - 18 - k * (68 / count);
            addWall(px, sy, pz, w * 0.34, 1.6, 3.0, 0xfff0e6);
            Props.addVoxelTree(group, px, sy + 1.6, pz, theme.leaf, 0.8);
          }
          break;
        }
        case 'moving_bridges': {
          const count = idx >= 140 ? 5 : idx >= 55 ? 4 : 3, bw = Math.max(7.5, 13.5 - diff * 5.8);
          addSpanRoad(sx, sy, sz, sz - 14, Math.max(12, roadW + 2), { curbs: curbSafe });
          for (let m = 0; m < count; m++) {
            const bNear = sz - 14 - m * 24.5;
            addSpanRoad(sx, sy, bNear, bNear - 24, bw, { tex: 'wood', moving: true, moveAxis: 'x', moveAmp: 7.5 + diff * 5.2, moveSpeed: (0.9 + (m % 2) * 0.2) * speedMul, movePhase: m * 2.1 });
          }
          addSpanRoad(sx, sy, sz - 14 - count * 24.5, exitDeckZ, Math.max(12, roadW + 2), { curbs: curbSafe });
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
          addRing(sx + 12, sy + 2.8, sz - 52, 5.8, 0, -1, 54, 0);
          addSpanRoad(sx + 12, sy, sz - 58, sz - 92, sw, { tex: 'wood', dashes: 'z', yLayer: 1 });
          addBoost(sx + 12, sy, sz - 84, Math.min(5.6, sw - 1.2), 7, 0, -1, 46, 0);
          addSpanRoad(sx, sy, sz - 92, exitDeckZ, 34, { curbs: curbSafe, yLayer: 0 });
          midCassette = { x: sx - 22, y: sy, z: sz - 56 };
          break;
        }
        case 'crumble_alley': {
          const rows = idx >= 140 ? 11 : idx >= 55 ? 9 : 7, cols = idx >= 100 ? 2 : 3;
          addSpanRoad(sx, sy, sz, sz - 14, 18);
          for (let r = 0; r < rows; r++) {
            const zNear = sz - 14 - r * 10;
            for (let c = 0; c < cols; c++) addSpanRoad(sx + (c - (cols - 1) / 2) * 6.5, sy, zNear, zNear - 9.6, 6.2, { tex: 'crumble', crumble: true, thickness: 1.2 });
          }
          addSpanRoad(sx, sy, sz - 14 - rows * 10, exitDeckZ, 18, { curbs: curbSafe });
          break;
        }
        case 'sweeper_plaza': {
          const numSweep = idx >= 120 ? 4 : idx >= 50 ? 3 : 2, w = Math.max(18, 29 - diff * 8), icy = diff > 0.5 && variant === 2;
          addSpanRoad(sx, sy, sz, exitDeckZ, w, { tex: icy ? 'ice' : stageRoadTex, ice: icy, curbs: curbSafe, dashes: 'z' });
          for (let s = 0; s < numSweep; s++) addSweeper(sx, sy, sz - 24 - s * 34, w - 4.5, (s % 2 === 0 ? 1 : -1) * speedMul, s % 2 === 0 ? 0xff7eb3 : 0x7ef2c8);
          break;
        }
        case 'ice_chicane': {
          const shift = ex - sx, iw = Math.max(11.5, roadW + 1);
          addSpanRoad(sx, sy, sz, sz - 34, iw, { tex: 'ice', ice: true, curbs: curbSafe, yLayer: 0 });
          addSpanRoad(sx + shift / 2, sy, sz - 34, sz - 54, Math.abs(shift) + iw, { tex: 'ice', ice: true, yLayer: 1 });
          Props.addTurnSign(group, sx, sy, sz - 53, 0, 0x7ef2c8);
          Props.addTurnSign(group, ex + tDir * (iw / 2 - 1), sy, sz - 44, -tDir * Math.PI / 2, 0xffd166);
          addSpanRoad(ex, sy, sz - 54, exitDeckZ, iw, { tex: 'ice', ice: true, curbs: curbSafe, yLayer: 0 });
          if (diff > 0.35) addSweeper(ex, sy, sz - 80, Math.max(8, iw - 2.5), -tDir * 0.95 * speedMul, 0x7ef2c8);
          midCassette = { x: sx + shift / 2, y: sy, z: sz - 44 };
          break;
        }
        case 'spiral_climb': {
          const rw = Math.max(11, roadW), sideDist = 38, sideX = tDir * sideDist;
          addSpanRoad(sx, sy, sz, sz - 14, rw + 4, { curbs: curbSafe, yLayer: 0 });
          addRamp(sx, sz - 28, rw, 28, sy, sy + 6, '-z');
          addSpanRoad(sx + sideX / 2, sy + 6, sz - 42, sz - 58, sideDist + rw + 4, { yLayer: 0 });
          Props.addTurnSign(group, sx, sy + 6, sz - 57, 0, 0xffd166);
          addSpanRoad(sx + sideX, sy + 6, sz - 58, sz - 92, rw + 2, { curbs: tDir > 0 ? 'R' : 'L', dashes: 'z', yLayer: 1 });
          Props.addTurnSign(group, sx + sideX, sy + 6, sz - 91, 0, 0x7ef2c8);
          const rampSpan = sideDist - (rw + 2) / 2 - (rw + 4) / 2;
          addRamp(sx + tDir * ((rw + 4) / 2 + rampSpan / 2), sz - 85, rampSpan, rw, sy + 6, sy + 12, tDir > 0 ? '-x' : '+x');
          addSpanRoad(sx, sy + 12, sz - 78, exitDeckZ, rw + 4, { curbs: tDir > 0 ? 'L' : 'R', yLayer: 0 });
          midCassette = { x: sx + sideX, y: sy + 6, z: sz - 72 };
          break;
        }
        case 'piston_gauntlet': {
          const count = idx >= 120 ? 7 : idx >= 50 ? 6 : 5, pw = Math.max(11, 17.5 - diff * 5);
          addSpanRoad(sx, sy, sz, exitDeckZ, pw, { dashes: 'z' });
          const cols = [0xff9a76, 0xff7eb3, 0x7ef2c8, 0xffd166, 0xb99aff, 0xff9ec4];
          for (let p = 0; p < count; p++) addPiston(sx, sy, sz - 20 - p * 18, pw * 0.43, 2.2, 3.0, pw * 0.29, (1.5 + (p % 3) * 0.24) * speedMul, p * 1.4, cols[p % cols.length]);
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
          const segs = idx >= 100 ? 4 : 3, zw = Math.max(9.0, roadW);
          let curX = sx, curZ = sz;
          addSpanRoad(curX, sy, curZ, curZ - 16, zw, { curbs: curbSafe, dashes: 'z', yLayer: 0 }); curZ -= 16;
          for (let k = 0; k < segs; k++) {
            const nextX = curX + (k % 2 === 0 ? 1 : -1) * tDir * 22;
            addSpanRoad((curX + nextX) / 2, sy, curZ, curZ - 16, 22 + zw, { dashes: 'x', yLayer: 1 });
            Props.addTurnSign(group, curX, sy, curZ - 15, 0, k % 2 === 0 ? theme.accent : 0x7ef2c8);
            addSpanRoad(nextX, sy, curZ - 16, curZ - 34, zw, { curbs: curbSafe, dashes: 'z', yLayer: 0 });
            if (k === 1) midCassette = { x: (curX + nextX) / 2, y: sy, z: curZ - 8 };
            curX = nextX; curZ -= 34;
          }
          addSpanRoad(ex, sy, curZ, exitDeckZ, zw, { curbs: curbSafe, dashes: 'z', yLayer: 0 });
          break;
        }
        case 'sky_stairs': {
          const steps = idx >= 110 ? 3 : 2, sw = Math.max(9.0, roadW);
          let curZ = sz, curY = sy;
          addSpanRoad(sx, curY, curZ, curZ - 14, sw + 2, { curbs: curbSafe, dashes: 'z' }); curZ -= 14;
          for (let st = 0; st < steps; st++) {
            addRamp(sx, curZ - 12, sw, 24, curY, curY + 4, '-z'); curZ -= 24; curY += 4;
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
            const zn = sz - 14 - r * 10;
            for (let c = -1; c <= 1; c++) addSpanRoad(sx + c * 6.4, sy, zn, zn - 9.6, 6.1, { tex: 'crumble', crumble: true, thickness: 1.2 });
          }
          addSpanRoad(sx, sy, sz - 54, sz - 90, 24, { tex: 'asphalt_night', dashes: 'z' });
          addSweeper(sx, sy, sz - 72, 19, 1.15 * speedMul, 0xff7eb3);
          midCassette = { x: sx + 7, y: sy, z: sz - 72 };
          const cols2 = idx >= 110 ? 2 : 3;
          for (let r = 0; r < 4; r++) {
            const zn = sz - 90 - r * 10;
            for (let c = 0; c < cols2; c++) addSpanRoad(sx + (c - (cols2 - 1) / 2) * 6.4, sy, zn, zn - 9.6, 6.1, { tex: 'crumble', crumble: true, thickness: 1.2 });
          }
          addSpanRoad(sx, sy, sz - 130, exitDeckZ, 16);
          break;
        }
        case 'ice_pistons': {
          const count = idx >= 120 ? 6 : 5, pw = Math.max(11.5, 17 - diff * 4.5);
          addSpanRoad(sx, sy, sz, exitDeckZ, pw, { tex: 'ice', ice: true, curbs: curbSafe });
          const cols = [0x7ef2c8, 0xff7eb3, 0xffd166, 0xb99aff];
          for (let p = 0; p < count; p++) addPiston(sx, sy, sz - 22 - p * 19, pw * 0.44, 2.2, 3.0, pw * 0.28, (1.4 + (p % 2) * 0.25) * speedMul, p * 1.5, cols[p % 4]);
          break;
        }
        case 'mega_jump': {
          const jumps = idx >= 140 ? 3 : 2, jw = Math.max(9.5, roadW + 1);
          let curZ = sz, curY = sy;
          for (let j = 0; j < jumps; j++) {
            addSpanRoad(sx, curY, curZ, curZ - 26, jw, { dashes: 'z' });
            addBoost(sx, curY, curZ - 16, Math.min(7, jw - 2.5), 9, 0, -1, 56, 0);
            addRamp(sx, curZ - 34, jw, 16, curY, curY + 3, '-z');
            addBoost(sx, curY + 2.2, curZ - 39, Math.min(6.5, jw - 2.5), 6, 0, -1, 56, 13.5);
            addRing(sx, curY + 5.8, curZ - 52, 6.8, 0, -1, 56, 0);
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
            const zn = sz - 14 - r * 10;
            for (let c = -1; c <= 1; c++) addSpanRoad(sx + c * 6.4, sy, zn, zn - 9.5, 6.1, { tex: 'crumble', crumble: true, thickness: 1.2 });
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
            const zn = sz - 38 - r * 10;
            for (let c = -1; c <= 1; c += 2) addSpanRoad(sx + c * 3.5, sy + 5, zn, zn - 9.5, 6.2, { tex: 'crumble', crumble: true, thickness: 1.2 });
          }
          addSpanRoad(sx, sy + 5, sz - 68, sz - 108, 13, { dashes: 'z' });
          addPiston(sx, sy + 5, sz - 80, 5.4, 2.2, 3.0, 3.8, 1.75 * speedMul, 0.3, 0xff7eb3);
          addLaser(sx, sy + 5, sz - 90, 13, 2.0 * speedMul, 0.5, 0xff4d88);
          addPiston(sx, sy + 5, sz - 100, 5.4, 2.2, 3.0, 3.8, 1.85 * speedMul, 2.1, 0x7ef2c8);
          midCassette = { x: sx, y: sy + 5, z: sz - 89 };
          addSpanRoad(sx, sy + 5, sz - 108, exitDeckZ, 22, { tex: 'ice', ice: true });
          addSweeper(sx, sy + 5, sz - 128, 18, 1.3 * speedMul, 0xffd166);
          break;
        }
        case 'pinball_plaza': {
          const pw = Math.max(18, 25 - diff * 5), cols = [0xff7eb3, 0x7ef2c8, 0xffd166, 0xb99aff];
          addSpanRoad(sx, sy, sz, exitDeckZ, pw, { tex: 'asphalt_night', curbs: curbSafe, dashes: 'z' });
          for (let r = 0; r < 5; r++) {
            const pz = sz - 20 - r * 18, spread = pw * 0.28;
            if (r % 2 === 0) { addBumper(sx - spread, sy, pz, 1.8, cols[r % 4]); addBumper(sx + spread, sy, pz, 1.8, cols[(r + 1) % 4]); }
            else {
              addBumper(sx, sy, pz, 2.0, cols[(r + 2) % 4]);
              if (diff > 0.35) { addBumper(sx - spread * 1.4, sy, pz, 1.4, cols[0]); addBumper(sx + spread * 1.4, sy, pz, 1.4, cols[1]); }
            }
          }
          midCassette = { x: sx, y: sy, z: sz - 56 };
          break;
        }
        case 'wind_bridge': {
          const ww = Math.max(9.0, roadW + 0.5);
          addSpanRoad(sx, sy, sz, sz - 16, 15, { curbs: curbSafe });
          addSpanRoad(sx, sy, sz - 16, sz - 60, ww, { tex: 'wood', dashes: 'z' });
          addWind(sx, sy, sz - 38, ww + 1, 40, tDir, 20 + diff * 18);
          addSpanRoad(sx, sy, sz - 60, sz - 72, 16, { yLayer: 1 });
          midCassette = { x: sx, y: sy, z: sz - 66 };
          addSpanRoad(sx, sy, sz - 72, exitDeckZ, ww, { tex: 'wood', dashes: 'z' });
          addWind(sx, sy, sz - 94, ww + 1, 40, -tDir, 22 + diff * 18);
          break;
        }
        case 'laser_run': {
          const lw = Math.max(10.5, roadW + 1), gateCount = idx >= 100 ? 6 : 5, gCols = [0xff4d88, 0x7ef2c8, 0xffd166, 0xb99aff];
          addSpanRoad(sx, sy, sz, exitDeckZ, lw, { tex: 'asphalt_night', curbs: curbSafe, dashes: 'z' });
          for (let g = 0; g < gateCount; g++) addLaser(sx, sy, sz - 20 - g * 19, lw, (1.7 + (g % 2) * 0.35) * speedMul, g * 1.35, gCols[g % 4]);
          addBoost(sx, sy, sz - 12, 6, 5, 0, -1, 44, 0);
          break;
        }
        case 'elevator_climb': {
          const lifts = idx >= 110 ? 3 : 2;
          let curZ = sz, curY = sy;
          addSpanRoad(sx, curY, curZ, curZ - 14, 15, { curbs: curbSafe }); curZ -= 14;
          for (let l = 0; l < lifts; l++) {
            addSpanRoad(sx, curY + 2.5, curZ, curZ - 22, Math.max(10.5, roadW + 1), { tex: 'wood', moving: true, moveAxis: 'y', moveAmp: 2.6, moveSpeed: 1.15 * speedMul, movePhase: l * 1.8 });
            curZ -= 22; curY += 5;
            addSpanRoad(sx, curY, curZ, curZ - 22, Math.max(11, roadW + 1.5), { dashes: 'z' });
            if (l === 0) midCassette = { x: sx, y: curY, z: curZ - 11 };
            curZ -= 22;
          }
          addSpanRoad(sx, curY, curZ, exitDeckZ, 15);
          break;
        }
        case 'ring_flight': {
          const flights = idx >= 120 ? 3 : 2, rw = Math.max(10.5, roadW + 1);
          let curZ = sz, curY = sy;
          for (let f = 0; f < flights; f++) {
            addSpanRoad(sx, curY, curZ, curZ - 20, rw, { dashes: 'z' });
            addBoost(sx, curY, curZ - 13, 6.5, 7, 0, -1, 52, 0);
            addRamp(sx, curZ - 27, rw, 14, curY, curY + 3.2, '-z');
            addBoost(sx, curY + 2.4, curZ - 32, 6, 5, 0, -1, 54, 13.0);
            addRing(sx, curY + 5.8, curZ - 42, 6.6, 0, -1, 55, 5.5);
            addRing(sx, curY + 6.4, curZ - 52, 6.6, 0, -1, 54, 0);
            if (f === 0) midCassette = { x: sx, y: curY, z: curZ - 9 };
            curZ -= 60; curY += 2;
          }
          addSpanRoad(sx, curY, curZ, exitDeckZ, Math.max(13, roadW + 2), { dashes: 'z' });
          break;
        }
        case 'ice_pinball': {
          const iw = Math.max(18, 24 - diff * 4);
          addSpanRoad(sx, sy, sz, exitDeckZ, iw, { tex: 'ice', ice: true, curbs: curbSafe });
          addBumper(sx - 5, sy, sz - 24, 1.8, 0xff7eb3);
          addBumper(sx + 5, sy, sz - 36, 1.8, 0x7ef2c8);
          addSweeper(sx, sy, sz - 62, iw - 5, 1.05 * speedMul, 0xffd166);
          addBumper(sx - 4.5, sy, sz - 88, 1.9, 0xb99aff);
          addBumper(sx + 4.5, sy, sz - 98, 1.9, 0xff7eb3);
          midCassette = { x: sx, y: sy, z: sz - 62 };
          break;
        }
        case 'wind_crumble': {
          addSpanRoad(sx, sy, sz, sz - 14, 16);
          for (let r = 0; r < 9; r++) {
            const zn = sz - 14 - r * 10;
            for (let c = -1; c <= 1; c++) addSpanRoad(sx + c * 6.4, sy, zn, zn - 9.5, 6.1, { tex: 'crumble', crumble: true, thickness: 1.2 });
          }
          addWind(sx, sy, sz - 42, 20, 44, tDir, 18 + diff * 15);
          addWind(sx, sy, sz - 84, 20, 38, -tDir, 18 + diff * 15);
          addSpanRoad(sx, sy, sz - 104, exitDeckZ, 16);
          break;
        }
        case 'laser_ice': {
          const lw = Math.max(11.5, roadW + 1.5);
          addSpanRoad(sx, sy, sz, exitDeckZ, lw, { tex: 'ice', ice: true, curbs: curbSafe });
          for (let g = 0; g < 5; g++) addLaser(sx, sy, sz - 22 - g * 20, lw, (1.85 + (g % 2) * 0.35) * speedMul, g * 1.4, g % 2 === 0 ? 0xff4d88 : 0x7ef2c8);
          break;
        }
        case 'pinball_wind': {
          const pw = Math.max(16, 22 - diff * 4);
          addSpanRoad(sx, sy, sz, exitDeckZ, pw, { tex: 'wood', dashes: 'z' });
          addWind(sx, sy, sz - 42, pw + 1, 46, tDir, 20 + diff * 16);
          addWind(sx, sy, sz - 88, pw + 1, 44, -tDir, 20 + diff * 16);
          for (let b = 0; b < 6; b++) addBumper(sx + (b % 2 === 0 ? 1 : -1) * (pw * 0.24), sy, sz - 22 - b * 16, 1.8, b % 2 === 0 ? 0xffd166 : 0xff7eb3);
          break;
        }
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
          Props.addCassetteArch(group, sx, sy, sz - 14, 0x2d2244);
          addBoost(sx, sy, sz - 32, 9, 10, 0, -1, 56, 0);
          addRamp(sx, sz - 59, 18, 34, sy, sy + 6, '-z');
          Props.addCassetteArch(group, sx, sy + 4, sz - 70, 0x4b3d7a);
          addSpanRoad(sx, sy + 6, sz - 76, sz - 92, 20, { tex: 'asphalt_night', curbs: 'LR' });
          addBoost(sx, sy + 6, sz - 85, 9, 8, 0, -1, 52, 10);
          addRing(sx, sy + 9.2, sz - 98, 7.5, 0, -1, 54, 0);
          addSpanRoad(sx, sy + 6, sz - 104, sz - 160, 46, { tex: 'asphalt_night', curbs: 'LRF' });
          Props.addArch(group, sx, sy + 6, sz - 136, 22, true, checkpoints[TOTAL_STAGES]);
          Props.addVoxelTree(group, sx - 18, sy + 6, sz - 118, 0xff9ec4, 1.4);
          Props.addVoxelTree(group, sx + 18, sy + 6, sz - 118, 0x7ef2c8, 1.4);
          Props.addVoxelTree(group, sx - 18, sy + 6, sz - 148, 0xffd166, 1.5);
          Props.addVoxelTree(group, sx + 18, sy + 6, sz - 148, 0xff9a76, 1.5);
          midCassette = { x: sx, y: sy + 6, z: sz - 82 };
          break;
        }
      }

      if (meta.mutator && meta.arch !== 'summit_finale') {
        const mZ = (sz + ez) / 2, mX = (sx + ex) / 2, mY = (sy + ey) / 2;
        if (meta.mutator.id === 'wind') addWind(mX, mY, mZ, 22, 34, tDir, 15 + diff * 14);
        else if (meta.mutator.id === 'pinball') { addBumper(sx, sy, sz - 18, 1.55, 0xffd166); addBumper(ex, ey, ez + 16, 1.55, 0xff7eb3); }
        else if (meta.mutator.id === 'laser') addLaser(ex, ey, ez + 14, Math.max(10, roadW), 1.9 * speedMul, 0.7, 0xff4d88);
        else if (meta.mutator.id === 'rings') addRing(sx, sy + 2.5, sz - 18, 6.2, 0, -1, 52, 0);
      }

      Props.addCassettePickup(chunk, idx, sx, sy, sz - 10, 'a');
      Props.addCassettePickup(chunk, idx, midCassette.x, midCassette.y, midCassette.z, 'b');
      Props.addCassettePickup(chunk, idx, ex, ey, meta.arch !== 'summit_finale' ? ez + 4 : sz - 122, 'c');

      const placeLandmark = (lx, ly, lz, style) => {
        if (overlapsAnyRoad(lx, lz, 10, 10)) return;
        if (style === 0) Props.addFloatingIsland(group, lx, ly + 1, lz, 9, 9, theme.leaf);
        else if (style === 1) { Props.addFloatingIsland(group, lx, ly + 0.5, lz, 8, 8, theme.leaf); Props.addToriiProp(group, lx, ly + 1.0, lz); }
        else if (style === 2) Props.addFloatingVinyl(group, lx, ly + 10, lz, theme.accent);
        else if (style === 3) Props.addSkyLantern(group, lx, ly + 8, lz);
        else if (style === 4) { Props.addFloatingIsland(group, lx, ly + 0.5, lz, 7, 7, theme.leaf); Props.addVendingMachine(group, lx, ly + 1.0, lz); }
        else Props.addCrystalPillar(group, lx, ly + 1, lz, theme.accent);
      };
      const safeSide = -tDir;
      placeLandmark(sx + safeSide * 32, sy, sz - 34, (theme.propStyle + idx) % 6);
      placeLandmark(ex - safeSide * 34, ey, (sz + ez) / 2 - 14, (theme.propStyle + idx + 2) % 6);

      chunks.set(idx, chunk);
      return chunk;
    }

    function disposeChunk(idx) {
      const ch = chunks.get(idx);
      if (!ch) return;
      if (checkpoints[idx]) checkpoints[idx].neonStrip = null;
      worldGroup.remove(ch.group);
      Props.disposeGroup(ch.group);
      chunks.delete(idx);
    }

    function rebuildPhysicsLists() {
      surfaces.length = walls.length = boosts.length = bounces.length = sweepers.length = 0;
      pistons.length = bumpers.length = windZones.length = gates.length = rings.length = pickups.length = 0;
      chunks.forEach((ch) => {
        surfaces.push(...ch.surfaces); walls.push(...ch.walls); boosts.push(...ch.boosts);
        bounces.push(...ch.bounces); sweepers.push(...ch.sweepers); pistons.push(...ch.pistons);
        bumpers.push(...ch.bumpers); windZones.push(...ch.windZones); gates.push(...ch.gates);
        rings.push(...ch.rings); pickups.push(...ch.pickups);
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
          const off = Math.sin(time * s.moveSpeed + s.movePhase) * s.moveAmp;
          if (s.moveAxis === 'x') s.x = s.baseX + off;
          else if (s.moveAxis === 'y') s.y = s.baseY + off;
          else s.z = s.baseZ + off;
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
      for (let i = 0; i < sweepers.length; i++) { sweepers[i].angle += sweepers[i].speed * dt; sweepers[i].group.rotation.y = sweepers[i].angle; }
      for (let i = 0; i < pistons.length; i++) {
        const p = pistons[i], prevX = p.x;
        p.x = p.baseX + Math.sin(time * p.speed + p.phase) * p.amp;
        p.vx = dt > 0 ? (p.x - prevX) / dt : 0;
        p.mesh.position.x = p.x;
      }
      for (let i = 0; i < bumpers.length; i++) {
        const bm = bumpers[i];
        if (bm.popTimer > 0) { bm.popTimer = Math.max(0, bm.popTimer - dt); const sc = 1 + (bm.popTimer / 0.25) * 0.35; bm.group.scale.set(sc, sc, sc); }
        else bm.group.scale.set(1, 1, 1);
      }
      for (let i = 0; i < windZones.length; i++) {
        const wz = windZones[i];
        wz.bladeGroup.rotation.x += dt * 11;
        for (let k = 0; k < wz.streaks.length; k++) {
          const st = wz.streaks[k];
          st.position.x += wz.dirSign * dt * 22;
          if (Math.abs(st.position.x - wz.x) > wz.w / 2 + 1) st.position.x = wz.x - wz.dirSign * (wz.w / 2);
        }
      }
      for (let i = 0; i < gates.length; i++) { const g = gates[i]; g.y = g.baseY + Math.sin(time * g.speed + g.phase) * g.amp; g.mesh.position.y = g.y; }
      for (let i = 0; i < rings.length; i++) { const rg = rings[i]; if (rg.cooldown > 0) rg.cooldown -= dt; rg.group.rotation.z = time * 1.8 + i; }
      for (let i = 0; i < pickups.length; i++) {
        const pk = pickups[i];
        if (!pk.collected) { pk.mesh.rotation.y = time * 2.2 + i; pk.mesh.position.y = pk.baseY + Math.sin(time * 3.0 + i) * 0.28; }
      }
      if (focusPos) {
        for (let i = 0; i < clouds.length; i++) {
          const c = clouds[i], u = c.userData;
          if (!u.isHighSide) { u.ox += u.speed * dt; if (u.ox > 150) u.ox = -150; }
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
      TOTAL_STAGES, THEMES, STAGE_META, STAGE_ANCHORS,
      surfaces, walls, boosts, bounces, sweepers, pistons,
      bumpers, windZones, gates, rings, pickups, checkpoints,
      ensureWindow, update, resetCrumbleTiles,
    };
  }

  return { TOTAL_STAGES, THEMES, STAGE_META, STAGE_ANCHORS, buildWorld };
})();
