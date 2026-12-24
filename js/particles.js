// Voxel tire smoke, drift sparks, blocky skidmarks, ambient petals & confetti
window.DRIFT = window.DRIFT || {};

window.DRIFT.Particles = (function () {
  function createSystem(scene) {
    const smokeList = [];
    const sparkList = [];
    const confettiList = [];

    const cubeGeo = new THREE.BoxGeometry(1, 1, 1);

    // Pooled skidmarks on ground
    const MAX_SKIDS = 240;
    const skidGeo = new THREE.PlaneGeometry(0.38, 0.85);
    skidGeo.rotateX(-Math.PI / 2);
    const skidMat = new THREE.MeshBasicMaterial({
      color: 0x1b1424,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const skids = [];
    let skidCursor = 0;
    for (let i = 0; i < MAX_SKIDS; i++) {
      const m = new THREE.Mesh(skidGeo, skidMat);
      m.visible = false;
      scene.add(m);
      skids.push(m);
    }

    // Ambient lofi floating sakura petals / glowing motes
    const AMBIENT_COUNT = 95;
    const ambientMeshes = [];
    const petalColors = [0xffb7d5, 0xffe4b5, 0xb8f3de, 0xd4c2ff];
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: petalColors[i % petalColors.length],
        transparent: true,
        opacity: 0.72,
      });
      const m = new THREE.Mesh(cubeGeo, mat);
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
      if (smokeList.length > 90) return;
      const mat = new THREE.MeshBasicMaterial({
        color: colorHex || 0xfff0e6,
        transparent: true,
        opacity: 0.65,
      });
      const m = new THREE.Mesh(cubeGeo, mat);
      m.position.set(x, y, z);
      const s = 0.28 + Math.random() * 0.22;
      m.scale.set(s, s, s);
      scene.add(m);
      smokeList.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 1.6,
        vy: 1.2 + Math.random() * 1.2,
        vz: (Math.random() - 0.5) * 1.6,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.25,
      });
    }

    function spawnSpark(x, y, z, colorHex, vxBase, vzBase) {
      if (sparkList.length > 80) return;
      const mat = new THREE.MeshBasicMaterial({ color: colorHex || 0xffd166 });
      const m = new THREE.Mesh(cubeGeo, mat);
      m.position.set(x, y, z);
      m.scale.set(0.16, 0.16, 0.16);
      scene.add(m);
      sparkList.push({
        mesh: m,
        vx: (vxBase || 0) * 0.25 + (Math.random() - 0.5) * 6,
        vy: 2.5 + Math.random() * 4.5,
        vz: (vzBase || 0) * 0.25 + (Math.random() - 0.5) * 6,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.2,
      });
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
        const mat = new THREE.MeshBasicMaterial({ color: colors[i % colors.length] });
        const m = new THREE.Mesh(cubeGeo, mat);
        m.position.set(cx, cy + 1.5, cz);
        const s = 0.22 + Math.random() * 0.24;
        m.scale.set(s, s * 0.5, s);
        scene.add(m);
        const ang = Math.random() * Math.PI * 2;
        const spd = 4 + Math.random() * 14;
        confettiList.push({
          mesh: m,
          vx: Math.cos(ang) * spd,
          vy: 8 + Math.random() * 12,
          vz: Math.sin(ang) * spd,
          rx: (Math.random() - 0.5) * 10,
          ry: (Math.random() - 0.5) * 10,
          life: 0,
          maxLife: 2.4 + Math.random() * 1.2,
        });
      }
    }

    function update(dt, time, focusPos) {
      // Smoke
      for (let i = smokeList.length - 1; i >= 0; i--) {
        const p = smokeList[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          scene.remove(p.mesh);
          p.mesh.material.dispose();
          smokeList.splice(i, 1);
          continue;
        }
        const t = p.life / p.maxLife;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        const sc = 0.35 + t * 0.85;
        p.mesh.scale.set(sc, sc, sc);
        p.mesh.rotation.y += dt * 2.5;
        p.mesh.material.opacity = 0.62 * (1 - t);
      }

      // Sparks
      for (let i = sparkList.length - 1; i >= 0; i--) {
        const p = sparkList[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          scene.remove(p.mesh);
          p.mesh.material.dispose();
          sparkList.splice(i, 1);
          continue;
        }
        p.vy -= 16 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        const sc = 0.18 * (1 - p.life / p.maxLife);
        p.mesh.scale.set(sc, sc, sc);
      }

      // Confetti
      for (let i = confettiList.length - 1; i >= 0; i--) {
        const p = confettiList[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          scene.remove(p.mesh);
          p.mesh.material.dispose();
          confettiList.splice(i, 1);
          continue;
        }
        p.vy -= 9.5 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.mesh.rotation.x += p.rx * dt;
        p.mesh.rotation.y += p.ry * dt;
      }

      // Ambient petals floating smoothly around the player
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

    return {
      spawnSmoke,
      spawnSpark,
      addSkid,
      spawnConfettiBurst,
      update,
      clearSkids,
    };
  }

  return { createSystem };
})();
