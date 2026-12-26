// Shared GPU geometry/material cache + all 3D lofi prop, hazard & landmark builders
window.DRIFT = window.DRIFT || {};

window.DRIFT.Props = (function () {
  function createFactory() {
    const Tex = window.DRIFT.Textures;

    // Single shared unit cube geometry reused by all untextured solid boxes!
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    unitBox.userData.shared = true;

    const stdCache = new Map();
    const basicCache = new Map();

    function getStdMat(color, rough, emissive, emInt) {
      const r = rough !== undefined ? rough : 0.7;
      const e = emissive || 0;
      const ei = e ? (emInt !== undefined ? emInt : 0.5) : 0;
      const key = `${color}_${r}_${e}_${ei}`;
      let m = stdCache.get(key);
      if (!m) {
        const opts = { color, roughness: r };
        if (e) { opts.emissive = e; opts.emissiveIntensity = ei; }
        m = new THREE.MeshStandardMaterial(opts);
        m.userData.shared = true;
        stdCache.set(key, m);
      }
      return m;
    }

    function getBasicMat(color, opacity) {
      const op = opacity !== undefined ? opacity : 1;
      const key = `${color}_${op}`;
      let m = basicCache.get(key);
      if (!m) {
        m = new THREE.MeshBasicMaterial({ color, transparent: op < 1, opacity: op });
        m.userData.shared = true;
        basicCache.set(key, m);
      }
      return m;
    }

    function mkBox(parent, w, h, d, x, y, z, mat, shadow) {
      const m = new THREE.Mesh(unitBox, mat);
      m.scale.set(w, h, d);
      m.position.set(x, y, z);
      if (shadow) { m.castShadow = true; m.receiveShadow = true; }
      parent.add(m);
      return m;
    }

    // Safely dispose ONLY chunk-owned geometries/materials (never shared cached ones!)
    function disposeGroup(group) {
      group.traverse((obj) => {
        if (obj.geometry && !obj.geometry.userData.shared) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => { if (!m.userData.shared) m.dispose(); });
          } else if (!obj.material.userData.shared) {
            obj.material.dispose();
          }
        }
      });
    }

    function addSweeper(chunk, x, topY, z, length, speed, color, initAngle) {
      const sg = new THREE.Group();
      sg.position.set(x, topY + 0.75, z);
      mkBox(sg, 2.2, 1.9, 2.2, 0, 0, 0, getStdMat(0xfff5e6, 0.5), true);
      mkBox(sg, 1.4, 0.45, 1.4, 0, 1.1, 0, getStdMat(0xffd166, 0.4, 0xffd166, 0.6));
      const c = color || 0xff7eb3;
      mkBox(sg, length, 0.9, 1.1, 0, 0, 0, getStdMat(c, 0.4, c, 0.4), true);
      const endMat = getStdMat(0xfff5e6, 0.4, 0xffd166, 0.5);
      mkBox(sg, 0.6, 1.05, 1.25, -length / 2, 0, 0, endMat);
      mkBox(sg, 0.6, 1.05, 1.25, length / 2, 0, 0, endMat);
      chunk.group.add(sg);
      chunk.sweepers.push({
        x, y: topY + 0.75, z, halfLen: length / 2, halfThick: 0.58,
        hubRadius: 1.2, speed, angle: initAngle || 0, group: sg,
      });
    }

    function addPiston(chunk, x, topY, z, w, h, d, amp, speed, phase, color) {
      const c = color || 0xff9a76;
      const mesh = mkBox(chunk.group, w, h, d, x, topY + h / 2, z, getStdMat(c, 0.5, c, 0.25));
      chunk.pistons.push({ baseX: x, baseZ: z, x, y: topY + h / 2, z, w, h, d, axis: 'x', amp, speed, phase, vx: 0, vz: 0, mesh });
    }

    function addPinballBumper(chunk, x, topY, z, radius, color, power) {
      const r = radius || 1.75;
      const col = color || 0xff7eb3;
      const bg = new THREE.Group();
      bg.position.set(x, topY, z);
      mkBox(bg, r * 1.1, 1.1, r * 1.1, 0, 0.55, 0, getStdMat(0x2b1f3b, 0.6));
      const cap = mkBox(bg, r * 1.9, 1.1, r * 1.9, 0, 1.45, 0, getStdMat(col, 0.3, col, 0.6));
      cap.rotation.y = Math.PI / 4;
      mkBox(bg, r * 1.2, 0.35, r * 1.2, 0, 2.15, 0, getStdMat(0xfff5e6, 0.3, 0xffd166, 0.8));
      chunk.group.add(bg);
      chunk.bumpers.push({ x, y: topY + 1.0, z, radius: r, power: power || 26, popTimer: 0, group: bg });
    }

    function addWindZone(chunk, x, topY, z, w, d, dirSign, strength) {
      const forceX = dirSign * (strength || 22);
      const fg = new THREE.Group();
      fg.position.set(x - dirSign * (w / 2 + 4.0), topY + 3.0, z);
      mkBox(fg, 2.2, 5.2, Math.min(12, d * 0.45), 0, 0, 0, getStdMat(0x2d2244, 0.6));
      mkBox(fg, 0.4, 4.4, Math.min(10.8, d * 0.4), dirSign * 1.15, 0, 0, getStdMat(0x7ef2c8, 0.3, 0x7ef2c8, 0.8));
      const bladeGroup = new THREE.Group();
      bladeGroup.position.x = dirSign * 1.35;
      const bMat = getStdMat(0xfff5e6, 0.4);
      mkBox(bladeGroup, 0.3, 4.0, 0.8, 0, 0, 0, bMat);
      mkBox(bladeGroup, 0.3, 0.8, 4.0, 0, 0, 0, bMat);
      fg.add(bladeGroup);
      chunk.group.add(fg);

      const streakMat = getBasicMat(0xd8f6ff, 0.5);
      const streaks = [];
      for (let k = 0; k < 4; k++) {
        streaks.push(mkBox(chunk.group, 3.8, 0.16, 0.25, x + (k - 1.5) * 3, topY + 1.0 + (k % 2) * 1.2, z + (k - 1.5) * (d / 4), streakMat));
      }
      chunk.windZones.push({ x, y: topY, z, w, d, dirSign, forceX, bladeGroup, streaks });
    }

    function addLaserGate(chunk, x, topY, z, w, speed, phase, color) {
      const col = color || 0xff4d88;
      const postMat = getStdMat(0x2b1f3b, 0.6);
      mkBox(chunk.group, 0.9, 5.2, 0.9, x - w / 2 - 0.45, topY + 2.6, z, postMat);
      mkBox(chunk.group, 0.9, 5.2, 0.9, x + w / 2 + 0.45, topY + 2.6, z, postMat);
      const beam = mkBox(chunk.group, w, 2.0, 0.9, x, topY + 1.2, z, getStdMat(col, 0.2, col, 0.85));
      chunk.gates.push({
        x, baseY: topY + 2.5, y: topY + 1.2, z, w, h: 2.0, d: 0.9,
        amp: 2.3, speed: speed || 1.8, phase: phase || 0, mesh: beam,
      });
    }

    function addTurboRing(chunk, x, y, z, size, dirX, dirZ, power, lift) {
      const s = size || 6.5;
      const rg = new THREE.Group();
      rg.position.set(x, y, z);
      const mat = getStdMat(0xffd166, 0.25, 0xff9a76, 0.8);
      mkBox(rg, s, 0.55, 0.55, 0, s / 2, 0, mat);
      mkBox(rg, s, 0.55, 0.55, 0, -s / 2, 0, mat);
      mkBox(rg, 0.55, s, 0.55, -s / 2, 0, 0, mat);
      mkBox(rg, 0.55, s, 0.55, s / 2, 0, 0, mat);
      chunk.group.add(rg);
      chunk.rings.push({
        x, y, z, w: s, h: s, dirX: dirX || 0, dirZ: dirZ !== undefined ? dirZ : -1,
        power: power || 54, lift: lift || 6.5, cooldown: 0, group: rg,
      });
    }

    function addVoxelTree(group, x, y, z, leafColor, scale) {
      const s = scale || 1;
      const g = new THREE.Group();
      g.position.set(x, y, z);
      mkBox(g, 0.8 * s, 3.0 * s, 0.8 * s, 0, 1.5 * s, 0, getStdMat(0x6e4736, 0.9));
      const lm = getStdMat(leafColor || 0xffa6c9, 0.8);
      mkBox(g, 3.0 * s, 1.7 * s, 3.0 * s, 0, 3.5 * s, 0, lm);
      mkBox(g, 2.0 * s, 1.3 * s, 2.0 * s, 0.2 * s, 4.7 * s, -0.2 * s, lm);
      group.add(g);
    }

    function addFloatingIsland(group, x, y, z, w, d, leafColor) {
      const grassMat = new THREE.MeshStandardMaterial({ map: Tex.get('grass_lofi', 2, 2), roughness: 0.9 });
      const grass = new THREE.Mesh(new THREE.BoxGeometry(w, 1.0, d), grassMat);
      grass.position.set(x, y, z);
      group.add(grass);
      mkBox(group, w * 0.78, 2.0, d * 0.78, x, y - 1.5, z, getStdMat(0x5c4152, 0.95));
      addVoxelTree(group, x, y + 0.5, z, leafColor, 1.1);
    }

    function addCrystalPillar(group, x, y, z, accent) {
      const cg = new THREE.Group();
      cg.position.set(x, y, z);
      mkBox(cg, 3.6, 12, 3.6, 0, -4, 0, getStdMat(0x2d2244, 0.65));
      const cr = mkBox(cg, 2.2, 7.5, 2.2, 0, 5.5, 0, getStdMat(accent, 0.25, accent, 0.65));
      cr.rotation.y = Math.PI / 4;
      group.add(cg);
    }

    function addSkyLantern(group, x, y, z) {
      const lg = new THREE.Group();
      lg.position.set(x, y, z);
      mkBox(lg, 2.2, 3.2, 2.2, 0, 0, 0, getStdMat(0xffd166, 0.4, 0xff9a76, 0.75));
      mkBox(lg, 2.8, 0.5, 2.8, 0, 1.8, 0, getStdMat(0x2b1f3b, 0.7));
      group.add(lg);
    }

    function addToriiProp(group, x, y, z) {
      const tg = new THREE.Group();
      tg.position.set(x, y, z);
      const red = getStdMat(0xff6b7a, 0.65);
      const dark = getStdMat(0x2b1f3b, 0.7);
      mkBox(tg, 0.9, 7.5, 0.9, -3.2, 3.75, 0, red);
      mkBox(tg, 0.9, 7.5, 0.9, 3.2, 3.75, 0, red);
      mkBox(tg, 9.0, 0.9, 1.2, 0, 7.8, 0, dark);
      mkBox(tg, 7.2, 0.6, 0.8, 0, 6.2, 0, red);
      group.add(tg);
    }

    function addTurnSign(group, x, topY, z, yaw, color) {
      const g = new THREE.Group();
      g.position.set(x, topY, z);
      g.rotation.y = yaw || 0;
      mkBox(g, 0.32, 3.0, 0.32, 0, 1.5, 0, getStdMat(0x322940, 0.7));
      mkBox(g, 3.2, 1.4, 0.28, 0, 3.0, 0, getStdMat(0x2a1f36, 0.7));
      const c = color || 0xffd166;
      mkBox(g, 2.4, 0.42, 0.34, 0, 3.0, 0, getStdMat(c, 0.3, c, 0.75));
      group.add(g);
    }

    function addArch(group, x, topY, z, w, isFinish, cpRef) {
      const g = new THREE.Group();
      g.position.set(x, topY, z);
      const gateW = w + 1.4;
      const pillarMat = getStdMat(isFinish ? 0xffd166 : 0xfff5e6, 0.6);
      // Dedicated per-arch material so triggering one checkpoint turns ONLY its neon bar gold!
      const glowColor = isFinish ? 0xffd166 : (cpRef && cpRef.triggered ? 0xffd166 : 0x7ef2c8);
      const glowMat = new THREE.MeshStandardMaterial({ color: glowColor, emissive: glowColor, emissiveIntensity: 0.75, roughness: 0.25 });

      mkBox(g, 0.85, 6.2, 0.85, -gateW / 2, 3.1, 0, pillarMat);
      mkBox(g, 0.85, 6.2, 0.85, gateW / 2, 3.1, 0, pillarMat);
      mkBox(g, gateW + 1.4, 0.95, 1.05, 0, 6.3, 0, pillarMat);
      const neonStrip = mkBox(g, gateW - 0.2, 0.3, 0.3, 0, 5.65, 0, glowMat);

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

    function addCassetteArch(group, x, y, z, color) {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      const bm = getStdMat(color || 0x2d2244, 0.5);
      const sm = getStdMat(0xff9a76, 0.4, 0xff9a76, 0.5);
      const rm = getStdMat(0xfff5e6, 0.4, 0x7ef2c8, 0.55);
      mkBox(g, 2.2, 10, 2.2, -10, 5, 0, bm);
      mkBox(g, 2.2, 10, 2.2, 10, 5, 0, bm);
      mkBox(g, 24, 6.2, 2.2, 0, 11.5, 0, bm);
      mkBox(g, 19, 1.6, 2.4, 0, 13.0, 0, sm);
      mkBox(g, 2.6, 2.6, 2.5, -4.5, 10.2, 0, rm);
      mkBox(g, 2.6, 2.6, 2.5, 4.5, 10.2, 0, rm);
      group.add(g);
    }

    function addCassettePickup(chunk, idx, x, topY, z, idSuffix) {
      const pg = new THREE.Group();
      pg.position.set(x, topY + 1.35, z);
      mkBox(pg, 1.5, 0.95, 0.35, 0, 0, 0, getStdMat(0xffd166, 0.3, 0xff9a76, 0.65));
      mkBox(pg, 1.2, 0.3, 0.4, 0, 0.15, 0, getStdMat(0x2b1f3b, 0.5));
      const reelMat = getBasicMat(0x7ef2c8);
      mkBox(pg, 0.26, 0.26, 0.42, -0.32, -0.1, 0, reelMat);
      mkBox(pg, 0.26, 0.26, 0.42, 0.32, -0.1, 0, reelMat);
      chunk.group.add(pg);
      chunk.pickups.push({ id: `${idx}_${idSuffix}`, x, y: topY + 1.35, z, baseY: topY + 1.35, collected: false, mesh: pg });
    }

    function addFloatingVinyl(group, x, y, z, accent) {
      const vg = new THREE.Group();
      vg.position.set(x, y, z);
      mkBox(vg, 7.5, 7.5, 0.45, 0, 0, 0, getStdMat(0x1d1629, 0.4));
      mkBox(vg, 2.8, 2.8, 0.55, 0, 0, 0, getStdMat(accent, 0.3, accent, 0.55));
      mkBox(vg, 0.7, 0.7, 0.6, 0, 0, 0, getBasicMat(0xfff5e6));
      vg.rotation.y = 0.45;
      group.add(vg);
    }

    function addVendingMachine(group, x, y, z) {
      const vm = new THREE.Group();
      vm.position.set(x, y, z);
      mkBox(vm, 2.2, 3.6, 1.5, 0, 1.8, 0, getStdMat(0xfff0e6, 0.6));
      mkBox(vm, 1.7, 1.8, 0.12, 0, 2.25, 0.75, getStdMat(0x7ef2c8, 0.3, 0x7ef2c8, 0.8));
      mkBox(vm, 1.5, 0.55, 0.14, 0, 0.7, 0.75, getStdMat(0x2b2038, 0.7));
      group.add(vm);
    }

    return {
      unitBox, getStdMat, getBasicMat, mkBox, disposeGroup,
      addSweeper, addPiston, addPinballBumper, addWindZone, addLaserGate, addTurboRing,
      addVoxelTree, addFloatingIsland, addCrystalPillar, addSkyLantern, addToriiProp,
      addTurnSign, addArch, addCassetteArch, addCassettePickup, addFloatingVinyl, addVendingMachine,
    };
  }

  return { createFactory };
})();
