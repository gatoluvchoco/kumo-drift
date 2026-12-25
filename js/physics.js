// Smooth, Realistic, Easy-to-Control Drift Physics & Obby Interactions
window.DRIFT = window.DRIFT || {};

window.DRIFT.Physics = (function () {
  function createController(world, particles, audio) {
    const state = {
      x: 0,
      y: 0.2,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      yaw: 0, // 0 faces -Z
      yawRate: 0,
      steerSmooth: 0, // -1..+1 smoothly interpolated steering wheel
      grounded: true,
      onIce: false,
      isDrifting: false,
      driftCharge: 0, // 0..3
      driftTier: 0,   // 0, 1, 2, 3
      driftComboPts: 0,
      boostTimer: 0,
      boostCooldown: 0,
      bounceCooldown: 0,
      steerVisual: 0,
      rollVisual: 0,
      pitchVisual: 0,
      wheelSpin: 0,
      speed: 0,
      skidAccum: 0,
      smokeAccum: 0,
      steerSensitivity: 1.0,
    };

    const GRAVITY = 40;
    const BASE_MAX_SPEED = 36;
    const BOOST_MAX_SPEED = 54;
    const ACCEL = 28;
    const BRAKE_ACCEL = 42;
    const REVERSE_MAX = 15;
    const CAR_RADIUS = 1.1;

    function resetTo(x, y, z, yaw) {
      state.x = x;
      state.y = y + 0.05;
      state.z = z;
      state.vx = 0;
      state.vy = 0;
      state.vz = 0;
      state.yaw = yaw || 0;
      state.yawRate = 0;
      state.steerSmooth = 0;
      state.grounded = true;
      state.isDrifting = false;
      state.driftCharge = 0;
      state.driftTier = 0;
      state.driftComboPts = 0;
      state.boostTimer = 0;
      state.boostCooldown = 0;
      state.bounceCooldown = 0;
      state.rollVisual = 0;
      state.pitchVisual = 0;
    }

    function getSurfaceHeightAt(s, px, pz) {
      if (s.type === 'crumble' && s.crumbleState === 'fallen') return null;
      const halfW = s.w / 2 + 0.65;
      const halfD = s.d / 2 + 0.65;
      if (Math.abs(px - s.x) > halfW || Math.abs(pz - s.z) > halfD) return null;

      if (s.type === 'ramp') {
        let t = 0;
        if (s.dir === '-z') {
          t = (s.z + s.d / 2 - pz) / s.d;
        } else if (s.dir === '+z') {
          t = (pz - (s.z - s.d / 2)) / s.d;
        } else if (s.dir === '+x') {
          t = (px - (s.x - s.w / 2)) / s.w;
        } else if (s.dir === '-x') {
          t = (s.x + s.w / 2 - px) / s.w;
        }
        t = Math.max(0, Math.min(1, t));
        return s.yStart + (s.yEnd - s.yStart) * t;
      }
      return s.y;
    }

    function update(dt, input, callbacks) {
      if (state.boostCooldown > 0) state.boostCooldown -= dt;
      if (state.bounceCooldown > 0) state.bounceCooldown -= dt;
      if (state.boostTimer > 0) state.boostTimer -= dt;

      const throttle = (input.forward ? 1 : 0) - (input.backward ? 1 : 0);
      const rawSteer = (input.left ? 1 : 0) - (input.right ? 1 : 0);
      const wantDrift = !!input.drift;

      // Smooth, realistic steering wheel ramp-in & crisp self-centering return!
      const steerSpeed = rawSteer !== 0 ? 6.2 : 10.5;
      state.steerSmooth += (rawSteer - state.steerSmooth) * Math.min(1, dt * steerSpeed);
      if (Math.abs(state.steerSmooth) < 0.005 && rawSteer === 0) state.steerSmooth = 0;

      // Forward & Right basis vectors (yaw = 0 -> -Z)
      const fwdX = -Math.sin(state.yaw);
      const fwdZ = -Math.cos(state.yaw);
      const rightX = Math.cos(state.yaw);
      const rightZ = -Math.sin(state.yaw);

      let fwdSpeed = state.vx * fwdX + state.vz * fwdZ;
      let latSpeed = state.vx * rightX + state.vz * rightZ;
      const horizSpeed = Math.hypot(state.vx, state.vz);
      const activeMax = state.boostTimer > 0 ? BOOST_MAX_SPEED : BASE_MAX_SPEED;

      // Drift state (only triggers when moving at reasonable speed and holding Space)
      const canDrift = state.grounded && wantDrift && fwdSpeed > 8 && (Math.abs(state.steerSmooth) > 0.08 || Math.abs(latSpeed) > 3.0);
      const wasDrifting = state.isDrifting;
      state.isDrifting = canDrift;

      // Speed-sensitive realistic Ackermann-style steering:
      // Responsive at low/medium speeds, calm & steady at high speeds!
      const lowSpeedRamp = Math.min(1, horizSpeed / 7.5);
      const highSpeedCalm = 1.0 - Math.min(0.32, (horizSpeed / BASE_MAX_SPEED) * 0.32);
      const reverseSign = fwdSpeed < -0.5 ? -1 : 1;
      const maxYawRate = (state.grounded
        ? (state.isDrifting ? 2.15 : 1.75) * highSpeedCalm
        : 0.7) * (state.steerSensitivity || 1.0);

      const targetYawRate = state.steerSmooth * maxYawRate * lowSpeedRamp * reverseSign;
      // Smooth angular inertia so turning feels weighty & predictable, never twitchy
      state.yawRate += (targetYawRate - state.yawRate) * Math.min(1, dt * (state.isDrifting ? 7.5 : 11.5));
      state.yaw += state.yawRate * dt;

      // Recompute basis after yaw update
      const nFwdX = -Math.sin(state.yaw);
      const nFwdZ = -Math.cos(state.yaw);
      const nRightX = Math.cos(state.yaw);
      const nRightZ = -Math.sin(state.yaw);

      fwdSpeed = state.vx * nFwdX + state.vz * nFwdZ;
      latSpeed = state.vx * nRightX + state.vz * nRightZ;

      if (state.grounded) {
        // Progressive acceleration (strong torque off the line, smooth near top speed)
        if (throttle > 0) {
          const speedRatio = Math.max(0, Math.min(1, fwdSpeed / activeMax));
          const torqueCurve = 1.15 - speedRatio * 0.45;
          fwdSpeed += ACCEL * torqueCurve * dt;
        } else if (throttle < 0) {
          if (fwdSpeed > 1.5) {
            fwdSpeed -= BRAKE_ACCEL * dt;
          } else {
            fwdSpeed += ACCEL * 0.65 * throttle * dt;
          }
        } else {
          // Smooth natural rolling resistance
          const drag = state.onIce ? 0.45 : 1.85;
          fwdSpeed *= Math.max(0, 1 - drag * dt);
          if (Math.abs(fwdSpeed) < 0.15) fwdSpeed = 0;
        }

        // Gentle boost maintenance
        if (state.boostTimer > 0) {
          fwdSpeed = Math.max(fwdSpeed, activeMax * 0.85);
        }

        if (fwdSpeed > activeMax) {
          fwdSpeed += (activeMax - fwdSpeed) * Math.min(1, dt * 3.5);
        }
        if (fwdSpeed < -REVERSE_MAX) fwdSpeed = -REVERSE_MAX;

        // Realistic lateral tire grip:
        // Normal driving = high grip (tracks cleanly like a real street car!)
        // Drift = controlled rear slip with natural stability cap
        let latGrip = 13.5;
        if (state.onIce) latGrip = state.isDrifting ? 1.4 : 2.3;
        else if (state.isDrifting) latGrip = 3.2;

        latSpeed *= Math.max(0, 1 - latGrip * dt);

        // Gentle drift slip assist so holding Space+Steer holds a graceful controllable arc
        if (state.isDrifting && Math.abs(state.steerSmooth) > 0.1) {
          latSpeed += state.steerSmooth * 5.2 * dt;
          latSpeed = Math.max(-13.5, Math.min(13.5, latSpeed));
        }

        state.vx = nFwdX * fwdSpeed + nRightX * latSpeed;
        state.vz = nFwdZ * fwdSpeed + nRightZ * latSpeed;
      } else {
        // Minimal air drag
        state.vx *= Math.max(0, 1 - 0.12 * dt);
        state.vz *= Math.max(0, 1 - 0.12 * dt);
      }

      // Drift Boost Charging & Scoring
      const slipMag = Math.abs(latSpeed);
      if ((state.isDrifting || (state.onIce && slipMag > 4.2)) && state.grounded && horizSpeed > 9) {
        state.driftCharge = Math.min(3.0, state.driftCharge + dt * (1.0 + slipMag * 0.05));
        const ptsGain = Math.round((12 + slipMag * 2.5) * (1 + state.driftTier * 0.5) * dt * 10);
        state.driftComboPts += ptsGain;

        if (state.driftCharge >= 2.2) state.driftTier = 3;
        else if (state.driftCharge >= 1.35) state.driftTier = 2;
        else if (state.driftCharge >= 0.6) state.driftTier = 1;
        else state.driftTier = 0;

        // Voxel tire smoke, sparks & skidmarks
        state.smokeAccum += dt;
        state.skidAccum += dt;
        const rearOffset = 1.25;
        const wheelSpread = 0.95;
        const rx = state.x - nFwdX * rearOffset;
        const rz = state.z - nFwdZ * rearOffset;

        if (state.smokeAccum > 0.048) {
          state.smokeAccum = 0;
          const smokeCol = state.onIce ? 0xd8f6ff : 0xfff0e6;
          particles.spawnSmoke(rx - nRightX * wheelSpread, state.y + 0.25, rz - nRightZ * wheelSpread, smokeCol);
          particles.spawnSmoke(rx + nRightX * wheelSpread, state.y + 0.25, rz + nRightZ * wheelSpread, smokeCol);
          if (state.driftTier >= 1) {
            const sparkCol = state.driftTier === 3 ? 0x7ef2c8 : state.driftTier === 2 ? 0xff7eb3 : 0xffd166;
            particles.spawnSpark(rx - nRightX * wheelSpread, state.y + 0.2, rz - nRightZ * wheelSpread, sparkCol, state.vx, state.vz);
            particles.spawnSpark(rx + nRightX * wheelSpread, state.y + 0.2, rz + nRightZ * wheelSpread, sparkCol, state.vx, state.vz);
          }
        }
        if (state.skidAccum > 0.038 && !state.onIce) {
          state.skidAccum = 0;
          particles.addSkid(rx - nRightX * wheelSpread, state.y, rz - nRightZ * wheelSpread, state.yaw);
          particles.addSkid(rx + nRightX * wheelSpread, state.y, rz + nRightZ * wheelSpread, state.yaw);
        }
      } else if (wasDrifting && !state.isDrifting) {
        if (state.driftTier >= 1 && state.grounded) {
          const boostPower = state.driftTier === 3 ? 50 : state.driftTier === 2 ? 45 : 40;
          const boostDur = state.driftTier === 3 ? 1.1 : state.driftTier === 2 ? 0.8 : 0.55;
          state.boostTimer = Math.max(state.boostTimer, boostDur);
          state.vx = nFwdX * boostPower;
          state.vz = nFwdZ * boostPower;
          audio.playBoost();
          if (callbacks && callbacks.onDriftBanked && state.driftComboPts > 0) {
            callbacks.onDriftBanked(state.driftComboPts, state.driftTier);
          }
        } else if (state.driftComboPts > 40 && callbacks && callbacks.onDriftBanked) {
          callbacks.onDriftBanked(state.driftComboPts, 0);
        }
        state.driftCharge = 0;
        state.driftTier = 0;
        state.driftComboPts = 0;
      } else if (!state.isDrifting) {
        state.driftCharge = Math.max(0, state.driftCharge - dt * 1.8);
        if (state.driftCharge <= 0.01) {
          state.driftTier = 0;
          state.driftComboPts = 0;
        }
      }

      // Gravity & Integrate position (track prevY for anti-tunneling!)
      const prevX = state.x;
      const prevY = state.y;
      const prevZ = state.z;
      state.vy -= GRAVITY * dt;
      state.x += state.vx * dt;
      state.y += state.vy * dt;
      state.z += state.vz * dt;

      // Swept Surface Collision Detection (prevents falling through OR clipping inside roads!)
      let bestSurf = null;
      let bestY = -Infinity;
      for (let i = 0; i < world.surfaces.length; i++) {
        const s = world.surfaces[i];
        const sy = getSurfaceHeightAt(s, state.x, state.z);
        if (sy === null) continue;
        // Accept surface if car was near/above it before this step OR within step-up tolerance
        const wasAboveOrNear = prevY >= sy - 0.95;
        const withinStepUp = sy <= state.y + 1.45;
        if ((wasAboveOrNear || withinStepUp) && sy > bestY) {
          bestY = sy;
          bestSurf = s;
        }
      }

      const snapMargin = state.grounded ? 0.65 : 0.42;
      const crossedDownward = bestSurf && prevY >= bestY - 0.95 && state.y <= bestY + snapMargin && state.vy <= 1.5;
      if (bestSurf && (crossedDownward || (state.y <= bestY + snapMargin && state.y >= bestY - 1.5 && state.vy <= 1.5))) {
        if (!state.grounded && state.vy < -8) {
          state.pitchVisual = -0.11;
        }
        state.y = bestY;
        state.vy = 0;
        state.grounded = true;
        state.onIce = !!bestSurf.ice;

        if (bestSurf.type === 'moving') {
          state.x += bestSurf.vx * dt;
          state.z += bestSurf.vz * dt;
          if (bestSurf.vy) state.y = bestSurf.y;
        }
        if (bestSurf.type === 'crumble' && bestSurf.crumbleState === 'solid') {
          bestSurf.crumbleState = 'shaking';
          bestSurf.crumbleTimer = 0;
        }
      } else {
        state.grounded = false;
        state.onIce = false;
      }

      // Solid Side-Face Collision for Road Slabs (blocks clipping into sides of higher islands, never blocks ramp crests!)
      for (let i = 0; i < world.surfaces.length; i++) {
        const s = world.surfaces[i];
        if (s.type === 'ramp') continue;
        if (s.type === 'crumble' && s.crumbleState === 'fallen') continue;
        const thick = s.thickness || 2.0;
        // Only collide with side faces when genuinely below the driving deck (never near a ramp crest!)
        const sideClearance = (bestSurf && bestSurf.type === 'ramp') ? 1.35 : 0.75;
        if (state.y >= s.y - sideClearance || state.y + 1.35 <= s.y - thick) continue;
        const hw = s.w / 2 + CAR_RADIUS * 0.8;
        const hd = s.d / 2 + CAR_RADIUS * 0.8;
        const dx = state.x - s.x;
        const dz = state.z - s.z;
        if (Math.abs(dx) < hw && Math.abs(dz) < hd) {
          const penX = hw - Math.abs(dx);
          const penZ = hd - Math.abs(dz);
          if (penX < penZ) {
            state.x += dx > 0 ? penX : -penX;
            if ((dx > 0 && state.vx < 0) || (dx < 0 && state.vx > 0)) state.vx *= -0.15;
          } else {
            state.z += dz > 0 ? penZ : -penZ;
            if ((dz > 0 && state.vz < 0) || (dz < 0 && state.vz > 0)) state.vz *= -0.15;
          }
        }
      }

      // Smooth Wall/Curb Sliding (no wild pinball bounce!)
      for (let i = 0; i < world.walls.length; i++) {
        const w = world.walls[i];
        if (state.y + 1.4 < w.y - w.h / 2 || state.y > w.y + w.h / 2 + 0.6) continue;
        const hw = w.w / 2 + CAR_RADIUS;
        const hd = w.d / 2 + CAR_RADIUS;
        const dx = state.x - w.x;
        const dz = state.z - w.z;
        if (Math.abs(dx) < hw && Math.abs(dz) < hd) {
          const penX = hw - Math.abs(dx);
          const penZ = hd - Math.abs(dz);
          if (penX < penZ) {
            state.x += dx > 0 ? penX : -penX;
            // Slide along the wall rather than bouncing violently
            if ((dx > 0 && state.vx < 0) || (dx < 0 && state.vx > 0)) {
              state.vx *= -0.12;
            }
            state.vz *= 0.92;
          } else {
            state.z += dz > 0 ? penZ : -penZ;
            if ((dz > 0 && state.vz < 0) || (dz < 0 && state.vz > 0)) {
              state.vz *= -0.12;
            }
            state.vx *= 0.92;
          }
        }
      }

      // Sliding Piston Bumper collisions
      for (let i = 0; i < world.pistons.length; i++) {
        const p = world.pistons[i];
        if (state.y + 1.4 < p.y - p.h / 2 || state.y > p.y + p.h / 2 + 0.4) continue;
        const hw = p.w / 2 + CAR_RADIUS;
        const hd = p.d / 2 + CAR_RADIUS;
        const dx = state.x - p.x;
        const dz = state.z - p.z;
        if (Math.abs(dx) < hw && Math.abs(dz) < hd) {
          const penX = hw - Math.abs(dx);
          const penZ = hd - Math.abs(dz);
          if (penX < penZ) {
            state.x += dx > 0 ? penX : -penX;
            state.vx = p.vx * 1.25 + (dx > 0 ? 10 : -10);
          } else {
            state.z += dz > 0 ? penZ : -penZ;
            state.vz = p.vz * 1.25 + (dz > 0 ? 10 : -10);
          }
        }
      }

      // Realistic Rotating Spin-Stick (Sweeper Arm) Collision
      // Exact Three.js Y-rotation inverse transform + realistic tangential velocity & angular knock!
      for (let i = 0; i < world.sweepers.length; i++) {
        const sw = world.sweepers[i];
        if (Math.abs(state.y + 0.65 - sw.y) > 1.7) continue;
        const rx = state.x - sw.x;
        const rz = state.z - sw.z;

        // Exact inverse of Three.js rotation.y = sw.angle:
        // Forward: wx = lx*cos(a) + lz*sin(a), wz = -lx*sin(a) + lz*cos(a)
        // Inverse: lx = rx*cos(a) - rz*sin(a), lz = rx*sin(a) + rz*cos(a)
        const c = Math.cos(sw.angle);
        const s = Math.sin(sw.angle);
        const lx = rx * c - rz * s;
        const lz = rx * s + rz * c;

        // 1) Center hub solid collision
        const hubDist = Math.hypot(rx, rz);
        const minHub = (sw.hubRadius || 1.2) + CAR_RADIUS;
        if (hubDist < minHub && hubDist > 0.001) {
          const nx = rx / hubDist;
          const nz = rz / hubDist;
          const pen = minHub - hubDist;
          state.x += nx * pen;
          state.z += nz * pen;
          const vn = state.vx * nx + state.vz * nz;
          if (vn < 0) {
            state.vx -= nx * vn * 1.2;
            state.vz -= nz * vn * 1.2;
          }
          continue;
        }

        // 2) Rotating bar closest-point-on-segment collision (zero clipping, exact visual match!)
        const clampedX = Math.max(-sw.halfLen, Math.min(sw.halfLen, lx));
        const dxL = lx - clampedX;
        const dzL = lz;
        const distL = Math.hypot(dxL, dzL);
        const minBarDist = (sw.halfThick || 0.58) + CAR_RADIUS;

        if (distL < minBarDist) {
          // Local normal pushing car cleanly out of the bar
          let nlx = 0, nlz = 1;
          if (distL > 0.001) {
            nlx = dxL / distL;
            nlz = dzL / distL;
          } else {
            nlz = lz >= 0 ? 1 : -1;
          }

          // Convert local normal back to world space
          const nwx = nlx * c + nlz * s;
          const nwz = -nlx * s + nlz * c;

          // Push car cleanly outside the bar
          const pen = minBarDist - distL + 0.06;
          state.x += nwx * pen;
          state.z += nwz * pen;

          // Realistic tangential velocity of the bar at contact point (clampedX, 0):
          // d/dt (clampedX*cos(a), -clampedX*sin(a)) = (-clampedX*sin(a)*w, -clampedX*cos(a)*w)
          const barVx = -clampedX * s * sw.speed;
          const barVz = -clampedX * c * sw.speed;

          // Relative velocity along contact normal
          const relVn = (state.vx - barVx) * nwx + (state.vz - barVz) * nwz;
          if (relVn < 0) {
            const restitution = 0.45;
            const impulse = -(1 + restitution) * relVn;
            state.vx += nwx * impulse;
            state.vz += nwz * impulse;
            // Realistic slight chassis spin & suspension jolt from being clipped!
            state.yawRate += Math.max(-2.6, Math.min(2.6, (clampedX / sw.halfLen) * sw.speed * 1.1));
            state.rollVisual += (nlz > 0 ? 0.12 : -0.12);
          }
        }
      }

      // Boost Pads
      if (state.boostCooldown <= 0) {
        for (let i = 0; i < world.boosts.length; i++) {
          const b = world.boosts[i];
          if (
            Math.abs(state.x - b.x) < b.w / 2 + 1.1 &&
            Math.abs(state.z - b.z) < b.d / 2 + 1.1 &&
            Math.abs(state.y - b.y) < 1.8
          ) {
            state.vx = b.dirX * b.power;
            state.vz = b.dirZ * b.power;
            if (b.lift > 0) {
              state.vy = b.lift;
              state.grounded = false;
            }
            state.boostTimer = 0.85;
            state.boostCooldown = 0.45;
            audio.playBoost();
            particles.spawnSpark(state.x, state.y + 0.4, state.z, 0x7ef2c8, state.vx, state.vz);
            break;
          }
        }
      }

      // Bounce Pads
      if (state.bounceCooldown <= 0) {
        for (let i = 0; i < world.bounces.length; i++) {
          const bp = world.bounces[i];
          if (
            Math.abs(state.x - bp.x) < bp.w / 2 + 1.1 &&
            Math.abs(state.z - bp.z) < bp.d / 2 + 1.1 &&
            Math.abs(state.y - bp.y) < 1.8
          ) {
            state.vy = bp.lift;
            state.vx = bp.fwdX;
            state.vz = bp.fwdZ;
            state.grounded = false;
            state.bounceCooldown = 0.45;
            audio.playBounce();
            particles.spawnSpark(state.x, state.y + 0.4, state.z, 0xff7eb3, state.vx, state.vz);
            break;
          }
        }
      }

      // Pinball Bumpers (bouncy radial knockback + pop!)
      if (world.bumpers) {
        for (let i = 0; i < world.bumpers.length; i++) {
          const bm = world.bumpers[i];
          if (Math.abs(state.y + 0.6 - bm.y) > 2.2) continue;
          const dx = state.x - bm.x;
          const dz = state.z - bm.z;
          const dist = Math.hypot(dx, dz);
          const minDist = bm.radius + CAR_RADIUS;
          if (dist < minDist && dist > 0.001) {
            const nx = dx / dist;
            const nz = dz / dist;
            state.x = bm.x + nx * (minDist + 0.1);
            state.z = bm.z + nz * (minDist + 0.1);
            const kick = bm.power || 26;
            state.vx = nx * kick;
            state.vz = nz * kick;
            state.yawRate += (nx > 0 ? 2.2 : -2.2);
            bm.popTimer = 0.25;
            audio.playBounce();
            particles.spawnSpark(state.x, state.y + 0.6, state.z, 0xffd166, state.vx, state.vz);
          }
        }
      }

      // Crosswind Fan Zones (sideways gust pushing car across the road!)
      if (world.windZones) {
        for (let i = 0; i < world.windZones.length; i++) {
          const wz = world.windZones[i];
          if (
            Math.abs(state.x - wz.x) < wz.w / 2 + 2.0 &&
            Math.abs(state.z - wz.z) < wz.d / 2 &&
            Math.abs(state.y - wz.y) < 6.0
          ) {
            state.vx += wz.forceX * dt;
            if (Math.random() < 0.28) {
              particles.spawnSmoke(state.x, state.y + 0.6, state.z, 0xd8f6ff);
            }
          }
        }
      }

      // Rising / Lowering Neon Laser Hurdle Gates
      if (world.gates) {
        for (let i = 0; i < world.gates.length; i++) {
          const g = world.gates[i];
          if (state.y + 1.4 < g.y - g.h / 2 || state.y > g.y + g.h / 2 + 0.2) continue;
          const hw = g.w / 2 + CAR_RADIUS;
          const hd = g.d / 2 + CAR_RADIUS;
          const dx = state.x - g.x;
          const dz = state.z - g.z;
          if (Math.abs(dx) < hw && Math.abs(dz) < hd) {
            const penX = hw - Math.abs(dx);
            const penZ = hd - Math.abs(dz);
            if (penX < penZ) {
              state.x += dx > 0 ? penX : -penX;
              state.vx = (dx > 0 ? 1 : -1) * Math.max(12, Math.abs(state.vx) * 0.6);
            } else {
              state.z += dz > 0 ? penZ : -penZ;
              state.vz = (dz > 0 ? 1 : -1) * Math.max(14, Math.abs(state.vz) * 0.65);
            }
            audio.playBounce();
          }
        }
      }

      // Mid-Air Turbo Sky Rings!
      if (world.rings) {
        for (let i = 0; i < world.rings.length; i++) {
          const rg = world.rings[i];
          if (rg.cooldown > 0) continue;
          if (
            Math.abs(state.x - rg.x) < rg.w / 2 + 1.2 &&
            Math.abs(state.y + 0.6 - rg.y) < rg.h / 2 + 1.4 &&
            Math.abs(state.z - rg.z) < 2.2
          ) {
            rg.cooldown = 1.2;
            state.vx = rg.dirX * (rg.power || 54);
            state.vz = rg.dirZ * (rg.power || 54);
            if (rg.lift) {
              state.vy = Math.max(state.vy, rg.lift);
              state.grounded = false;
            }
            state.boostTimer = 1.1;
            audio.playBoost();
            particles.spawnSpark(state.x, state.y + 0.6, state.z, 0xffd166, state.vx, state.vz);
          }
        }
      }

      // Realistic suspension lean & steering visuals
      state.speed = Math.hypot(state.vx, state.vz);
      state.wheelSpin += fwdSpeed * dt * 1.4;
      state.steerVisual = state.steerSmooth * 0.46;
      const targetRoll = (state.isDrifting ? -state.steerSmooth * 0.11 : -state.steerSmooth * 0.05) * lowSpeedRamp;
      state.rollVisual += (targetRoll - state.rollVisual) * Math.min(1, dt * 8);
      const targetPitch = throttle * 0.038;
      state.pitchVisual += (targetPitch - state.pitchVisual) * Math.min(1, dt * 7);

      audio.updateCarSound(
        Math.min(1, state.speed / BASE_MAX_SPEED),
        state.isDrifting || (state.onIce && slipMag > 4.5),
        state.grounded
      );
    }

    return { state, resetTo, update };
  }

  return { createController };
})();
