// Pooled, zero-allocation voxel particles: tire smoke, drift sparks, skidmarks, petals & confetti
window.DRIFT = window.DRIFT || {};

window.DRIFT.Particles = (function () {
  function createSystem(scene) {
    const cubeGeo = new THREE.BoxGeometry(1, 1, 1);

    // Helper: create a fixed-size pool of reusable voxel meshes (zero runtime allocations!)
    function makePool(count, transparent) {
      const pool = [];
      for (let i = 0; i < count; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: !!transparent, opacity: 1 });
        const mesh = new THREE.Mesh(cubeGeo, mat);
        mesh.visible = false;
        scene.add(mesh);
        pool.push({ mesh, mat, active: false, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, life: 0, maxLife: 1 });
      }
      return { items: pool, cursor: 0 };
    }

    const smokePool = makePool(80, true);
    const sparkPool = makePool(70, false);
    const confettiPool = makePool(65, false);

    function nextSlot(pool) {
      const slot = pool.items[pool.cursor];
      pool.cursor = (pool.cursor + 1) % pool.items.length;
      return slot;
    }

    // Pooled ground skidmarks
    const MAX_SKIDS = 220;
    const skidGeo = new THREE.PlaneGeometry(0.38, 0.85);
    skidGeo.rotateX(-Math.PI / 2);
    const skidMat = new THREE.MeshBasicMaterial({ color: 0x1b1424, transparent: true, opacity: 0.42, depthWrite: false });
    const skids = [];
    let skidCursor = 0;
    for (let i = 0; i < MAX_SKIDS; i++) {
      const m = new THREE.Mesh(skidGeo, skidMat);
      m.visible = false;
      scene.add(m);
      skids.push(m);
    }

    // Ambient lofi petals sharing just 4 cached materials (instead of 95!)
    const AMBIENT_COUNT = 80;
    const petalMats = [0xffb7d5, 0xffe4b5, 0xb8f3de, 0xd4c2ff].map(
      (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.72 })
    );
    const ambientMeshes = [];
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      const m = new THREE.Mesh(cubeGeo, petalMats[i & 3]);
      const s = 0.14 + Math.random() * 0.18;
      m.scale.set(s, s * 0.45, s);
      m.userData = {
        ox: (Math.random() - 0.5) * 90,
        oy: Math.random() * 34 - 4,
        oz: (Math.random() - 0.5) * 90,
        vy: -(0.7 + Math.random() * 1.1),
        phase: Math.random() * Math.PI * 2,
      };
      scene.add(m);
      ambientMeshes.push(m);
    }

    function spawnSmoke(x, y, z, colorHex) {
      const p = nextSlot(smokePool);
      p.active = true;
      p.mat.color.setHex(colorHex || 0xfff0e6);
      p.mat.opacity = 0.65;
      p.mesh.position.set(x, y, z);
      const s = 0.28 + Math.random() * 0.22;
      p.mesh.scale.set(s, s, s);
      p.mesh.visible = true;
      p.vx = (Math.random() - 0.5) * 1.6;
      p.vy = 1.2 + Math.random() * 1.2;
      p.vz = (Math.random() - 0.5) * 1.6;
      p.life = 0;
      p.maxLife = 0.55 + Math.random() * 0.25;
    }

    function spawnSpark(x, y, z, colorHex, vxBase, vzBase) {
      const p = nextSlot(sparkPool);
      p.active = true;
      p.mat.color.setHex(colorHex || 0xffd166);
      p.mesh.position.set(x, y, z);
      p.mesh.scale.set(0.16, 0.16, 0.16);
      p.mesh.visible = true;
      p.vx = (vxBase || 0) * 0.25 + (Math.random() - 0.5) * 6;
      p.vy = 2.5 + Math.random() * 4.5;
      p.vz = (vzBase || 0) * 0.25 + (Math.random() - 0.5) * 6;
      p.life = 0;
      p.maxLife = 0.35 + Math.random() * 0.2;
    }

    function addSkid(x, y, z, yaw) {
      const m = skids[skidCursor];
      skidCursor = (skidCursor + 1) % MAX_SKIDS;
      m.position.set(x, y + 0.04, z);
      m.rotation.y = yaw;
      m.visible = true;
    }

    function spawnConfettiBurst(cx, cy, cz) {
      const colors = [0xff9a76, 0xff7eb3, 0x7ef2c8, 0xffd166, 0xb99aff, 0xfff5e6];
      for (let i = 0; i < 65; i++) {
        const p = nextSlot(confettiPool);
        p.active = true;
        p.mat.color.setHex(colors[i % colors.length]);
        p.mesh.position.set(cx, cy + 1.5, cz);
        const s = 0.22 + Math.random() * 0.24;
        p.mesh.scale.set(s, s * 0.5, s);
        p.mesh.visible = true;
        const ang = Math.random() * Math.PI * 2;
        const spd = 4 + Math.random() * 14;
        p.vx = Math.cos(ang) * spd;
        p.vy = 8 + Math.random() * 12;
        p.vz = Math.sin(ang) * spd;
        p.rx = (Math.random() - 0.5) * 10;
        p.ry = (Math.random() - 0.5) * 10;
        p.life = 0;
        p.maxLife = 2.4 + Math.random() * 1.2;
      }
    }

    function update(dt, time, focusPos) {
      const smokes = smokePool.items;
      for (let i = 0; i < smokes.length; i++) {
        const p = smokes[i];
        if (!p.active) continue;
        p.life += dt;
        if (p.life >= p.maxLife) { p.active = false; p.mesh.visible = false; continue; }
        const t = p.life / p.maxLife;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        const sc = 0.35 + t * 0.85;
        p.mesh.scale.set(sc, sc, sc);
        p.mesh.rotation.y += dt * 2.5;
        p.mat.opacity = 0.62 * (1 - t);
      }

      const sparks = sparkPool.items;
      for (let i = 0; i < sparks.length; i++) {
        const p = sparks[i];
        if (!p.active) continue;
        p.life += dt;
        if (p.life >= p.maxLife) { p.active = false; p.mesh.visible = false; continue; }
        p.vy -= 16 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        const sc = 0.18 * (1 - p.life / p.maxLife);
        p.mesh.scale.set(sc, sc, sc);
      }

      const conf = confettiPool.items;
      for (let i = 0; i < conf.length; i++) {
        const p = conf[i];
        if (!p.active) continue;
        p.life += dt;
        if (p.life >= p.maxLife) { p.active = false; p.mesh.visible = false; continue; }
        p.vy -= 9.5 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.mesh.rotation.x += p.rx * dt;
        p.mesh.rotation.y += p.ry * dt;
      }

      for (let i = 0; i < ambientMeshes.length; i++) {
        const m = ambientMeshes[i];
        const u = m.userData;
        u.oy += u.vy * dt;
        if (u.oy < -8) u.oy = 26;
        m.position.set(
          focusPos.x + u.ox + Math.sin(time * 0.9 + u.phase) * 2.2,
          focusPos.y + u.oy,
          focusPos.z + u.oz + Math.cos(time * 0.7 + u.phase) * 2.2
        );
        m.rotation.x = time * 1.4 + u.phase;
        m.rotation.y = time * 0.9 + u.phase;
      }
    }

    function clearSkids() {
      for (let i = 0; i < skids.length; i++) skids[i].visible = false;
    }

    return { spawnSmoke, spawnSpark, addSkid, spawnConfettiBurst, update, clearSkids };
  }

  return { createSystem };
})();
