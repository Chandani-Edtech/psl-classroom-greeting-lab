/*
 * core.js: the sign-checking engine.
 *
 * This file knows nothing about the screen or the camera. It takes hand
 * landmarks (21 points from MediaPipe Hand Landmarker) and decides whether
 * they match a sign. Keeping it separate means it can be tested on its own
 * and reused by any sign pack (PSL, ASL, BSL ...).
 *
 * Landmark numbers: 0 wrist; thumb 1-4; index 5-8; middle 9-12;
 * ring 13-16; little finger 17-20. In each finger the order is
 * knuckle (MCP), middle joint (PIP), top joint (DIP), fingertip.
 */
(function (root) {
  'use strict';

  /* ---------- 1. Sign pack registry ---------- */
  // Each file in /packs calls SignPacks.register({...}).
  const SignPacks = {
    packs: {},
    register(pack) { this.packs[pack.code] = pack; },
    list() { return Object.values(this.packs); }
  };

  /* ---------- 2. Geometry helpers ---------- */
  const FINGERS = {
    index: [5, 6, 7, 8],
    middle: [9, 10, 11, 12],
    ring: [13, 14, 15, 16],
    pinky: [17, 18, 19, 20]
  };

  function sub(a, b) { return { x: a.x - b.x, y: a.y - b.y, z: (a.z || 0) - (b.z || 0) }; }
  function len(a) { return Math.hypot(a.x, a.y, a.z); }
  function dist2(p, q) { return Math.hypot(p.x - q.x, p.y - q.y); }

  // Angle in degrees at point b, between b->a and b->c. 180 means straight.
  function angleAt(a, b, c) {
    const u = sub(a, b), v = sub(c, b);
    const d = len(u) * len(v);
    if (!d) return 180;
    const cos = (u.x * v.x + u.y * v.y + u.z * v.z) / d;
    return Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI;
  }

  // Thresholds in degrees. Tune these during the IRWA field test.
  const T = {
    extendPip: 150,   // middle joint at least this straight = finger straight
    extendDip: 135,   // top joint at least this straight
    curlPip: 120,     // middle joint bent past this = finger closed
    thumbIp: 135,
    thumbMcp: 130
  };

  /*
   * Finger state uses JOINT ANGLES on 3D "world" landmarks. The old version
   * measured flat 2D distance from the wrist, so a finger pointing at the
   * camera looked short and failed. Angles do not change with the direction
   * the finger points, so this works for pointing toward a partner too.
   */
  function fingerState(w, name) {
    const [m, p, d, t] = FINGERS[name];
    const pip = angleAt(w[m], w[p], w[d]);
    const dip = angleAt(w[p], w[d], w[t]);
    const tipCloserThanJoint = len(sub(w[t], w[0])) < len(sub(w[p], w[0]));
    if (pip >= T.extendPip && dip >= T.extendDip) return 'extended';
    if (pip <= T.curlPip || tipCloserThanJoint) return 'curled';
    return 'partial';
  }

  function thumbState(w) {
    const ip = angleAt(w[2], w[3], w[4]);
    const mcp = angleAt(w[1], w[2], w[3]);
    return (ip >= T.thumbIp && mcp >= T.thumbMcp) ? 'extended' : 'bent';
  }

  // Summarise one hand. lm = image landmarks (0..1), world = 3D landmarks.
  function describeHand(lm, world) {
    const w = world && world.length === 21 ? world : lm;
    return {
      fingers: {
        index: fingerState(w, 'index'),
        middle: fingerState(w, 'middle'),
        ring: fingerState(w, 'ring'),
        pinky: fingerState(w, 'pinky')
      },
      thumb: thumbState(w),
      size: dist2(lm[0], lm[9]) || 0.001, // palm length on screen, used to scale movement
      palm: lm[9],
      tip: lm[12]
    };
  }

  /* ---------- 3. Handshapes ---------- */
  // Each returns { ok, hint }. The hint is a key the app turns into English or Urdu.
  const SHAPES = {
    openPalm(h) {
      const f = h.fingers;
      const ok = f.index === 'extended' && f.middle === 'extended' &&
                 f.ring !== 'curled' && f.pinky !== 'curled';
      return { ok, hint: 'openPalm' };
    },
    point(h) {
      const f = h.fingers;
      const ok = f.index === 'extended' && f.middle === 'curled' &&
                 f.ring === 'curled' && f.pinky !== 'extended';
      return { ok, hint: 'point' };
    },
    thumbUp(h, lm) {
      const f = h.fingers;
      const fist = f.index === 'curled' && f.middle === 'curled' &&
                   f.ring !== 'extended' && f.pinky !== 'extended';
      const vx = lm[4].x - lm[2].x, vy = lm[4].y - lm[2].y;   // screen y grows downward
      const upright = vy < 0 && Math.abs(vy) > 1.2 * Math.abs(vx) && lm[4].y < lm[5].y;
      return { ok: fist && h.thumb === 'extended' && upright, hint: 'thumbUp' };
    }
  };

  /* ---------- 4. Movement memory ---------- */
  // Keeps the last ~2.5 s of one point's path so we can tell still from waving.
  class MotionTrack {
    constructor(keepMs) { this.keep = keepMs || 2500; this.pts = []; }
    push(t, p, size) {
      this.pts.push({ t, x: p.x, y: p.y, s: size });
      const cut = t - this.keep;
      while (this.pts.length && this.pts[0].t < cut) this.pts.shift();
    }
    clear() { this.pts = []; }
    recent(t, ms) { return this.pts.filter(p => p.t >= t - ms); }
    // Movement range in "palm lengths", so distance from camera doesn't matter.
    range(t, ms) {
      const w = this.recent(t, ms);
      if (w.length < 3) return null;
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, s = 0;
      for (const p of w) {
        x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x);
        y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); s += p.s;
      }
      s /= w.length;
      return { dx: (x1 - x0) / s, dy: (y1 - y0) / s, span: w[w.length - 1].t - w[0].t };
    }
    // Count side-to-side direction changes bigger than minAmp palm lengths.
    reversals(t, ms, minAmp) {
      const w = this.recent(t, ms);
      if (w.length < 4) return 0;
      const s = w.reduce((a, p) => a + p.s, 0) / w.length;
      const thr = minAmp * s;
      const start = w[0].x;
      let dir = 0, ext = start, count = 0;
      for (let i = 1; i < w.length; i++) {
        const x = w[i].x;
        if (dir === 0) {
          if (x - start > thr) { dir = 1; ext = x; }
          else if (start - x > thr) { dir = -1; ext = x; }
        } else if (dir === 1) {
          if (x > ext) ext = x;
          else if (ext - x > thr) { count++; dir = -1; ext = x; }
        } else {
          if (x < ext) ext = x;
          else if (x - ext > thr) { count++; dir = 1; ext = x; }
        }
      }
      return count;
    }
  }

  /* ---------- 5. Detectors ---------- */
  /*
   * A detector checks one sign over time. evaluate(ctx) returns:
   *   state 'no'       not matching yet (hint says what to change)
   *   state 'hold'     right shape, keep holding (app fills the hold bar)
   *   state 'progress' part of a movement is done
   *   state 'done'     movement sign completed
   * ctx = { t, lm, hand, palmTrack, tipTrack, face, faceStatus }
   */
  function makeDetector(check) {
    switch (check.detector) {
      case 'staticHold':
        return {
          needsFace: false,
          holdMs: check.holdMs || 1100,
          reset() {},
          evaluate(ctx) {
            const s = SHAPES[check.shape](ctx.hand, ctx.lm);
            if (!s.ok) return { state: 'no', hint: s.hint };
            if (check.still) {
              const r = ctx.tipTrack.range(ctx.t, 700);
              if (r && (r.dx > (check.maxMove || 0.45) || r.dy > (check.maxMove || 0.45))) {
                return { state: 'no', hint: 'holdStill' };
              }
            }
            return { state: 'hold', hint: 'holdSteady' };
          }
        };

      case 'wave':
        return {
          needsFace: false,
          reset() {},
          evaluate(ctx) {
            const need = check.minReversals || 2;
            if (!SHAPES.openPalm(ctx.hand).ok) return { state: 'no', hint: 'openPalm' };
            const n = ctx.tipTrack.reversals(ctx.t, check.windowMs || 1600, check.minAmp || 0.3);
            if (n >= need) return { state: 'done' };
            return { state: 'progress', hint: 'wave', progress: Math.min(0.9, (n + 0.5) / (need + 0.5)) };
          }
        };

      case 'chinSweep': {
        // Two parts: (1) flat fingers at the chin, (2) move forward and/or down.
        // "Forward" toward the camera shows up as the hand getting bigger on screen.
        let st = { phase: 'idle' };
        return {
          needsFace: true,
          reset() { st = { phase: 'idle' }; },
          evaluate(ctx) {
            let chin, fw;
            if (ctx.face) { chin = ctx.face.chin; fw = ctx.face.width; }
            else if (ctx.faceStatus === 'unavailable') { chin = { x: 0.5, y: 0.45 }; fw = 0.25; } // rough guess
            else return { state: 'no', hint: 'faceNotFound' };

            const tip = ctx.lm[12];
            const flat = SHAPES.openPalm(ctx.hand).ok;
            const nearChin = dist2(tip, chin) < (check.chinRadius || 0.55) * fw;

            const dChin = dist2(tip, chin);
            if (flat && nearChin) {
              if (st.phase !== 'armed') {
                st = { phase: 'armed', t: ctx.t, tip: { x: tip.x, y: tip.y }, size: ctx.hand.size, d: dChin };
              } else {
                st.t = ctx.t; // still at the chin: keep the timer fresh
                // The starting point is the closest contact with the chin.
                if (dChin < st.d) { st.tip = { x: tip.x, y: tip.y }; st.size = ctx.hand.size; st.d = dChin; }
              }
            }
            if (st.phase === 'armed') {
              if (ctx.t - st.t > (check.windowMs || 1800)) { st = { phase: 'idle' }; return { state: 'no', hint: 'toChin' }; }
              const dy = (tip.y - st.tip.y) / fw;            // + means down
              const dx = Math.abs(tip.x - st.tip.x) / fw;    // sideways
              const grow = ctx.hand.size / st.size;          // > 1 means closer to camera
              const fingersOk = ctx.hand.fingers.index !== 'curled' && ctx.hand.fingers.middle !== 'curled';
              const down = dy >= (check.minDown || 0.35) && dx <= dy * 1.5 + 0.3;
              const forward = grow >= (check.minGrow || 1.15) && dx < 0.6 && dy > -0.1;
              if (fingersOk && (down || forward)) { st = { phase: 'idle' }; return { state: 'done' }; }
              return { state: 'progress', hint: 'sweep', progress: 0.5 };
            }
            return { state: 'no', hint: 'toChin' };
          }
        };
      }
      default:
        throw new Error('Unknown detector: ' + check.detector);
    }
  }

  /* ---------- 6. Face and hand selection ---------- */
  // Turn a MediaPipe FaceDetector detection into a chin point and face width (0..1 units).
  function faceFromDetection(det, vw, vh) {
    const bb = det.boundingBox;
    const bottom = (bb.originY + bb.height) / vh;
    const width = bb.width / vw;
    const kp = det.keypoints || [];
    let chin;
    if (kp[3]) {
      const mouth = kp[3];                 // keypoint 3 = mouth centre
      chin = { x: mouth.x, y: mouth.y + 0.5 * Math.max(0, bottom - mouth.y) };
    } else {
      chin = { x: (bb.originX + bb.width / 2) / vw, y: bottom - 0.1 * bb.height / vh };
    }
    return { chin, width };
  }

  /*
   * MediaPipe labels handedness as if the picture were mirrored (selfie view).
   * We feed it the un-mirrored camera picture, so we swap the label.
   * If the "Detected hand" readout in the app shows the wrong side during
   * testing, set this to false.
   */
  const HANDEDNESS_SWAPPED = true;

  function handSide(result, i) {
    const cat = result.handednesses && result.handednesses[i] && result.handednesses[i][0];
    const raw = cat ? (cat.categoryName || cat.displayName || '').toLowerCase() : '';
    if (raw !== 'left' && raw !== 'right') return 'unknown';
    if (!HANDEDNESS_SWAPPED) return raw;
    return raw === 'left' ? 'right' : 'left';
  }

  // pref: 'either' | 'right' | 'left'. Returns index of the hand to check, or -1.
  function pickHand(result, pref) {
    const n = result && result.landmarks ? result.landmarks.length : 0;
    if (!n) return -1;
    if (pref === 'right' || pref === 'left') {
      for (let i = 0; i < n; i++) if (handSide(result, i) === pref) return i;
      return -1;
    }
    // Either hand: use the larger one on screen (usually the signing hand, nearer the camera).
    let best = 0, bestSize = -1;
    for (let i = 0; i < n; i++) {
      const lm = result.landmarks[i];
      const s = dist2(lm[0], lm[9]);
      if (s > bestSize) { bestSize = s; best = i; }
    }
    return best;
  }

  const SignCore = {
    angleAt, fingerState, thumbState, describeHand, SHAPES, MotionTrack,
    makeDetector, faceFromDetection, handSide, pickHand, T
  };

  root.SignPacks = SignPacks;
  root.SignCore = SignCore;
  if (typeof module !== 'undefined' && module.exports) module.exports = { SignPacks, SignCore };
})(typeof window !== 'undefined' ? window : globalThis);
