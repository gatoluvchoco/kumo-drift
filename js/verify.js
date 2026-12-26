// Automated 300-stage integrity verifier (call window.DRIFT.verifyAllStages() in console or browser test)
window.DRIFT = window.DRIFT || {};

window.DRIFT.verifyAllStages = function () {
  const S = window.DRIFT.Stages;
  const errors = [];
  if (!S || !Array.isArray(S.STAGE_META) || !Array.isArray(S.STAGE_ANCHORS)) {
    return { ok: false, checked: 0, errors: ['Stages module not loaded'] };
  }
  const N = S.TOTAL_STAGES;
  if (S.STAGE_META.length !== N) errors.push(`Expected ${N} STAGE_META, got ${S.STAGE_META.length}`);
  if (S.STAGE_ANCHORS.length !== N + 1) errors.push(`Expected ${N + 1} STAGE_ANCHORS, got ${S.STAGE_ANCHORS.length}`);

  for (let i = 0; i < N; i++) {
    const a = S.STAGE_ANCHORS[i];
    const b = S.STAGE_ANCHORS[i + 1];
    if (!Number.isFinite(a.x) || !Number.isFinite(a.y) || !Number.isFinite(a.z)) {
      errors.push(`Stage ${i + 1}: non-finite start anchor`);
    }
    if (b.z >= a.z - 40) {
      errors.push(`Stage ${i + 1}: invalid Z progression (${a.z} -> ${b.z})`);
    }
    if (i < 20) {
      for (let j = 0; j < i; j++) {
        if (S.STAGE_META[i].arch === S.STAGE_META[j].arch) {
          errors.push(`Intro stages ${j + 1} and ${i + 1} duplicate archetype ${S.STAGE_META[i].arch}`);
        }
      }
    }
  }

  // Verify every required global module is wired cleanly
  ['Config', 'Textures', 'Audio', 'Cars', 'Particles', 'Props', 'Stages', 'Physics', 'Input', 'UI'].forEach((mod) => {
    if (!window.DRIFT[mod]) errors.push(`Missing window.DRIFT.${mod}`);
  });

  return { ok: errors.length === 0, checked: N, errors };
};
