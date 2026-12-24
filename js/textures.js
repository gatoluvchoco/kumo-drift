// Procedural blocky/pixel-art CanvasTextures for a cozy lofi voxel aesthetic
window.DRIFT = window.DRIFT || {};

window.DRIFT.Textures = (function () {
  const cache = {};

  function makePixelCanvas(w, h, drawFn) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestMipmapLinearFilter;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function get(name, repeatX, repeatY) {
    const base = getBase(name);
    if (repeatX === undefined && repeatY === undefined) return base;
    const clone = base.clone();
    clone.needsUpdate = true;
    clone.repeat.set(repeatX || 1, repeatY || 1);
    return clone;
  }

  function getBase(name) {
    if (cache[name]) return cache[name];

    let tex;
    switch (name) {
      case 'asphalt':
        tex = makePixelCanvas(32, 32, (ctx, w, h) => {
          ctx.fillStyle = '#3b3348';
          ctx.fillRect(0, 0, w, h);
          // subtle blocky pixel grain
          const shades = ['#342c40', '#443b54', '#383044', '#4b415c'];
          for (let y = 0; y < h; y += 2) {
            for (let x = 0; x < w; x += 2) {
              if (((x * 7 + y * 13) % 11) < 4) {
                ctx.fillStyle = shades[(x + y) % shades.length];
                ctx.fillRect(x, y, 2, 2);
              }
            }
          }
          // subtle tile grid seam
          ctx.fillStyle = 'rgba(255, 240, 224, 0.06)';
          ctx.fillRect(0, 0, w, 1);
          ctx.fillRect(0, 0, 1, h);
        });
        break;

      case 'asphalt_night':
        tex = makePixelCanvas(32, 32, (ctx, w, h) => {
          ctx.fillStyle = '#242038';
          ctx.fillRect(0, 0, w, h);
          const shades = ['#1d192e', '#2d2847', '#352f54'];
          for (let y = 0; y < h; y += 2) {
            for (let x = 0; x < w; x += 2) {
              if (((x * 11 + y * 5) % 9) < 3) {
                ctx.fillStyle = shades[(x * 3 + y) % shades.length];
                ctx.fillRect(x, y, 2, 2);
              }
            }
          }
          ctx.fillStyle = 'rgba(126, 242, 200, 0.08)';
          ctx.fillRect(0, 0, w, 1);
          ctx.fillRect(0, 0, 1, h);
        });
        break;

      case 'wood':
        tex = makePixelCanvas(32, 32, (ctx, w, h) => {
          ctx.fillStyle = '#9e6b4f';
          ctx.fillRect(0, 0, w, h);
          for (let y = 0; y < h; y += 8) {
            ctx.fillStyle = y % 16 === 0 ? '#a87458' : '#946146';
            ctx.fillRect(0, y, w, 7);
            ctx.fillStyle = '#6f4531';
            ctx.fillRect(0, y + 7, w, 1);
          }
          ctx.fillStyle = '#7d4f38';
          ctx.fillRect(10, 0, 1, 8);
          ctx.fillRect(24, 8, 1, 8);
          ctx.fillRect(6, 16, 1, 8);
          ctx.fillRect(20, 24, 1, 8);
        });
        break;

      case 'ice':
        tex = makePixelCanvas(32, 32, (ctx, w, h) => {
          ctx.fillStyle = '#b9ecff';
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#d8f6ff';
          ctx.fillRect(2, 2, 12, 4);
          ctx.fillRect(18, 14, 10, 4);
          ctx.fillRect(6, 24, 14, 3);
          ctx.fillStyle = '#96daf5';
          ctx.fillRect(0, 0, w, 2);
          ctx.fillRect(0, 0, 2, h);
        });
        break;

      case 'boost':
        tex = makePixelCanvas(32, 32, (ctx, w, h) => {
          ctx.fillStyle = '#291e38';
          ctx.fillRect(0, 0, w, h);
          // glowing neon chevrons pointing along -Z (up on canvas)
          ctx.fillStyle = '#7ef2c8';
          for (let row = 0; row < 2; row++) {
            const oy = row * 16;
            for (let i = 0; i < 8; i++) {
              ctx.fillRect(14 - i * 2, oy + 4 + i, 4, 4);
              ctx.fillRect(14 + i * 2, oy + 4 + i, 4, 4);
            }
          }
          ctx.fillStyle = '#ff9a76';
          ctx.fillRect(0, 0, 2, h);
          ctx.fillRect(w - 2, 0, 2, h);
        });
        break;

      case 'bounce':
        tex = makePixelCanvas(32, 32, (ctx, w, h) => {
          ctx.fillStyle = '#302242';
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = '#ff7eb3';
          ctx.lineWidth = 4;
          ctx.strokeRect(4, 4, 24, 24);
          ctx.fillStyle = '#ffd166';
          ctx.fillRect(11, 11, 10, 10);
        });
        break;

      case 'crumble':
        tex = makePixelCanvas(32, 32, (ctx, w, h) => {
          ctx.fillStyle = '#e08b5c';
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#f3b07c';
          ctx.fillRect(2, 2, 28, 28);
          // pixel cracks
          ctx.fillStyle = '#5c2f24';
          ctx.fillRect(6, 6, 4, 2);
          ctx.fillRect(10, 8, 2, 6);
          ctx.fillRect(12, 14, 8, 2);
          ctx.fillRect(20, 16, 2, 8);
          ctx.fillRect(14, 6, 2, 8);
          ctx.fillRect(22, 6, 4, 2);
        });
        break;

      case 'checker':
        tex = makePixelCanvas(32, 32, (ctx, w, h) => {
          for (let y = 0; y < 4; y++) {
            for (let x = 0; x < 4; x++) {
              ctx.fillStyle = (x + y) % 2 === 0 ? '#fff5e6' : '#2a1f36';
              ctx.fillRect(x * 8, y * 8, 8, 8);
            }
          }
        });
        break;

      case 'curb':
        tex = makePixelCanvas(32, 16, (ctx, w, h) => {
          ctx.fillStyle = '#ff9a76';
          ctx.fillRect(0, 0, 16, h);
          ctx.fillStyle = '#fff5e6';
          ctx.fillRect(16, 0, 16, h);
        });
        break;

      case 'grass_lofi':
        tex = makePixelCanvas(32, 32, (ctx, w, h) => {
          ctx.fillStyle = '#6da687';
          ctx.fillRect(0, 0, w, h);
          const shades = ['#5f9678', '#7cb897', '#89c4a2'];
          for (let y = 0; y < h; y += 4) {
            for (let x = 0; x < w; x += 4) {
              if ((x + y * 3) % 8 === 0) {
                ctx.fillStyle = shades[(x + y) % shades.length];
                ctx.fillRect(x, y, 4, 4);
              }
            }
          }
        });
        break;

      default:
        tex = makePixelCanvas(16, 16, (ctx, w, h) => {
          ctx.fillStyle = '#888';
          ctx.fillRect(0, 0, w, h);
        });
    }

    cache[name] = tex;
    return tex;
  }

  return { get };
})();
