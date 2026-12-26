// Unified Keyboard & Universal Multi-Touch / Pointer Pedal Controller (iPhone, Android, iPad, Desktop)
window.DRIFT = window.DRIFT || {};

window.DRIFT.Input = (function () {
  function createManager(opts) {
    const { settings, onUnlockAudio, onHotkey } = opts;

    let isTouchDevice =
      ('ontouchstart' in window) ||
      (navigator.maxTouchPoints > 0) ||
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

    const input = { forward: false, backward: false, left: false, right: false, drift: false };
    const keyboardInput = { forward: false, backward: false, left: false, right: false, drift: false };
    const touchBindings = new Map();
    const pointerBindings = new Map();
    const touchPadMap = new Map();
    const touchControlsEl = document.getElementById('touch-controls');

    const touchPadDefs = [
      { id: 'touch-left-btn',  key: 'left' },
      { id: 'touch-right-btn', key: 'right' },
      { id: 'touch-gas-btn',   key: 'forward' },
      { id: 'touch-brake-btn', key: 'backward' },
      { id: 'touch-drift-btn', key: 'drift' },
    ];

    function applyControlScales() {
      const b = Math.max(70, Math.min(140, Number(settings.btnScale) || 100));
      const p = Math.max(70, Math.min(140, Number(settings.pedalScale) || 100));
      settings.btnScale = b;
      settings.pedalScale = p;
      document.documentElement.style.setProperty('--btn-scale', (b / 100).toFixed(2));
      document.documentElement.style.setProperty('--pedal-scale', (p / 100).toFixed(2));
    }

    function updateTouchVisibility() {
      const show = settings.touch === 'on' || (settings.touch === 'auto' && isTouchDevice);
      if (touchControlsEl) touchControlsEl.classList.toggle('hidden', !show);
      document.body.classList.toggle('touch-active', show);
    }

    function syncTouchInput() {
      const activeTouch = new Set(touchBindings.values());
      const activePtr = new Set(pointerBindings.values());
      const keys = ['forward', 'backward', 'left', 'right', 'drift'];
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        const padPressed = activeTouch.has(k) || activePtr.has(k);
        input[k] = keyboardInput[k] || padPressed;
        const el = touchPadMap.get(k);
        if (el) el.classList.toggle('pressed', padPressed);
      }
    }

    function clearInputs() {
      touchBindings.clear();
      pointerBindings.clear();
      keyboardInput.forward = keyboardInput.backward = keyboardInput.left = keyboardInput.right = keyboardInput.drift = false;
      syncTouchInput();
    }

    function findPadKeyAt(clientX, clientY, slop) {
      const pad = slop || 0;
      for (let i = 0; i < touchPadDefs.length; i++) {
        const el = touchPadMap.get(touchPadDefs[i].key);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (clientX >= r.left - pad && clientX <= r.right + pad && clientY >= r.top - pad && clientY <= r.bottom + pad) {
          return touchPadDefs[i].key;
        }
      }
      return null;
    }

    function isNearPad(keyName, clientX, clientY, slop) {
      const el = touchPadMap.get(keyName);
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 &&
        clientX >= r.left - slop && clientX <= r.right + slop &&
        clientY >= r.top - slop && clientY <= r.bottom + slop;
    }

    function pruneEndedTouches(touchList) {
      const liveIds = new Set();
      if (touchList) {
        for (let i = 0; i < touchList.length; i++) liveIds.add(touchList[i].identifier);
      }
      for (const id of Array.from(touchBindings.keys())) {
        if (!liveIds.has(id)) touchBindings.delete(id);
      }
    }

    const unlockSafe = () => { if (onUnlockAudio) onUnlockAudio(); };
    window.addEventListener('pointerdown', unlockSafe, { once: true });
    window.addEventListener('touchstart', () => {
      unlockSafe();
      if (!isTouchDevice) { isTouchDevice = true; updateTouchVisibility(); }
    }, { passive: true, once: true });

    if (touchControlsEl) touchControlsEl.addEventListener('contextmenu', (e) => e.preventDefault());

    touchPadDefs.forEach((def) => {
      const el = document.getElementById(def.id);
      if (!el) return;
      touchPadMap.set(def.key, el);
      el.addEventListener('contextmenu', (e) => e.preventDefault());

      el.addEventListener('touchstart', (e) => {
        e.preventDefault();
        unlockSafe();
        for (let i = 0; i < e.changedTouches.length; i++) touchBindings.set(e.changedTouches[i].identifier, def.key);
        pruneEndedTouches(e.touches);
        syncTouchInput();
      }, { passive: false });

      el.addEventListener('touchmove', (e) => {
        e.preventDefault();
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (!touchBindings.has(t.identifier)) continue;
          const overKey = findPadKeyAt(t.clientX, t.clientY, 4);
          if (overKey) touchBindings.set(t.identifier, overKey);
          else if (!isNearPad(touchBindings.get(t.identifier), t.clientX, t.clientY, 36)) touchBindings.delete(t.identifier);
        }
        pruneEndedTouches(e.touches);
        syncTouchInput();
      }, { passive: false });

      const onTouchEnd = (e) => {
        e.preventDefault();
        for (let i = 0; i < e.changedTouches.length; i++) touchBindings.delete(e.changedTouches[i].identifier);
        pruneEndedTouches(e.touches);
        syncTouchInput();
      };
      el.addEventListener('touchend', onTouchEnd, { passive: false });
      el.addEventListener('touchcancel', onTouchEnd, { passive: false });

      const releasePtr = (e) => {
        if (e.pointerType === 'touch') return;
        if (pointerBindings.delete(e.pointerId)) syncTouchInput();
      };
      el.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch') return;
        e.preventDefault();
        unlockSafe();
        pointerBindings.set(e.pointerId, def.key);
        syncTouchInput();
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      });
      el.addEventListener('pointerup', releasePtr);
      el.addEventListener('pointercancel', releasePtr);
      el.addEventListener('lostpointercapture', releasePtr);
    });

    const onGlobalTouchEnd = (e) => {
      if (touchBindings.size === 0) return;
      for (let i = 0; i < e.changedTouches.length; i++) touchBindings.delete(e.changedTouches[i].identifier);
      pruneEndedTouches(e.touches);
      syncTouchInput();
    };
    window.addEventListener('touchend', onGlobalTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onGlobalTouchEnd, { passive: true });

    window.addEventListener('keydown', (e) => {
      const k = e.code;
      if (k === 'KeyW' || k === 'ArrowUp')    { keyboardInput.forward = true;  syncTouchInput(); }
      if (k === 'KeyS' || k === 'ArrowDown')  { keyboardInput.backward = true; syncTouchInput(); }
      if (k === 'KeyA' || k === 'ArrowLeft')  { keyboardInput.left = true;     syncTouchInput(); }
      if (k === 'KeyD' || k === 'ArrowRight') { keyboardInput.right = true;    syncTouchInput(); }
      if (k === 'Space' || k === 'ShiftLeft' || k === 'ShiftRight') {
        keyboardInput.drift = true;
        syncTouchInput();
        if (onHotkey) onHotkey('space_prevent', e);
      }
      if (!e.repeat && onHotkey) onHotkey(k, e);
    });

    window.addEventListener('keyup', (e) => {
      const k = e.code;
      if (k === 'KeyW' || k === 'ArrowUp')    { keyboardInput.forward = false;  syncTouchInput(); }
      if (k === 'KeyS' || k === 'ArrowDown')  { keyboardInput.backward = false; syncTouchInput(); }
      if (k === 'KeyA' || k === 'ArrowLeft')  { keyboardInput.left = false;     syncTouchInput(); }
      if (k === 'KeyD' || k === 'ArrowRight') { keyboardInput.right = false;    syncTouchInput(); }
      if (k === 'Space' || k === 'ShiftLeft' || k === 'ShiftRight') { keyboardInput.drift = false; syncTouchInput(); }
    });

    window.addEventListener('blur', clearInputs);
    document.addEventListener('visibilitychange', () => { if (document.hidden) clearInputs(); });

    applyControlScales();
    updateTouchVisibility();

    return {
      input,
      get isTouchDevice() { return isTouchDevice; },
      clearInputs,
      syncTouchInput,
      updateTouchVisibility,
      applyControlScales,
    };
  }

  return { createManager };
})();
