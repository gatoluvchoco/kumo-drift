// HUD, Modals (300-Stage Select, 8-Car Garage, General Settings), Toasts & Dirty-Checked Frame HUD
window.DRIFT = window.DRIFT || {};

window.DRIFT.UI = (function () {
  function createManager(ctx) {
    const $ = (id) => document.getElementById(id);

    const el = {
      titleOverlay: $('title-overlay'),
      hud: $('hud'),
      victoryOverlay: $('victory-overlay'),
      stageModal: $('stage-modal'),
      garageModal: $('garage-modal'),
      settingsModal: $('settings-modal'),
      btnPlay: $('btn-play'),
      btnPlayLabel: $('btn-play-label'),
      btnMenuGarage: $('btn-menu-garage'),
      btnMenuStages: $('btn-menu-stages'),
      btnMenuSettings: $('btn-menu-settings'),
      hudStageNum: $('hud-stage-num'),
      hudThemeTag: $('hud-theme-tag'),
      hudStageName: $('hud-stage-name'),
      hudProgressFill: $('hud-progress-fill'),
      hudTimer: $('hud-timer'),
      hudCassettes: $('hud-cassettes'),
      hudTotalScore: $('hud-total-score'),
      hudFalls: $('hud-falls'),
      hudSpeed: $('hud-speed'),
      hudBoostFill: $('hud-boost-fill'),
      hudBoostTier: $('hud-boost-tier'),
      boostFxEl: $('boost-fx'),
      touchDriftBtn: $('touch-drift-btn'),
      stageUnlockSubtitle: $('stage-unlock-subtitle'),
      driftPopup: $('drift-popup'),
      driftTierLabel: $('drift-tier-label'),
      driftPointsEl: $('drift-points'),
      stageToast: $('stage-toast'),
      toastKicker: $('toast-kicker'),
      toastTitle: $('toast-title'),
      hintBanner: $('hint-banner'),
      btnMusic: $('btn-music'),
      btnTrack: $('btn-track'),
      btnStages: $('btn-stages'),
      btnGarage: $('btn-garage'),
      btnSettings: $('btn-settings'),
      btnRespawn: $('btn-respawn'),
      btnPrevStage: $('btn-prev-stage'),
      btnNextStage: $('btn-next-stage'),
      btnJumpLatest: $('btn-jump-latest'),
      btnCloseStages: $('btn-close-stages'),
      btnCloseGarage: $('btn-close-garage'),
      btnCloseSettings: $('btn-close-settings'),
      btnBackTitle: $('btn-back-title'),
      btnResetSave: $('btn-reset-save'),
      btnReplay: $('btn-replay'),
      btnFreeExplore: $('btn-free-explore'),
      setMusicVol: $('set-music-vol'),
      setSfxVol: $('set-sfx-vol'),
      setSteerSens: $('set-steer-sens'),
      setBtnScale: $('set-btn-scale'),
      setPedalScale: $('set-pedal-scale'),
      valMusicVol: $('val-music-vol'),
      valSfxVol: $('val-sfx-vol'),
      valSteerSens: $('val-steer-sens'),
      valBtnScale: $('val-btn-scale'),
      valPedalScale: $('val-pedal-scale'),
    };

    const touchDriftSpan = el.touchDriftBtn ? el.touchDriftBtn.querySelector('span') : null;
    let activeZoneTab = Math.floor(ctx.getState().currentStageIdx / 20);
    let toastTimeout = null;

    // Dirty-check caches for 60fps HUD updates
    let lastTimerStr = '', lastSpeed = -1, lastBoostActive = false;
    let lastDriftCharged = false, lastBoostState = '', lastChargeInt = -1, lastDriftPts = -1;

    function formatTime(sec) {
      const mins = Math.floor(sec / 60);
      const rem = sec % 60;
      return `${String(mins).padStart(2, '0')}:${rem < 10 ? '0' : ''}${rem.toFixed(1)}`;
    }

    function showToast(kicker, title) {
      el.toastKicker.textContent = kicker;
      el.toastTitle.textContent = title;
      el.stageToast.classList.remove('hidden');
      clearTimeout(toastTimeout);
      toastTimeout = setTimeout(() => el.stageToast.classList.add('hidden'), 2400);
    }

    function updatePlayButtonText() {
      const highest = ctx.getState().savedHighestStage;
      el.btnPlayLabel.textContent = highest > 0 ? `CONTINUE STAGE ${highest + 1}` : 'PLAY STAGE 1';
    }

    function updateStageHUD() {
      const s = ctx.getState();
      const meta = window.DRIFT.Stages.STAGE_META[s.currentStageIdx];
      const theme = window.DRIFT.Stages.THEMES[meta.themeIdx];
      el.hudStageNum.textContent = `STAGE ${meta.num} / ${ctx.world.TOTAL_STAGES}`;
      el.hudThemeTag.textContent = theme.name;
      el.hudStageName.textContent = meta.name;
      el.hudProgressFill.style.width = `${((s.currentStageIdx + 1) / ctx.world.TOTAL_STAGES) * 100}%`;
      el.hintBanner.textContent = meta.hint;
      el.hintBanner.classList.remove('hidden');
      if (el.btnPrevStage) el.btnPrevStage.disabled = s.currentStageIdx <= 0;
      if (el.btnNextStage) el.btnNextStage.disabled = s.currentStageIdx >= s.savedHighestStage;
    }

    function renderCarPickers() {
      const grid = $('garage-car-grid');
      if (!grid) return;
      const selectedCarId = ctx.getState().selectedCarId;
      grid.innerHTML = '';
      window.DRIFT.Cars.CATALOG.forEach((car) => {
        const btn = document.createElement('button');
        btn.className = 'car-option' + (car.id === selectedCarId ? ' selected' : '');
        btn.innerHTML = `<div class="car-swatch" style="background:${car.swatch}"></div><div class="car-meta"><strong>${car.name}</strong><small>${car.tagline}</small></div>`;
        btn.addEventListener('click', () => {
          ctx.audio.init();
          ctx.swapCar(car.id);
          el.garageModal.classList.add('hidden');
        });
        grid.appendChild(btn);
      });
    }

    function renderStageModal() {
      const s = ctx.getState();
      const tabsEl = $('zone-tabs');
      const gridEl = $('stage-grid');
      if (el.stageUnlockSubtitle) {
        el.stageUnlockSubtitle.textContent = `Unlocked: ${s.savedHighestStage + 1} / ${ctx.world.TOTAL_STAGES} Stages — Clear each stage to unlock the next!`;
      }
      tabsEl.innerHTML = '';
      for (let z = 0; z < 15; z++) {
        const tBtn = document.createElement('button');
        tBtn.className = 'zone-tab' + (z === activeZoneTab ? ' active' : '');
        tBtn.textContent = `${z * 20 + 1}-${(z + 1) * 20}`;
        tBtn.addEventListener('click', () => { activeZoneTab = z; renderStageModal(); });
        tabsEl.appendChild(tBtn);
      }

      gridEl.innerHTML = '';
      const startIdx = activeZoneTab * 20;
      const endIdx = Math.min(ctx.world.TOTAL_STAGES, startIdx + 20);
      for (let idx = startIdx; idx < endIdx; idx++) {
        const m = window.DRIFT.Stages.STAGE_META[idx];
        const theme = window.DRIFT.Stages.THEMES[m.themeIdx];
        const isLocked = idx > s.savedHighestStage;
        const tile = document.createElement('button');
        tile.className = 'stage-tile' + (idx === s.currentStageIdx ? ' current' : '') + (s.clearedStages.has(idx) ? ' cleared' : '') + (isLocked ? ' locked' : '');
        tile.innerHTML = `<div class="st-num">STAGE ${m.num}</div><div class="st-name">${isLocked ? 'Locked Stage' : m.name}</div><div class="st-theme">${theme.name}</div>`;
        tile.addEventListener('click', () => {
          if (isLocked) { showToast('STAGE LOCKED 🔒', `Clear Stage ${idx} to unlock Stage ${m.num}!`); return; }
          ctx.audio.init();
          ctx.startPlayingAt(idx);
          el.stageModal.classList.add('hidden');
        });
        gridEl.appendChild(tile);
      }
    }

    function syncSettingsUI() {
      const st = ctx.settings;
      el.setMusicVol.value = st.musicVol;
      el.valMusicVol.textContent = `${st.musicVol}%`;
      el.setSfxVol.value = st.sfxVol;
      el.valSfxVol.textContent = `${st.sfxVol}%`;
      el.setSteerSens.value = st.steerSens;
      el.valSteerSens.textContent = `${(st.steerSens / 100).toFixed(1)}x`;
      if (el.setBtnScale && el.valBtnScale) { el.setBtnScale.value = st.btnScale; el.valBtnScale.textContent = `${st.btnScale}%`; }
      if (el.setPedalScale && el.valPedalScale) { el.setPedalScale.value = st.pedalScale; el.valPedalScale.textContent = `${st.pedalScale}%`; }
      document.querySelectorAll('#seg-graphics .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.val === st.graphics));
      document.querySelectorAll('#seg-camera .seg-btn').forEach((b) => b.classList.toggle('active', Number(b.dataset.val) === st.camera));
      document.querySelectorAll('#seg-touch .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.val === st.touch));
    }

    function isAnyModalOpen() {
      return !el.stageModal.classList.contains('hidden') ||
             !el.garageModal.classList.contains('hidden') ||
             !el.settingsModal.classList.contains('hidden') ||
             !el.victoryOverlay.classList.contains('hidden');
    }

    function toggleEscapeSettings() {
      const anyOpen = !el.stageModal.classList.contains('hidden') || !el.garageModal.classList.contains('hidden') || !el.settingsModal.classList.contains('hidden');
      el.stageModal.classList.add('hidden');
      el.garageModal.classList.add('hidden');
      el.settingsModal.classList.add('hidden');
      if (!anyOpen) { syncSettingsUI(); el.settingsModal.classList.remove('hidden'); }
    }

    function setPlayingVisible(isPlaying) {
      el.titleOverlay.classList.toggle('hidden', isPlaying);
      el.hud.classList.toggle('hidden', !isPlaying);
    }

    function updateCounters(score, falls, cassettes) {
      if (score !== undefined) el.hudTotalScore.textContent = score.toLocaleString();
      if (falls !== undefined) el.hudFalls.textContent = falls;
      if (cassettes !== undefined && el.hudCassettes) el.hudCassettes.textContent = cassettes;
    }

    function updateFrameHUD(st, runSeconds) {
      const timerStr = formatTime(runSeconds);
      if (timerStr !== lastTimerStr) { lastTimerStr = timerStr; el.hudTimer.textContent = timerStr; }

      const spd = Math.round(st.speed * 3.1);
      if (spd !== lastSpeed) { lastSpeed = spd; el.hudSpeed.textContent = spd; }

      const boostActive = st.boostTimer > 0;
      if (boostActive !== lastBoostActive) {
        lastBoostActive = boostActive;
        if (el.boostFxEl) el.boostFxEl.classList.toggle('active', boostActive);
      }

      const driftCharged = st.driftTier >= 1;
      if (driftCharged !== lastDriftCharged) {
        lastDriftCharged = driftCharged;
        if (el.touchDriftBtn) el.touchDriftBtn.classList.toggle('charged', driftCharged);
        if (touchDriftSpan) touchDriftSpan.textContent = driftCharged ? 'BOOST!' : 'DRIFT';
      }

      const chargeInt = boostActive ? 100 : Math.min(100, Math.round((st.driftCharge / 2.4) * 100));
      if (chargeInt !== lastChargeInt) { lastChargeInt = chargeInt; el.hudBoostFill.style.width = `${chargeInt}%`; }

      const boostState = boostActive ? 'B' : String(st.driftTier);
      if (boostState !== lastBoostState) {
        lastBoostState = boostState;
        if (boostActive) { el.hudBoostFill.style.background = '#7ef2c8'; el.hudBoostTier.textContent = 'BOOSTING!'; }
        else if (st.driftTier === 3) { el.hudBoostFill.style.background = '#7ef2c8'; el.hudBoostTier.textContent = 'MAX TURBO!'; }
        else if (st.driftTier === 2) { el.hudBoostFill.style.background = '#ff7eb3'; el.hudBoostTier.textContent = 'SUPER DRIFT'; }
        else if (st.driftTier === 1) { el.hudBoostFill.style.background = '#ffd166'; el.hudBoostTier.textContent = 'MINI TURBO'; }
        else { el.hudBoostFill.style.background = '#ff9a76'; el.hudBoostTier.textContent = 'READY'; }
      }

      if (st.driftComboPts > 15) {
        if (lastDriftPts <= 15) el.driftPopup.classList.remove('hidden');
        if (st.driftComboPts !== lastDriftPts) {
          lastDriftPts = st.driftComboPts;
          el.driftPointsEl.textContent = `+${st.driftComboPts.toLocaleString()}`;
          el.driftTierLabel.textContent =
            st.driftTier === 3 ? 'ULTRA 8-BIT DRIFT x3!' :
            st.driftTier === 2 ? 'SAKURA DRIFT x2!' :
            st.driftTier === 1 ? 'CLEAN DRIFT!' : 'SLIDING...';
        }
      } else if (lastDriftPts > 15) {
        lastDriftPts = 0;
        el.driftPopup.classList.add('hidden');
      }
    }

    function showVictory(runSeconds, score, falls) {
      $('v-time').textContent = formatTime(runSeconds);
      $('v-score').textContent = score.toLocaleString();
      $('v-falls').textContent = falls;
      setTimeout(() => el.victoryOverlay.classList.remove('hidden'), 850);
    }

    // ===== WIRE SETTINGS & BUTTONS =====
    if (el.setBtnScale) {
      el.setBtnScale.addEventListener('input', () => {
        ctx.settings.btnScale = Number(el.setBtnScale.value);
        if (el.valBtnScale) el.valBtnScale.textContent = `${ctx.settings.btnScale}%`;
        ctx.inputMgr.applyControlScales();
        ctx.save();
      });
    }
    if (el.setPedalScale) {
      el.setPedalScale.addEventListener('input', () => {
        ctx.settings.pedalScale = Number(el.setPedalScale.value);
        if (el.valPedalScale) el.valPedalScale.textContent = `${ctx.settings.pedalScale}%`;
        ctx.inputMgr.applyControlScales();
        ctx.save();
      });
    }
    el.setMusicVol.addEventListener('input', () => {
      ctx.settings.musicVol = Number(el.setMusicVol.value);
      el.valMusicVol.textContent = `${ctx.settings.musicVol}%`;
      ctx.audio.setMusicVolume(ctx.settings.musicVol / 100);
      ctx.save();
    });
    el.setSfxVol.addEventListener('input', () => {
      ctx.settings.sfxVol = Number(el.setSfxVol.value);
      el.valSfxVol.textContent = `${ctx.settings.sfxVol}%`;
      ctx.audio.setSfxVolume(ctx.settings.sfxVol / 100);
      ctx.save();
    });
    el.setSteerSens.addEventListener('input', () => {
      ctx.settings.steerSens = Number(el.setSteerSens.value);
      el.valSteerSens.textContent = `${(ctx.settings.steerSens / 100).toFixed(1)}x`;
      ctx.physics.state.steerSensitivity = ctx.settings.steerSens / 100;
      ctx.save();
    });

    document.querySelectorAll('#seg-graphics .seg-btn').forEach((b) => {
      b.addEventListener('click', () => { ctx.settings.graphics = b.dataset.val; ctx.applyGraphics(); syncSettingsUI(); ctx.save(); });
    });
    document.querySelectorAll('#seg-camera .seg-btn').forEach((b) => {
      b.addEventListener('click', () => { ctx.settings.camera = Number(b.dataset.val); syncSettingsUI(); ctx.save(); });
    });
    document.querySelectorAll('#seg-touch .seg-btn').forEach((b) => {
      b.addEventListener('click', () => { ctx.settings.touch = b.dataset.val; ctx.inputMgr.updateTouchVisibility(); syncSettingsUI(); ctx.save(); });
    });

    el.btnPlay.addEventListener('click', () => { ctx.audio.init(); ctx.startPlayingAt(ctx.getState().savedHighestStage); });
    el.btnMenuGarage.addEventListener('click', () => { ctx.audio.init(); renderCarPickers(); el.garageModal.classList.remove('hidden'); });
    el.btnMenuStages.addEventListener('click', () => { ctx.audio.init(); activeZoneTab = Math.floor(ctx.getState().savedHighestStage / 20); renderStageModal(); el.stageModal.classList.remove('hidden'); });
    el.btnMenuSettings.addEventListener('click', () => { ctx.audio.init(); syncSettingsUI(); el.settingsModal.classList.remove('hidden'); });

    el.btnMusic.addEventListener('click', () => {
      ctx.audio.init();
      const on = ctx.audio.toggleMusic();
      el.btnMusic.classList.toggle('active', on);
      el.btnMusic.querySelector('span').textContent = on ? 'ON' : 'OFF';
    });
    el.btnTrack.addEventListener('click', () => {
      const res = ctx.audio.nextTrack(ctx.getState().cassettesCollected);
      el.btnTrack.querySelector('span').textContent = res.name;
      el.btnMusic.classList.add('active');
      el.btnMusic.querySelector('span').textContent = 'ON';
      showToast(res.lockedHint ? 'CASSETTE RADIO 📼' : 'NOW PLAYING 📼', res.lockedHint || `🎵 ${res.name}`);
    });

    if (el.btnPrevStage) el.btnPrevStage.addEventListener('click', () => { const s = ctx.getState(); if (s.currentStageIdx > 0) ctx.warpToStage(s.currentStageIdx - 1); });
    if (el.btnNextStage) el.btnNextStage.addEventListener('click', () => { const s = ctx.getState(); if (s.currentStageIdx < s.savedHighestStage) ctx.warpToStage(s.currentStageIdx + 1); });
    if (el.btnJumpLatest) el.btnJumpLatest.addEventListener('click', () => { ctx.audio.init(); ctx.startPlayingAt(ctx.getState().savedHighestStage); el.stageModal.classList.add('hidden'); });

    el.btnStages.addEventListener('click', () => { ctx.inputMgr.clearInputs(); activeZoneTab = Math.floor(ctx.getState().currentStageIdx / 20); renderStageModal(); el.stageModal.classList.remove('hidden'); });
    el.btnCloseStages.addEventListener('click', () => el.stageModal.classList.add('hidden'));
    el.btnGarage.addEventListener('click', () => { ctx.inputMgr.clearInputs(); renderCarPickers(); el.garageModal.classList.remove('hidden'); });
    el.btnCloseGarage.addEventListener('click', () => el.garageModal.classList.add('hidden'));
    el.btnSettings.addEventListener('click', () => { ctx.inputMgr.clearInputs(); syncSettingsUI(); el.settingsModal.classList.remove('hidden'); });
    el.btnCloseSettings.addEventListener('click', () => el.settingsModal.classList.add('hidden'));

    el.btnBackTitle.addEventListener('click', () => { ctx.returnToTitle(); el.settingsModal.classList.add('hidden'); });
    el.btnResetSave.addEventListener('click', () => { ctx.resetProgress(); el.settingsModal.classList.add('hidden'); });
    el.btnRespawn.addEventListener('click', () => ctx.respawn(false));
    el.btnReplay.addEventListener('click', () => { el.victoryOverlay.classList.add('hidden'); ctx.replayFromStart(); });
    el.btnFreeExplore.addEventListener('click', () => el.victoryOverlay.classList.add('hidden'));

    syncSettingsUI();
    updatePlayButtonText();
    renderCarPickers();
    updateCounters(0, 0, ctx.getState().cassettesCollected);

    return {
      el, formatTime, showToast, updatePlayButtonText, updateStageHUD, renderCarPickers,
      renderStageModal, syncSettingsUI, isAnyModalOpen, toggleEscapeSettings,
      setPlayingVisible, updateCounters, updateFrameHUD, showVictory,
    };
  }

  return { createManager };
})();
