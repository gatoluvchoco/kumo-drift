// Shared configuration, 15 lofi sky zone themes, camera presets & safe localStorage persistence
window.DRIFT = window.DRIFT || {};

window.DRIFT.Config = (function () {
  const TOTAL_STAGES = 300;
  const SAVE_KEY = 'lofi_drift_obby_v2';

  // 15 Cozy-to-Cosmic Lofi Sky Zones (20 stages per zone = 300 stages)
  const THEMES = [
    { name: 'PEACH SUNSET',    sky: 0xf4b393, fog: 0xefa387, hemiSky: 0xffe4c4, hemiGround: 0x6b4b6e, sunColor: 0xffe3a8, sunIntensity: 1.05, roadTex: 'asphalt',       roadTint: 0xffffff, accent: 0xff9a76, leaf: 0xffa6c9, propStyle: 0 },
    { name: 'SAKURA DUSK',     sky: 0xc984b8, fog: 0xb976a9, hemiSky: 0xffd1e8, hemiGround: 0x4b335c, sunColor: 0xffc4d6, sunIntensity: 0.95, roadTex: 'asphalt',       roadTint: 0xffeef8, accent: 0xff7eb3, leaf: 0xff9ec4, propStyle: 1 },
    { name: 'MIDNIGHT LOFI',   sky: 0x1e1a3a, fog: 0x262147, hemiSky: 0x8d86d6, hemiGround: 0x18132b, sunColor: 0xd7d2ff, sunIntensity: 0.85, roadTex: 'asphalt_night', roadTint: 0xffffff, accent: 0x7ef2c8, leaf: 0xb8f3de, propStyle: 2 },
    { name: 'MATCHA DAWN',     sky: 0xa6d6c3, fog: 0x98cab6, hemiSky: 0xf5ffe8, hemiGround: 0x526b62, sunColor: 0xfff5c0, sunIntensity: 1.00, roadTex: 'asphalt',       roadTint: 0xeffff6, accent: 0x7ef2c8, leaf: 0x8ee0b5, propStyle: 3 },
    { name: 'HONEY CAFE',      sky: 0xeec48c, fog: 0xe3b67c, hemiSky: 0xfff2d6, hemiGround: 0x6b4e3d, sunColor: 0xffe699, sunIntensity: 1.02, roadTex: 'asphalt',       roadTint: 0xfff8eb, accent: 0xffd166, leaf: 0xffb36b, propStyle: 4 },
    { name: 'LAVENDER RAIN',   sky: 0x7d74b8, fog: 0x7067ab, hemiSky: 0xd8d2ff, hemiGround: 0x352e5c, sunColor: 0xe2dcff, sunIntensity: 0.88, roadTex: 'asphalt_night', roadTint: 0xf0ecff, accent: 0xb99aff, leaf: 0xd4c2ff, propStyle: 5 },
    { name: 'RETRO ARCADE',    sky: 0x2b1942, fog: 0x352052, hemiSky: 0xffa6e8, hemiGround: 0x1a102b, sunColor: 0x7ef2c8, sunIntensity: 0.92, roadTex: 'asphalt_night', roadTint: 0xffe8fa, accent: 0xff7eb3, leaf: 0x7ef2c8, propStyle: 2 },
    { name: 'NEON SHIBUYA',    sky: 0x192540, fog: 0x203052, hemiSky: 0x8cd9ff, hemiGround: 0x141b2e, sunColor: 0xff9a76, sunIntensity: 0.90, roadTex: 'asphalt_night', roadTint: 0xe8f4ff, accent: 0xff9a76, leaf: 0xff7eb3, propStyle: 1 },
    { name: 'CLOUD CITADEL',   sky: 0x9fc5e8, fog: 0x8fb8de, hemiSky: 0xffffff, hemiGround: 0x5c6e8a, sunColor: 0xfff7cc, sunIntensity: 1.04, roadTex: 'asphalt',       roadTint: 0xf2f8ff, accent: 0xffd166, leaf: 0xffc4d6, propStyle: 3 },
    { name: 'VAPOR SUMMIT',    sky: 0x6b58b8, fog: 0x7a65c7, hemiSky: 0xffccf2, hemiGround: 0x302359, sunColor: 0xffb3d9, sunIntensity: 0.98, roadTex: 'asphalt_night', roadTint: 0xfceaff, accent: 0xffd166, leaf: 0xff9ec4, propStyle: 5 },
    { name: 'AMBER CANYON',    sky: 0xd97d54, fog: 0xcc6f47, hemiSky: 0xffd8b5, hemiGround: 0x542c24, sunColor: 0xffe082, sunIntensity: 1.04, roadTex: 'asphalt',       roadTint: 0xfff0e5, accent: 0xffd166, leaf: 0xff9a76, propStyle: 4 },
    { name: 'MINT GLACIER',    sky: 0x88d4d8, fog: 0x79c6cc, hemiSky: 0xe6ffff, hemiGround: 0x3a6470, sunColor: 0xffffff, sunIntensity: 1.02, roadTex: 'asphalt',       roadTint: 0xe8ffff, accent: 0x7ef2c8, leaf: 0xb8f3de, propStyle: 0 },
    { name: 'STARLIGHT ORBIT', sky: 0x121029, fog: 0x191638, hemiSky: 0x9ea3ff, hemiGround: 0x0d0a1f, sunColor: 0xc2d4ff, sunIntensity: 0.86, roadTex: 'asphalt_night', roadTint: 0xe6eaff, accent: 0xb99aff, leaf: 0x7ef2c8, propStyle: 5 },
    { name: 'COSMIC LOFI',     sky: 0x2c113b, fog: 0x38164a, hemiSky: 0xffa3d7, hemiGround: 0x170824, sunColor: 0xffd166, sunIntensity: 0.94, roadTex: 'asphalt_night', roadTint: 0xffe8f5, accent: 0xff7eb3, leaf: 0xffd166, propStyle: 2 },
    { name: 'ASTRAL CROWN',    sky: 0x1b1236, fog: 0x27194d, hemiSky: 0xffeaa7, hemiGround: 0x160d2b, sunColor: 0xfff3b0, sunIntensity: 1.00, roadTex: 'asphalt_night', roadTint: 0xfff5db, accent: 0xffd166, leaf: 0x7ef2c8, propStyle: 5 },
  ];

  const CAM_MODES = [
    { name: 'CHASE',     dist: 11.5, height: 5.4,  lookAhead: 5.0 },
    { name: 'OBBY FAR',  dist: 17.5, height: 10.5, lookAhead: 7.5 },
    { name: 'LOW DRIFT', dist: 8.2,  height: 3.1,  lookAhead: 6.0 },
  ];

  function createDefaultSettings(isTouch) {
    return {
      musicVol: 72,
      sfxVol: 60,
      steerSens: 100,
      graphics: isTouch ? 'medium' : 'high',
      camera: 0,
      touch: 'auto',
      btnScale: 100,
      pedalScale: 100,
    };
  }

  function loadSave(settings) {
    const state = {
      highestStage: 0,
      carId: 'tofu86',
      cassettes: 0,
      cleared: new Set(),
    };
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return state;
      const data = JSON.parse(raw);
      if (data && typeof data === 'object') {
        if (data.settings && typeof data.settings === 'object') Object.assign(settings, data.settings);
        if (typeof data.highestStage === 'number' && Number.isFinite(data.highestStage)) {
          state.highestStage = Math.max(0, Math.min(TOTAL_STAGES - 1, Math.floor(data.highestStage)));
        }
        if (typeof data.carId === 'string' && data.carId) state.carId = data.carId;
        if (Array.isArray(data.cleared)) {
          data.cleared.forEach((n) => {
            if (typeof n === 'number' && n >= 0 && n < TOTAL_STAGES) state.cleared.add(n);
          });
        }
        if (typeof data.cassettes === 'number' && Number.isFinite(data.cassettes)) {
          state.cassettes = Math.max(0, Math.floor(data.cassettes));
        }
      }
    } catch (_) {}
    return state;
  }

  function writeSave(payload) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        settings: payload.settings,
        highestStage: payload.highestStage,
        carId: payload.carId,
        cleared: Array.from(payload.cleared),
        cassettes: payload.cassettes,
      }));
    } catch (_) {}
  }

  return { TOTAL_STAGES, SAVE_KEY, THEMES, CAM_MODES, createDefaultSettings, loadSave, writeSave };
})();
