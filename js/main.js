// KUMO DRIFT — Lean Three.js Scene, Camera & Zero-GC 60fps Game Loop
// Consumes: Config, Textures, Audio, Cars, Particles, Props, Stages, Physics, Input, UI
(function () {
  const Cfg = window.DRIFT.Config;
  const container = document.getElementById('game-container');

  // ===== INITIALIZE SETTINGS & SAVE =====
  const isTouchInitial =
    ('ontouchstart' in window) ||
    (navigator.maxTouchPoints > 0) ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  const settings = Cfg.createDefaultSettings(isTouchInitial);
  const saved = Cfg.loadSave(settings);

  let savedHighestStage = saved.highestStage;
  let selectedCarId = saved.carId;
  let cassettesCollected = saved.cassettes;
  const clearedStages = saved.cleared;
  const collectedCassetteIds = new Set();

  let playing = false;
  let finished = false;
  let currentStageIdx = savedHighestStage;
  let totalDriftScore = 0;
  let fallCount = 0;
  let runSeconds = 0;

  function saveNow() {
    Cfg.writeSave({ settings, highestStage: savedHighestStage, carId: selectedCarId, cleared: clearedStages, cassettes: cassettesCollected });
  }

  // ===== THREE.JS SCENE & LIGHTING =====
  const scene = new THREE.Scene();
  const initialTheme = Cfg.THEMES[0];
  scene.background = new THREE.Color(initialTheme.sky);
  scene.fog = new THREE.FogExp2(initialTheme.fog, 0.0052);

  const camera = new THREE.PerspectiveCamera(64, window.innerWidth / window.innerHeight, 0.2, 480);
  const renderer = new THREE.WebGLRenderer({ antialias: settings.graphics !== 'low', powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const hemiLight = new THREE.HemisphereLight(initialTheme.hemiSky, initialTheme.hemiGround, 0.92);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(initialTheme.sunColor, initialTheme.sunIntensity);
  sunLight.position.set(45, 75, 35);
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 200;
  sunLight.shadow.camera.left = -62;
  sunLight.shadow.camera.right = 62;
  sunLight.shadow.camera.top = 62;
  sunLight.shadow.camera.bottom = -62;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const sunOrb = new THREE.Mesh(
    new THREE.BoxGeometry(26, 26, 4),
    new THREE.MeshBasicMaterial({ color: 0xffe9b5, fog: false })
  );
  scene.add(sunOrb);

  function applyGraphics() {
    const q = settings.graphics;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, q === 'high' ? 2 : q === 'medium' ? 1.5 : 1.0));
    const shadowsOn = q !== 'low';
    renderer.shadowMap.enabled = shadowsOn;
    sunLight.castShadow = shadowsOn;
    const sz = q === 'high' ? 1024 : 512;
    if (sunLight.shadow.mapSize.width !== sz) {
      sunLight.shadow.mapSize.width = sz;
      sunLight.shadow.mapSize.height = sz;
      if (sunLight.shadow.map) { sunLight.shadow.map.dispose(); sunLight.shadow.map = null; }
    }
  }
  applyGraphics();

  // ===== WORLD, PARTICLES, AUDIO, CAR & PHYSICS =====
  const world = window.DRIFT.Stages.buildWorld(scene);
  const particles = window.DRIFT.Particles.createSystem(scene);
  const audio = window.DRIFT.Audio;
  const physics = window.DRIFT.Physics.createController(world, particles, audio);

  audio.setMusicVolume(settings.musicVol / 100);
  audio.setSfxVolume(settings.sfxVol / 100);
  physics.state.steerSensitivity = settings.steerSens / 100;

  let carVisual = window.DRIFT.Cars.buildCar(selectedCarId);
  audio.setCarSoundProfile(carVisual.spec.sound);
  scene.add(carVisual.group);

  const camPos = new THREE.Vector3(0, 6, 12);
  const camLook = new THREE.Vector3(0, 1, -4);

  function snapCameraToCar() {
    const st = physics.state;
    const mode = Cfg.CAM_MODES[settings.camera] || Cfg.CAM_MODES[0];
    const fwdX = -Math.sin(st.yaw), fwdZ = -Math.cos(st.yaw);
    camPos.set(st.x - fwdX * mode.dist, st.y + mode.height, st.z - fwdZ * mode.dist);
    camLook.set(st.x + fwdX * mode.lookAhead, st.y + 1.4, st.z + fwdZ * mode.lookAhead);
    camera.position.copy(camPos);
    camera.lookAt(camLook);
  }

  // ===== INPUT & UI MANAGERS =====
  let ui = null;
  const inputMgr = window.DRIFT.Input.createManager({
    settings,
    onUnlockAudio: () => { try { audio.init(); } catch (_) {} },
    onHotkey: (code, e) => {
      if (code === 'space_prevent') { if (playing) e.preventDefault(); return; }
      if (!playing) return;
      if (code === 'KeyR') respawn(false);
      else if (code === 'KeyC') {
        settings.camera = (settings.camera + 1) % Cfg.CAM_MODES.length;
        ui.syncSettingsUI();
        saveNow();
        ui.showToast('CAMERA', Cfg.CAM_MODES[settings.camera].name);
      }
      else if (code === 'KeyM') ui.el.btnMusic.click();
      else if (code === 'KeyN') ui.el.btnTrack.click();
      else if (code === 'BracketLeft' && currentStageIdx > 0) warpToStage(currentStageIdx - 1);
      else if (code === 'BracketRight' && currentStageIdx < savedHighestStage) warpToStage(currentStageIdx + 1);
      else if (code === 'Escape') ui.toggleEscapeSettings();
    },
  });

  function swapCar(carId) {
    selectedCarId = carId;
    scene.remove(carVisual.group);
    carVisual = window.DRIFT.Cars.buildCar(carId);
    audio.setCarSoundProfile(carVisual.spec.sound);
    scene.add(carVisual.group);
    saveNow();
    ui.renderCarPickers();
    ui.showToast('RIDE SWAPPED', `${carVisual.spec.name} • ${carVisual.spec.tagline.split('•')[1] || ''}`);
  }

  function startPlayingAt(idx) {
    inputMgr.clearInputs();
    ui.setPlayingVisible(true);
    playing = true;
    warpToStage(idx);
  }

  function warpToStage(idx) {
    inputMgr.clearInputs();
    currentStageIdx = Math.max(0, Math.min(savedHighestStage, idx));
    world.ensureWindow(currentStageIdx);
    const cp = world.checkpoints[currentStageIdx];
    world.resetCrumbleTiles();
    particles.clearSkids();
    physics.resetTo(cp.x, cp.y, cp.z + 3.0, cp.yaw);
    snapCameraToCar();
    ui.updateStageHUD();
    const meta = window.DRIFT.Stages.STAGE_META[currentStageIdx];
    ui.showToast(`STAGE ${meta.num} / ${world.TOTAL_STAGES}`, meta.name);
  }

  function respawn(countedAsFall) {
    inputMgr.clearInputs();
    world.ensureWindow(currentStageIdx);
    const cp = world.checkpoints[currentStageIdx];
    world.resetCrumbleTiles();
    physics.resetTo(cp.x, cp.y, cp.z + 3.0, cp.yaw);
    snapCameraToCar();
    if (countedAsFall) {
      fallCount++;
      ui.updateCounters(undefined, fallCount);
      audio.playFall();
    }
  }

  function returnToTitle() {
    inputMgr.clearInputs();
    ui.setPlayingVisible(false);
    playing = false;
    ui.updatePlayButtonText();
  }

  function resetProgress() {
    savedHighestStage = 0; currentStageIdx = 0; clearedStages.clear(); collectedCassetteIds.clear();
    cassettesCollected = 0; totalDriftScore = 0; fallCount = 0; runSeconds = 0;
    ui.updateCounters(0, 0, 0);
    saveNow();
    ui.updatePlayButtonText();
    if (playing) warpToStage(0);
    ui.showToast('PROGRESS RESET', 'Stage 2–300 locked • Back to Stage 1');
  }

  function replayFromStart() {
    finished = false; runSeconds = 0; fallCount = 0; totalDriftScore = 0;
    ui.updateCounters(0, 0);
    warpToStage(0);
  }

  ui = window.DRIFT.UI.createManager({
    world, audio, physics, settings, inputMgr,
    getState: () => ({ currentStageIdx, savedHighestStage, selectedCarId, cassettesCollected, clearedStages }),
    save: saveNow, applyGraphics, swapCar, startPlayingAt, warpToStage, respawn, returnToTitle, resetProgress, replayFromStart,
  });

  function handleResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener('resize', handleResize);
  window.addEventListener('orientationchange', () => { inputMgr.clearInputs(); setTimeout(handleResize, 120); });

  // ===== ZERO-GC 60FPS MAIN LOOP =====
  const curSky = new THREE.Color(initialTheme.sky);
  const curFog = new THREE.Color(initialTheme.fog);
  const curHemiSky = new THREE.Color(initialTheme.hemiSky);
  const curHemiGround = new THREE.Color(initialTheme.hemiGround);
  const curSunCol = new THREE.Color(initialTheme.sunColor);
  const tmpColor = new THREE.Color();
  const focusPos = { x: 0, y: 0, z: 0 };

  let lastTime = performance.now();
  let elapsed = 0;

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    elapsed += dt;

    const st = physics.state;
    focusPos.x = st.x; focusPos.y = st.y; focusPos.z = st.z;
    const paused = playing && ui.isAnyModalOpen();
    if (!paused) world.update(dt, elapsed, focusPos);

    if (playing && !paused) {
      if (!finished) runSeconds += dt;

      physics.update(dt, inputMgr.input, {
        onDriftBanked: (pts) => {
          totalDriftScore += pts;
          ui.updateCounters(totalDriftScore);
        },
      });

      // Checkpoints & Stage 300 Finish
      const checkEnd = Math.min(world.checkpoints.length - 1, currentStageIdx + 4);
      for (let i = Math.max(0, currentStageIdx); i <= checkEnd; i++) {
        const cp = world.checkpoints[i];
        if (Math.hypot(st.x - cp.x, st.z - cp.z) < cp.radius && Math.abs(st.y - cp.y) < 5.0) {
          if (cp.isFinish && !finished) {
            finished = true;
            clearedStages.add(world.TOTAL_STAGES - 1);
            savedHighestStage = world.TOTAL_STAGES - 1;
            saveNow();
            audio.playCheckpoint();
            particles.spawnConfettiBurst(cp.x, cp.y, cp.z);
            ui.showVictory(runSeconds, totalDriftScore, fallCount);
          } else if (!cp.isFinish && cp.stageIndex > currentStageIdx) {
            for (let k = currentStageIdx; k < cp.stageIndex; k++) clearedStages.add(k);
            currentStageIdx = cp.stageIndex;
            if (currentStageIdx > savedHighestStage) savedHighestStage = currentStageIdx;
            cp.triggered = true;
            if (cp.neonStrip) { cp.neonStrip.material.color.setHex(0xffd166); cp.neonStrip.material.emissive.setHex(0xffd166); }
            world.ensureWindow(currentStageIdx);
            saveNow();
            audio.playCheckpoint();
            ui.updateStageHUD();
            const meta = window.DRIFT.Stages.STAGE_META[currentStageIdx];
            ui.showToast(`STAGE ${meta.num} UNLOCKED! 🔓`, meta.name);
          }
        }
      }

      // Golden Lofi Cassettes
      for (let i = 0; i < world.pickups.length; i++) {
        const pk = world.pickups[i];
        if (pk.collected) continue;
        if (collectedCassetteIds.has(pk.id)) { pk.collected = true; pk.mesh.visible = false; continue; }
        const dx = st.x - pk.x, dy = (st.y + 1.0) - pk.y, dz = st.z - pk.z;
        if (dx * dx + dy * dy + dz * dz < 7.5) {
          pk.collected = true; pk.mesh.visible = false;
          collectedCassetteIds.add(pk.id);
          cassettesCollected++;
          totalDriftScore += 250;
          st.driftCharge = Math.min(3.0, st.driftCharge + 0.75);
          ui.updateCounters(totalDriftScore, undefined, cassettesCollected);
          saveNow();
          audio.playPickup();
          particles.spawnSpark(pk.x, pk.y, pk.z, 0xffd166, st.vx, st.vz);
          particles.spawnSpark(pk.x, pk.y, pk.z, 0x7ef2c8, -st.vx, -st.vz);
          const unlockedTape = audio.getTrackForCassetteMilestone(cassettesCollected);
          if (unlockedTape) ui.showToast('NEW RADIO TAPE UNLOCKED! 📼', `🎵 ${unlockedTape.name} (Press N / ⏭)`);
        }
      }

      if (st.y < world.checkpoints[currentStageIdx].y - 20) respawn(true);
      ui.updateFrameHUD(st, runSeconds);
    }

    // Sync car 3D visuals
    carVisual.group.position.set(st.x, st.y, st.z);
    carVisual.group.rotation.y = st.yaw + (st.isDrifting ? st.steerVisual * 0.22 : 0);
    carVisual.bodyGroup.rotation.z = st.rollVisual;
    carVisual.bodyGroup.rotation.x = st.pitchVisual;
    for (let i = 0; i < carVisual.wheels.length; i++) carVisual.wheels[i].rotation.x = -st.wheelSpin;
    for (let i = 0; i < carVisual.frontWheelPivots.length; i++) carVisual.frontWheelPivots[i].rotation.y = st.steerVisual;
    carVisual.brakeMat.emissiveIntensity = (inputMgr.input.backward || st.isDrifting) ? 1.8 : 0.45;

    // Smooth Sky Theme Interpolation
    const targetTheme = Cfg.THEMES[window.DRIFT.Stages.STAGE_META[currentStageIdx].themeIdx];
    const lerpRate = Math.min(1, dt * 1.4);
    curSky.lerp(tmpColor.setHex(targetTheme.sky), lerpRate);
    curFog.lerp(tmpColor.setHex(targetTheme.fog), lerpRate);
    curHemiSky.lerp(tmpColor.setHex(targetTheme.hemiSky), lerpRate);
    curHemiGround.lerp(tmpColor.setHex(targetTheme.hemiGround), lerpRate);
    curSunCol.lerp(tmpColor.setHex(targetTheme.sunColor), lerpRate);

    scene.background.copy(curSky);
    scene.fog.color.copy(curFog);
    hemiLight.color.copy(curHemiSky);
    hemiLight.groundColor.copy(curHemiGround);
    sunLight.color.copy(curSunCol);
    sunLight.intensity += (targetTheme.sunIntensity - sunLight.intensity) * lerpRate;
    sunOrb.material.color.copy(curSunCol);

    sunLight.position.set(st.x + 38, st.y + 62, st.z + 28);
    sunLight.target.position.set(st.x, st.y, st.z - 12);
    sunOrb.position.set(st.x + 48, st.y + 52, st.z - 210);
    sunOrb.lookAt(camera.position);

    if (!playing) {
      const ang = elapsed * 0.35;
      camera.position.set(st.x + Math.sin(ang) * 14, st.y + 6.5, st.z + Math.cos(ang) * 14 - 2);
      camera.lookAt(st.x, st.y + 1.4, st.z - 4);
    } else {
      const mode = Cfg.CAM_MODES[settings.camera] || Cfg.CAM_MODES[0];
      const fwdX = -Math.sin(st.yaw), fwdZ = -Math.cos(st.yaw);
      const posRate = Math.min(1, dt * 6.5);
      camPos.x += (st.x - fwdX * mode.dist - camPos.x) * posRate;
      camPos.y += (st.y + mode.height - camPos.y) * Math.min(1, dt * 5.0);
      camPos.z += (st.z - fwdZ * mode.dist - camPos.z) * posRate;
      camera.position.copy(camPos);

      const lookRate = Math.min(1, dt * 9.0);
      camLook.x += (st.x + fwdX * mode.lookAhead - camLook.x) * lookRate;
      camLook.y += (st.y + 1.4 - camLook.y) * lookRate;
      camLook.z += (st.z + fwdZ * mode.lookAhead - camLook.z) * lookRate;
      camera.lookAt(camLook);

      const targetFov = st.boostTimer > 0 ? 74 : 64 + Math.min(5, st.speed * 0.12);
      const newFov = camera.fov + (targetFov - camera.fov) * Math.min(1, dt * 7);
      if (Math.abs(newFov - camera.fov) > 0.015) { camera.fov = newFov; camera.updateProjectionMatrix(); }
    }

    particles.update(dt, elapsed, focusPos);
    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
})();
