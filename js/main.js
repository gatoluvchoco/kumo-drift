// Main Scene, 100-Stage Streaming, Universal Touch/Keyboard Controls, Settings & Saves
(function () {
  const container = document.getElementById('game-container');
  const SAVE_KEY = 'lofi_drift_obby_v2';

  // ===== SETTINGS & PERSISTENT SAVE =====
  let isTouchDevice =
    ('ontouchstart' in window) ||
    (navigator.maxTouchPoints > 0) ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  const settings = {
    musicVol: 72,
    sfxVol: 60,
    steerSens: 100,
    graphics: isTouchDevice ? 'medium' : 'high',
    camera: 0,
    touch: 'auto', // 'auto' | 'on' | 'off'
    btnScale: 100, // 70..140 (%)
    pedalScale: 100, // 70..140 (%)
  };

  let savedHighestStage = 0; // maxUnlockedStage: 0 = only Stage 1 unlocked!
  let selectedCarId = 'tofu86';
  let cassettesCollected = 0;
  const collectedCassetteIds = new Set();
  const clearedStages = new Set();

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data.settings) Object.assign(settings, data.settings);
      if (typeof data.highestStage === 'number') savedHighestStage = Math.max(0, Math.min(299, data.highestStage));
      if (data.carId) selectedCarId = data.carId;
      if (Array.isArray(data.cleared)) data.cleared.forEach((n) => clearedStages.add(n));
      if (typeof data.cassettes === 'number') cassettesCollected = data.cassettes;
    } catch (e) {}
  }

  function writeSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        settings,
        highestStage: savedHighestStage,
        carId: selectedCarId,
        cleared: Array.from(clearedStages),
        cassettes: cassettesCollected,
      }));
    } catch (e) {}
  }

  loadSave();

  // ===== THREE.JS SETUP =====
  const scene = new THREE.Scene();
  const initialTheme = window.DRIFT.Stages.THEMES[0];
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
  const d = 62;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const sunOrb = new THREE.Mesh(
    new THREE.BoxGeometry(26, 26, 4),
    new THREE.MeshBasicMaterial({ color: 0xffe9b5, fog: false })
  );
  scene.add(sunOrb);

  function applyGraphicsQuality() {
    const q = settings.graphics;
    const maxDpr = q === 'high' ? 2 : q === 'medium' ? 1.5 : 1.0;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    const shadowsOn = q !== 'low';
    renderer.shadowMap.enabled = shadowsOn;
    sunLight.castShadow = shadowsOn;
    const sz = q === 'high' ? 1024 : 512;
    if (sunLight.shadow.mapSize.width !== sz) {
      sunLight.shadow.mapSize.width = sz;
      sunLight.shadow.mapSize.height = sz;
      if (sunLight.shadow.map) {
        sunLight.shadow.map.dispose();
        sunLight.shadow.map = null;
      }
    }
  }
  applyGraphicsQuality();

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

  function swapCar(carId) {
    selectedCarId = carId;
    scene.remove(carVisual.group);
    carVisual = window.DRIFT.Cars.buildCar(carId);
    audio.setCarSoundProfile(carVisual.spec.sound);
    scene.add(carVisual.group);
    writeSave();
    renderCarPickers();
    showToast('RIDE SWAPPED', `${carVisual.spec.name} • ${carVisual.spec.tagline.split('•')[1] || ''}`);
  }

  // ===== GAME STATE =====
  let playing = false;
  let finished = false;
  let currentStageIdx = savedHighestStage;
  let activeZoneTab = Math.floor(currentStageIdx / 20);
  let totalDriftScore = 0;
  let fallCount = 0;
  let runSeconds = 0;

  const CAM_MODES = [
    { name: 'CHASE', dist: 11.5, height: 5.4, lookAhead: 5.0 },
    { name: 'OBBY FAR', dist: 17.5, height: 10.5, lookAhead: 7.5 },
    { name: 'LOW DRIFT', dist: 8.2, height: 3.1, lookAhead: 6.0 },
  ];

  const curSky = new THREE.Color(initialTheme.sky);
  const curFog = new THREE.Color(initialTheme.fog);
  const curHemiSky = new THREE.Color(initialTheme.hemiSky);
  const curHemiGround = new THREE.Color(initialTheme.hemiGround);
  const curSunCol = new THREE.Color(initialTheme.sunColor);

  const input = { forward: false, backward: false, left: false, right: false, drift: false };
  const keyboardInput = { forward: false, backward: false, left: false, right: false, drift: false };
  const touchBindings = new Map();
  const pointerBindings = new Map();
  const touchPadMap = new Map();
  const camPos = new THREE.Vector3(0, 6, 12);
  const camLook = new THREE.Vector3(0, 1, -4);

  // ===== UI ELEMENTS =====
  const titleOverlay = document.getElementById('title-overlay');
  const hud = document.getElementById('hud');
  const victoryOverlay = document.getElementById('victory-overlay');
  const stageModal = document.getElementById('stage-modal');
  const garageModal = document.getElementById('garage-modal');
  const settingsModal = document.getElementById('settings-modal');
  const touchControlsEl = document.getElementById('touch-controls');

  const btnPlay = document.getElementById('btn-play');
  const btnPlayLabel = document.getElementById('btn-play-label');
  const btnMenuGarage = document.getElementById('btn-menu-garage');
  const btnMenuStages = document.getElementById('btn-menu-stages');
  const btnMenuSettings = document.getElementById('btn-menu-settings');

  const hudStageNum = document.getElementById('hud-stage-num');
  const hudThemeTag = document.getElementById('hud-theme-tag');
  const hudStageName = document.getElementById('hud-stage-name');
  const hudProgressFill = document.getElementById('hud-progress-fill');
  const hudTimer = document.getElementById('hud-timer');
  const hudCassettes = document.getElementById('hud-cassettes');
  const hudTotalScore = document.getElementById('hud-total-score');
  const hudFalls = document.getElementById('hud-falls');
  const hudSpeed = document.getElementById('hud-speed');
  const hudBoostFill = document.getElementById('hud-boost-fill');
  const hudBoostTier = document.getElementById('hud-boost-tier');
  const boostFxEl = document.getElementById('boost-fx');
  const touchDriftBtn = document.getElementById('touch-drift-btn');
  const stageUnlockSubtitle = document.getElementById('stage-unlock-subtitle');
  if (hudCassettes) hudCassettes.textContent = cassettesCollected;
  const driftPopup = document.getElementById('drift-popup');
  const driftTierLabel = document.getElementById('drift-tier-label');
  const driftPointsEl = document.getElementById('drift-points');
  const stageToast = document.getElementById('stage-toast');
  const toastKicker = document.getElementById('toast-kicker');
  const toastTitle = document.getElementById('toast-title');
  const hintBanner = document.getElementById('hint-banner');

  const btnMusic = document.getElementById('btn-music');
  const btnTrack = document.getElementById('btn-track');
  const btnStages = document.getElementById('btn-stages');
  const btnGarage = document.getElementById('btn-garage');
  const btnSettings = document.getElementById('btn-settings');
  const btnRespawn = document.getElementById('btn-respawn');
  const btnPrevStage = document.getElementById('btn-prev-stage');
  const btnNextStage = document.getElementById('btn-next-stage');
  const btnJumpLatest = document.getElementById('btn-jump-latest');
  const btnCloseStages = document.getElementById('btn-close-stages');
  const btnCloseGarage = document.getElementById('btn-close-garage');
  const btnCloseSettings = document.getElementById('btn-close-settings');
  const btnBackTitle = document.getElementById('btn-back-title');
  const btnResetSave = document.getElementById('btn-reset-save');
  const btnReplay = document.getElementById('btn-replay');
  const btnFreeExplore = document.getElementById('btn-free-explore');

  let toastTimeout = null;
  function showToast(kicker, title) {
    toastKicker.textContent = kicker;
    toastTitle.textContent = title;
    stageToast.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => stageToast.classList.add('hidden'), 2400);
  }

  function formatTime(sec) {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${rem < 10 ? '0' : ''}${rem.toFixed(1)}`;
  }

  function applyControlScales() {
    const b = Math.max(70, Math.min(140, Number(settings.btnScale) || 100));
    const p = Math.max(70, Math.min(140, Number(settings.pedalScale) || 100));
    settings.btnScale = b;
    settings.pedalScale = p;
    document.documentElement.style.setProperty('--btn-scale', (b / 100).toFixed(2));
    document.documentElement.style.setProperty('--pedal-scale', (p / 100).toFixed(2));
  }
  applyControlScales();

  function updateTouchVisibility() {
    const show = settings.touch === 'on' || (settings.touch === 'auto' && isTouchDevice);
    touchControlsEl.classList.toggle('hidden', !show);
    document.body.classList.toggle('touch-active', show);
  }
  updateTouchVisibility();

  function updatePlayButtonText() {
    btnPlayLabel.textContent = savedHighestStage > 0
      ? `CONTINUE STAGE ${savedHighestStage + 1}`
      : 'PLAY STAGE 1';
  }
  updatePlayButtonText();

  function updateStageHUD() {
    const meta = window.DRIFT.Stages.STAGE_META[currentStageIdx];
    const theme = window.DRIFT.Stages.THEMES[meta.themeIdx];
    hudStageNum.textContent = `STAGE ${meta.num} / ${world.TOTAL_STAGES}`;
    hudThemeTag.textContent = meta.diffTier ? `${theme.name} • ${meta.diffTier}` : theme.name;
    hudStageName.textContent = meta.name;
    hudProgressFill.style.width = `${((currentStageIdx + 1) / world.TOTAL_STAGES) * 100}%`;
    hintBanner.textContent = meta.hint;
    hintBanner.classList.remove('hidden');
    if (btnPrevStage) btnPrevStage.disabled = currentStageIdx <= 0;
    if (btnNextStage) btnNextStage.disabled = currentStageIdx >= savedHighestStage;
  }

  function renderCarPickers() {
    const grid = document.getElementById('garage-car-grid');
    if (!grid) return;
    grid.innerHTML = '';
    window.DRIFT.Cars.CATALOG.forEach((car) => {
      const btn = document.createElement('button');
      btn.className = 'car-option' + (car.id === selectedCarId ? ' selected' : '');
      btn.innerHTML = `
        <div class="car-swatch" style="background:${car.swatch}"></div>
        <div class="car-meta">
          <strong>${car.name}</strong>
          <small>${car.tagline}</small>
        </div>
      `;
      btn.addEventListener('click', () => {
        audio.init();
        swapCar(car.id);
        garageModal.classList.add('hidden');
      });
      grid.appendChild(btn);
    });
  }

  function renderStageModal() {
    const tabsEl = document.getElementById('zone-tabs');
    const gridEl = document.getElementById('stage-grid');
    if (stageUnlockSubtitle) {
      stageUnlockSubtitle.textContent = `Unlocked: ${savedHighestStage + 1} / ${world.TOTAL_STAGES} Stages — Clear each stage to unlock the next!`;
    }
    tabsEl.innerHTML = '';
    for (let z = 0; z < 15; z++) {
      const tBtn = document.createElement('button');
      tBtn.className = 'zone-tab' + (z === activeZoneTab ? ' active' : '');
      tBtn.textContent = `${z * 20 + 1}-${(z + 1) * 20}`;
      tBtn.addEventListener('click', () => {
        activeZoneTab = z;
        renderStageModal();
      });
      tabsEl.appendChild(tBtn);
    }

    gridEl.innerHTML = '';
    const startIdx = activeZoneTab * 20;
    const endIdx = Math.min(world.TOTAL_STAGES, startIdx + 20);
    for (let idx = startIdx; idx < endIdx; idx++) {
      const m = window.DRIFT.Stages.STAGE_META[idx];
      const theme = window.DRIFT.Stages.THEMES[m.themeIdx];
      const isLocked = idx > savedHighestStage;
      const tile = document.createElement('button');
      tile.className =
        'stage-tile' +
        (idx === currentStageIdx ? ' current' : '') +
        (clearedStages.has(idx) ? ' cleared' : '') +
        (isLocked ? ' locked' : '');
      tile.innerHTML = `
        <div class="st-num">STAGE ${m.num}</div>
        <div class="st-name">${isLocked ? 'Locked Stage' : m.name}</div>
        <div class="st-theme">${theme.name}</div>
      `;
      tile.addEventListener('click', () => {
        if (isLocked) {
          showToast('STAGE LOCKED 🔒', `Clear Stage ${idx} to unlock Stage ${m.num}!`);
          return;
        }
        audio.init();
        startPlayingAt(idx);
        stageModal.classList.add('hidden');
      });
      gridEl.appendChild(tile);
    }
  }

  function syncTouchInput() {
    const activeTouchKeys = new Set(touchBindings.values());
    const activePointerKeys = new Set(pointerBindings.values());
    const keys = ['forward', 'backward', 'left', 'right', 'drift'];
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const padPressed = activeTouchKeys.has(k) || activePointerKeys.has(k);
      input[k] = keyboardInput[k] || padPressed;
      const el = touchPadMap.get(k);
      if (el) el.classList.toggle('pressed', padPressed);
    }
  }

  function clearInputs() {
    touchBindings.clear();
    pointerBindings.clear();
    keyboardInput.forward = false;
    keyboardInput.backward = false;
    keyboardInput.left = false;
    keyboardInput.right = false;
    keyboardInput.drift = false;
    syncTouchInput();
  }

  function isAnyModalOpen() {
    return (
      !stageModal.classList.contains('hidden') ||
      !garageModal.classList.contains('hidden') ||
      !settingsModal.classList.contains('hidden') ||
      !victoryOverlay.classList.contains('hidden')
    );
  }

  function snapCameraToCar() {
    const st = physics.state;
    const mode = CAM_MODES[settings.camera] || CAM_MODES[0];
    const fwdX = -Math.sin(st.yaw);
    const fwdZ = -Math.cos(st.yaw);
    camPos.set(st.x - fwdX * mode.dist, st.y + mode.height, st.z - fwdZ * mode.dist);
    camLook.set(st.x + fwdX * mode.lookAhead, st.y + 1.4, st.z + fwdZ * mode.lookAhead);
    camera.position.copy(camPos);
    camera.lookAt(camLook);
  }

  function startPlayingAt(idx) {
    clearInputs();
    titleOverlay.classList.add('hidden');
    hud.classList.remove('hidden');
    playing = true;
    warpToStage(idx);
  }

  function warpToStage(idx) {
    clearInputs();
    currentStageIdx = Math.max(0, Math.min(savedHighestStage, idx));
    world.ensureWindow(currentStageIdx);
    const cp = world.checkpoints[currentStageIdx];
    world.resetCrumbleTiles();
    particles.clearSkids();
    // Spawn cleanly centered on the guaranteed solid Spawn Pad (z = cp.z + 1.5)!
    physics.resetTo(cp.x, cp.y, cp.z + 3.0, cp.yaw);
    snapCameraToCar();
    updateStageHUD();
    const meta = window.DRIFT.Stages.STAGE_META[currentStageIdx];
    showToast(`STAGE ${meta.num} / ${world.TOTAL_STAGES}`, meta.name);
  }

  function respawnAtCurrentStage(countedAsFall) {
    clearInputs();
    world.ensureWindow(currentStageIdx);
    const cp = world.checkpoints[currentStageIdx];
    world.resetCrumbleTiles();
    physics.resetTo(cp.x, cp.y, cp.z + 3.0, cp.yaw);
    snapCameraToCar();
    if (countedAsFall) {
      fallCount++;
      hudFalls.textContent = fallCount;
      audio.playFall();
    }
  }

  // ===== GENERAL SETTINGS UI WIRING =====
  const setMusicVol = document.getElementById('set-music-vol');
  const setSfxVol = document.getElementById('set-sfx-vol');
  const setSteerSens = document.getElementById('set-steer-sens');
  const setBtnScale = document.getElementById('set-btn-scale');
  const setPedalScale = document.getElementById('set-pedal-scale');
  const valMusicVol = document.getElementById('val-music-vol');
  const valSfxVol = document.getElementById('val-sfx-vol');
  const valSteerSens = document.getElementById('val-steer-sens');
  const valBtnScale = document.getElementById('val-btn-scale');
  const valPedalScale = document.getElementById('val-pedal-scale');

  function syncSettingsUI() {
    setMusicVol.value = settings.musicVol;
    valMusicVol.textContent = `${settings.musicVol}%`;
    setSfxVol.value = settings.sfxVol;
    valSfxVol.textContent = `${settings.sfxVol}%`;
    setSteerSens.value = settings.steerSens;
    valSteerSens.textContent = `${(settings.steerSens / 100).toFixed(1)}x`;
    if (setBtnScale && valBtnScale) {
      setBtnScale.value = settings.btnScale;
      valBtnScale.textContent = `${settings.btnScale}%`;
    }
    if (setPedalScale && valPedalScale) {
      setPedalScale.value = settings.pedalScale;
      valPedalScale.textContent = `${settings.pedalScale}%`;
    }

    document.querySelectorAll('#seg-graphics .seg-btn').forEach((b) =>
      b.classList.toggle('active', b.dataset.val === settings.graphics)
    );
    document.querySelectorAll('#seg-camera .seg-btn').forEach((b) =>
      b.classList.toggle('active', Number(b.dataset.val) === settings.camera)
    );
    document.querySelectorAll('#seg-touch .seg-btn').forEach((b) =>
      b.classList.toggle('active', b.dataset.val === settings.touch)
    );
  }
  syncSettingsUI();

  if (setBtnScale) {
    setBtnScale.addEventListener('input', () => {
      settings.btnScale = Number(setBtnScale.value);
      if (valBtnScale) valBtnScale.textContent = `${settings.btnScale}%`;
      applyControlScales();
      writeSave();
    });
  }

  if (setPedalScale) {
    setPedalScale.addEventListener('input', () => {
      settings.pedalScale = Number(setPedalScale.value);
      if (valPedalScale) valPedalScale.textContent = `${settings.pedalScale}%`;
      applyControlScales();
      writeSave();
    });
  }

  setMusicVol.addEventListener('input', () => {
    settings.musicVol = Number(setMusicVol.value);
    valMusicVol.textContent = `${settings.musicVol}%`;
    audio.setMusicVolume(settings.musicVol / 100);
    writeSave();
  });

  setSfxVol.addEventListener('input', () => {
    settings.sfxVol = Number(setSfxVol.value);
    valSfxVol.textContent = `${settings.sfxVol}%`;
    audio.setSfxVolume(settings.sfxVol / 100);
    writeSave();
  });

  setSteerSens.addEventListener('input', () => {
    settings.steerSens = Number(setSteerSens.value);
    valSteerSens.textContent = `${(settings.steerSens / 100).toFixed(1)}x`;
    physics.state.steerSensitivity = settings.steerSens / 100;
    writeSave();
  });

  document.querySelectorAll('#seg-graphics .seg-btn').forEach((b) => {
    b.addEventListener('click', () => {
      settings.graphics = b.dataset.val;
      applyGraphicsQuality();
      syncSettingsUI();
      writeSave();
    });
  });

  document.querySelectorAll('#seg-camera .seg-btn').forEach((b) => {
    b.addEventListener('click', () => {
      settings.camera = Number(b.dataset.val);
      syncSettingsUI();
      writeSave();
    });
  });

  document.querySelectorAll('#seg-touch .seg-btn').forEach((b) => {
    b.addEventListener('click', () => {
      settings.touch = b.dataset.val;
      updateTouchVisibility();
      syncSettingsUI();
      writeSave();
    });
  });

  // ===== MENU & HUD BUTTONS =====
  btnPlay.addEventListener('click', () => {
    audio.init();
    startPlayingAt(savedHighestStage);
  });

  btnMenuGarage.addEventListener('click', () => {
    audio.init();
    renderCarPickers();
    garageModal.classList.remove('hidden');
  });

  btnMenuStages.addEventListener('click', () => {
    audio.init();
    activeZoneTab = Math.floor(savedHighestStage / 20);
    renderStageModal();
    stageModal.classList.remove('hidden');
  });

  btnMenuSettings.addEventListener('click', () => {
    audio.init();
    syncSettingsUI();
    settingsModal.classList.remove('hidden');
  });

  btnMusic.addEventListener('click', () => {
    audio.init();
    const on = audio.toggleMusic();
    btnMusic.classList.toggle('active', on);
    btnMusic.querySelector('span').textContent = on ? 'ON' : 'OFF';
  });

  btnTrack.addEventListener('click', () => {
    const res = audio.nextTrack(cassettesCollected);
    btnTrack.querySelector('span').textContent = res.name;
    btnMusic.classList.add('active');
    btnMusic.querySelector('span').textContent = 'ON';
    if (res.lockedHint) {
      showToast('CASSETTE RADIO 📼', res.lockedHint);
    } else {
      showToast('NOW PLAYING 📼', `🎵 ${res.name}`);
    }
  });

  if (btnPrevStage) {
    btnPrevStage.addEventListener('click', () => {
      if (currentStageIdx > 0) warpToStage(currentStageIdx - 1);
    });
  }
  if (btnNextStage) {
    btnNextStage.addEventListener('click', () => {
      if (currentStageIdx < savedHighestStage) warpToStage(currentStageIdx + 1);
    });
  }
  if (btnJumpLatest) {
    btnJumpLatest.addEventListener('click', () => {
      audio.init();
      startPlayingAt(savedHighestStage);
      stageModal.classList.add('hidden');
    });
  }

  btnStages.addEventListener('click', () => {
    clearInputs();
    activeZoneTab = Math.floor(currentStageIdx / 20);
    renderStageModal();
    stageModal.classList.remove('hidden');
  });
  btnCloseStages.addEventListener('click', () => stageModal.classList.add('hidden'));

  btnGarage.addEventListener('click', () => {
    clearInputs();
    renderCarPickers();
    garageModal.classList.remove('hidden');
  });
  btnCloseGarage.addEventListener('click', () => garageModal.classList.add('hidden'));

  btnSettings.addEventListener('click', () => {
    clearInputs();
    syncSettingsUI();
    settingsModal.classList.remove('hidden');
  });
  btnCloseSettings.addEventListener('click', () => settingsModal.classList.add('hidden'));

  btnBackTitle.addEventListener('click', () => {
    clearInputs();
    settingsModal.classList.add('hidden');
    hud.classList.add('hidden');
    titleOverlay.classList.remove('hidden');
    playing = false;
    updatePlayButtonText();
  });

  btnResetSave.addEventListener('click', () => {
    savedHighestStage = 0;
    currentStageIdx = 0;
    clearedStages.clear();
    collectedCassetteIds.clear();
    cassettesCollected = 0;
    totalDriftScore = 0;
    fallCount = 0;
    runSeconds = 0;
    hudFalls.textContent = '0';
    hudTotalScore.textContent = '0';
    if (hudCassettes) hudCassettes.textContent = '0';
    writeSave();
    updatePlayButtonText();
    if (playing) warpToStage(0);
    settingsModal.classList.add('hidden');
    showToast('PROGRESS RESET', 'Stage 2–300 locked • Back to Stage 1');
  });

  btnRespawn.addEventListener('click', () => respawnAtCurrentStage(false));

  btnReplay.addEventListener('click', () => {
    victoryOverlay.classList.add('hidden');
    finished = false;
    runSeconds = 0;
    fallCount = 0;
    totalDriftScore = 0;
    hudFalls.textContent = '0';
    hudTotalScore.textContent = '0';
    warpToStage(0);
  });

  btnFreeExplore.addEventListener('click', () => victoryOverlay.classList.add('hidden'));

  // Unlock audio & auto-detect touch on first interaction (important for iPhone/iPad Safari & Android!)
  const unlockAudioSafe = () => {
    try { audio.init(); } catch (_) {}
  };
  window.addEventListener('pointerdown', unlockAudioSafe, { once: true });
  window.addEventListener('touchstart', () => {
    unlockAudioSafe();
    if (!isTouchDevice) {
      isTouchDevice = true;
      updateTouchVisibility();
    }
  }, { passive: true, once: true });

  // ===== UNIVERSAL MULTI-TOUCH & POINTER CONTROLS (Android, iPhone, iPad, Desktop) =====
  const touchPadDefs = [
    { id: 'touch-left-btn', key: 'left' },
    { id: 'touch-right-btn', key: 'right' },
    { id: 'touch-gas-btn', key: 'forward' },
    { id: 'touch-brake-btn', key: 'backward' },
    { id: 'touch-drift-btn', key: 'drift' },
  ];

  function findPadKeyAt(clientX, clientY, slop) {
    const pad = slop || 0;
    for (let i = 0; i < touchPadDefs.length; i++) {
      const def = touchPadDefs[i];
      const el = touchPadMap.get(def.key);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (
        clientX >= r.left - pad &&
        clientX <= r.right + pad &&
        clientY >= r.top - pad &&
        clientY <= r.bottom + pad
      ) {
        return def.key;
      }
    }
    return null;
  }

  function isNearPad(keyName, clientX, clientY, slop) {
    const el = touchPadMap.get(keyName);
    if (!el) return false;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return false;
    return (
      clientX >= r.left - slop &&
      clientX <= r.right + slop &&
      clientY >= r.top - slop &&
      clientY <= r.bottom + slop
    );
  }

  function pruneEndedTouches(touchList) {
    const liveIds = new Set();
    if (touchList) {
      for (let i = 0; i < touchList.length; i++) {
        liveIds.add(touchList[i].identifier);
      }
    }
    for (const id of Array.from(touchBindings.keys())) {
      if (!liveIds.has(id)) touchBindings.delete(id);
    }
  }

  if (touchControlsEl) {
    touchControlsEl.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  touchPadDefs.forEach((def) => {
    const el = document.getElementById(def.id);
    if (!el) return;
    touchPadMap.set(def.key, el);

    el.addEventListener('contextmenu', (e) => e.preventDefault());

    // Native Touch Events for iOS Safari, iPadOS Safari & Android Chrome/WebView
    el.addEventListener('touchstart', (e) => {
      e.preventDefault();
      unlockAudioSafe();
      for (let i = 0; i < e.changedTouches.length; i++) {
        touchBindings.set(e.changedTouches[i].identifier, def.key);
      }
      pruneEndedTouches(e.touches);
      syncTouchInput();
    }, { passive: false });

    el.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (!touchBindings.has(t.identifier)) continue;
        const currentKey = touchBindings.get(t.identifier);
        const overKey = findPadKeyAt(t.clientX, t.clientY, 4);
        if (overKey) {
          touchBindings.set(t.identifier, overKey);
        } else if (!isNearPad(currentKey, t.clientX, t.clientY, 36)) {
          touchBindings.delete(t.identifier);
        }
      }
      pruneEndedTouches(e.touches);
      syncTouchInput();
    }, { passive: false });

    const onTouchEnd = (e) => {
      e.preventDefault();
      for (let i = 0; i < e.changedTouches.length; i++) {
        touchBindings.delete(e.changedTouches[i].identifier);
      }
      pruneEndedTouches(e.touches);
      syncTouchInput();
    };
    el.addEventListener('touchend', onTouchEnd, { passive: false });
    el.addEventListener('touchcancel', onTouchEnd, { passive: false });

    // Mouse / Pen fallback (desktop with Touch Controls ON, or iPad trackpad/stylus)
    const releasePointer = (e) => {
      if (e.pointerType === 'touch') return;
      if (pointerBindings.delete(e.pointerId)) {
        syncTouchInput();
      }
    };

    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      e.preventDefault();
      unlockAudioSafe();
      pointerBindings.set(e.pointerId, def.key);
      syncTouchInput();
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
    });
    el.addEventListener('pointerup', releasePointer);
    el.addEventListener('pointercancel', releasePointer);
    el.addEventListener('lostpointercapture', releasePointer);
  });

  // Safety net: prune any lifted/cancelled touches anywhere on screen so a pedal can never stick
  const onGlobalTouchEnd = (e) => {
    if (touchBindings.size === 0) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      touchBindings.delete(e.changedTouches[i].identifier);
    }
    pruneEndedTouches(e.touches);
    syncTouchInput();
  };
  window.addEventListener('touchend', onGlobalTouchEnd, { passive: true });
  window.addEventListener('touchcancel', onGlobalTouchEnd, { passive: true });

  // ===== KEYBOARD CONTROLS =====
  window.addEventListener('keydown', (e) => {
    const k = e.code;
    if (k === 'KeyW' || k === 'ArrowUp') { keyboardInput.forward = true; syncTouchInput(); }
    if (k === 'KeyS' || k === 'ArrowDown') { keyboardInput.backward = true; syncTouchInput(); }
    if (k === 'KeyA' || k === 'ArrowLeft') { keyboardInput.left = true; syncTouchInput(); }
    if (k === 'KeyD' || k === 'ArrowRight') { keyboardInput.right = true; syncTouchInput(); }
    if (k === 'Space' || k === 'ShiftLeft' || k === 'ShiftRight') {
      keyboardInput.drift = true;
      syncTouchInput();
      if (playing) e.preventDefault();
    }
    if (playing && !e.repeat) {
      if (k === 'KeyR') respawnAtCurrentStage(false);
      if (k === 'KeyC') {
        settings.camera = (settings.camera + 1) % CAM_MODES.length;
        syncSettingsUI();
        writeSave();
        showToast('CAMERA', CAM_MODES[settings.camera].name);
      }
      if (k === 'KeyM') btnMusic.click();
      if (k === 'KeyN') btnTrack.click();
      if (k === 'BracketLeft' && currentStageIdx > 0) warpToStage(currentStageIdx - 1);
      if (k === 'BracketRight' && currentStageIdx < savedHighestStage) warpToStage(currentStageIdx + 1);
      if (k === 'Escape') {
        const anyOpen = !stageModal.classList.contains('hidden') || !garageModal.classList.contains('hidden') || !settingsModal.classList.contains('hidden');
        stageModal.classList.add('hidden');
        garageModal.classList.add('hidden');
        settingsModal.classList.add('hidden');
        if (!anyOpen) {
          syncSettingsUI();
          settingsModal.classList.remove('hidden');
        }
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    const k = e.code;
    if (k === 'KeyW' || k === 'ArrowUp') { keyboardInput.forward = false; syncTouchInput(); }
    if (k === 'KeyS' || k === 'ArrowDown') { keyboardInput.backward = false; syncTouchInput(); }
    if (k === 'KeyA' || k === 'ArrowLeft') { keyboardInput.left = false; syncTouchInput(); }
    if (k === 'KeyD' || k === 'ArrowRight') { keyboardInput.right = false; syncTouchInput(); }
    if (k === 'Space' || k === 'ShiftLeft' || k === 'ShiftRight') { keyboardInput.drift = false; syncTouchInput(); }
  });

  window.addEventListener('blur', clearInputs);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearInputs();
  });

  function handleResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', handleResize);
  window.addEventListener('orientationchange', () => {
    clearInputs();
    setTimeout(handleResize, 120);
  });

  renderCarPickers();

  // ===== MAIN LOOP (zero per-frame allocations & dirty-checked DOM updates) =====
  let lastTime = performance.now();
  let elapsed = 0;
  const focusPos = { x: 0, y: 0, z: 0 };
  const tmpColor = new THREE.Color();
  const touchDriftSpan = touchDriftBtn ? touchDriftBtn.querySelector('span') : null;
  let lastTimerStr = '';
  let lastSpeed = -1;
  let lastBoostActive = false;
  let lastDriftCharged = false;
  let lastBoostState = '';
  let lastChargeInt = -1;
  let lastDriftPts = -1;

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    elapsed += dt;

    const st = physics.state;
    focusPos.x = st.x;
    focusPos.y = st.y;
    focusPos.z = st.z;
    const paused = playing && isAnyModalOpen();
    if (!paused) {
      world.update(dt, elapsed, focusPos);
    }

    if (playing && !paused) {
      if (!finished) runSeconds += dt;
      const timerStr = formatTime(runSeconds);
      if (timerStr !== lastTimerStr) {
        lastTimerStr = timerStr;
        hudTimer.textContent = timerStr;
      }

      physics.update(dt, input, {
        onDriftBanked: (pts) => {
          totalDriftScore += pts;
          hudTotalScore.textContent = totalDriftScore.toLocaleString();
        },
      });

      // Checkpoints & Stage 300 Finish detection (check nearby window for speed!)
      const checkStart = Math.max(0, currentStageIdx);
      const checkEnd = Math.min(world.checkpoints.length - 1, currentStageIdx + 4);
      for (let i = checkStart; i <= checkEnd; i++) {
        const cp = world.checkpoints[i];
        const dist = Math.hypot(st.x - cp.x, st.z - cp.z);
        if (dist < cp.radius && Math.abs(st.y - cp.y) < 5.0) {
          if (cp.isFinish && !finished) {
            finished = true;
            clearedStages.add(world.TOTAL_STAGES - 1);
            savedHighestStage = world.TOTAL_STAGES - 1;
            writeSave();
            audio.playCheckpoint();
            particles.spawnConfettiBurst(cp.x, cp.y, cp.z);
            document.getElementById('v-time').textContent = formatTime(runSeconds);
            document.getElementById('v-score').textContent = totalDriftScore.toLocaleString();
            document.getElementById('v-falls').textContent = fallCount;
            setTimeout(() => victoryOverlay.classList.remove('hidden'), 850);
          } else if (!cp.isFinish && cp.stageIndex > currentStageIdx) {
            for (let k = currentStageIdx; k < cp.stageIndex; k++) clearedStages.add(k);
            currentStageIdx = cp.stageIndex;
            if (currentStageIdx > savedHighestStage) savedHighestStage = currentStageIdx;
            cp.triggered = true;
            if (cp.neonStrip) {
              cp.neonStrip.material.color.setHex(0xffd166);
              cp.neonStrip.material.emissive.setHex(0xffd166);
            }
            world.ensureWindow(currentStageIdx);
            writeSave();
            audio.playCheckpoint();
            updateStageHUD();
            const meta = window.DRIFT.Stages.STAGE_META[currentStageIdx];
            showToast(`STAGE ${meta.num} UNLOCKED! 🔓`, meta.name);
          }
        }
      }

      // Collectible Golden Lofi Cassettes detection!
      for (let i = 0; i < world.pickups.length; i++) {
        const pk = world.pickups[i];
        if (pk.collected) continue;
        if (collectedCassetteIds.has(pk.id)) {
          pk.collected = true;
          pk.mesh.visible = false;
          continue;
        }
        const dx = st.x - pk.x;
        const dy = (st.y + 1.0) - pk.y;
        const dz = st.z - pk.z;
        if (dx * dx + dy * dy + dz * dz < 7.5) {
          pk.collected = true;
          pk.mesh.visible = false;
          collectedCassetteIds.add(pk.id);
          cassettesCollected++;
          totalDriftScore += 250;
          st.driftCharge = Math.min(3.0, st.driftCharge + 0.75);
          if (hudCassettes) hudCassettes.textContent = cassettesCollected;
          hudTotalScore.textContent = totalDriftScore.toLocaleString();
          writeSave();
          audio.playPickup();
          particles.spawnSpark(pk.x, pk.y, pk.z, 0xffd166, st.vx, st.vz);
          particles.spawnSpark(pk.x, pk.y, pk.z, 0x7ef2c8, -st.vx, -st.vz);
          const unlockedTape = audio.getTrackForCassetteMilestone(cassettesCollected);
          if (unlockedTape) {
            showToast('NEW RADIO TAPE UNLOCKED! 📼', `🎵 ${unlockedTape.name} (Press N / ⏭)`);
          }
        }
      }

      // Fall respawn
      const cpY = world.checkpoints[currentStageIdx].y;
      if (st.y < cpY - 20) respawnAtCurrentStage(true);

      // Dirty-checked HUD Speed, Boost FX & Mobile DRIFT pulse
      const spd = Math.round(st.speed * 3.1);
      if (spd !== lastSpeed) { lastSpeed = spd; hudSpeed.textContent = spd; }

      const boostActive = st.boostTimer > 0;
      if (boostActive !== lastBoostActive) {
        lastBoostActive = boostActive;
        if (boostFxEl) boostFxEl.classList.toggle('active', boostActive);
      }

      const driftCharged = st.driftTier >= 1;
      if (driftCharged !== lastDriftCharged) {
        lastDriftCharged = driftCharged;
        if (touchDriftBtn) touchDriftBtn.classList.toggle('charged', driftCharged);
        if (touchDriftSpan) touchDriftSpan.textContent = driftCharged ? 'BOOST!' : 'DRIFT';
      }

      const chargeInt = boostActive ? 100 : Math.min(100, Math.round((st.driftCharge / 2.4) * 100));
      if (chargeInt !== lastChargeInt) {
        lastChargeInt = chargeInt;
        hudBoostFill.style.width = `${chargeInt}%`;
      }

      const boostState = boostActive ? 'B' : String(st.driftTier);
      if (boostState !== lastBoostState) {
        lastBoostState = boostState;
        if (boostActive) { hudBoostFill.style.background = '#7ef2c8'; hudBoostTier.textContent = 'BOOSTING!'; }
        else if (st.driftTier === 3) { hudBoostFill.style.background = '#7ef2c8'; hudBoostTier.textContent = 'MAX TURBO!'; }
        else if (st.driftTier === 2) { hudBoostFill.style.background = '#ff7eb3'; hudBoostTier.textContent = 'SUPER DRIFT'; }
        else if (st.driftTier === 1) { hudBoostFill.style.background = '#ffd166'; hudBoostTier.textContent = 'MINI TURBO'; }
        else { hudBoostFill.style.background = '#ff9a76'; hudBoostTier.textContent = 'READY'; }
      }

      const showDrift = st.driftComboPts > 15;
      if (showDrift) {
        if (lastDriftPts <= 15) driftPopup.classList.remove('hidden');
        if (st.driftComboPts !== lastDriftPts) {
          lastDriftPts = st.driftComboPts;
          driftPointsEl.textContent = `+${st.driftComboPts.toLocaleString()}`;
          driftTierLabel.textContent =
            st.driftTier === 3 ? 'ULTRA 8-BIT DRIFT x3!' :
            st.driftTier === 2 ? 'SAKURA DRIFT x2!' :
            st.driftTier === 1 ? 'CLEAN DRIFT!' : 'SLIDING...';
        }
      } else if (lastDriftPts > 15) {
        lastDriftPts = 0;
        driftPopup.classList.add('hidden');
      }
    }

    // Sync car 3D visuals
    carVisual.group.position.set(st.x, st.y, st.z);
    carVisual.group.rotation.y = st.yaw + (st.isDrifting ? st.steerVisual * 0.22 : 0);
    carVisual.bodyGroup.rotation.z = st.rollVisual;
    carVisual.bodyGroup.rotation.x = st.pitchVisual;
    for (let i = 0; i < carVisual.wheels.length; i++) carVisual.wheels[i].rotation.x = -st.wheelSpin;
    for (let i = 0; i < carVisual.frontWheelPivots.length; i++) carVisual.frontWheelPivots[i].rotation.y = st.steerVisual;
    carVisual.brakeMat.emissiveIntensity = (input.backward || st.isDrifting) ? 1.8 : 0.45;

    // Smooth Lofi Sky Theme Interpolation (reuses single tmpColor — zero GC!)
    const activeMeta = window.DRIFT.Stages.STAGE_META[currentStageIdx];
    const targetTheme = window.DRIFT.Stages.THEMES[activeMeta.themeIdx];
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
      const mode = CAM_MODES[settings.camera] || CAM_MODES[0];
      const fwdX = -Math.sin(st.yaw);
      const fwdZ = -Math.cos(st.yaw);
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
      if (Math.abs(newFov - camera.fov) > 0.015) {
        camera.fov = newFov;
        camera.updateProjectionMatrix();
      }
    }

    particles.update(dt, elapsed, focusPos);
    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
})();
