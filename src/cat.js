// cat.js: ส้มฉุน (Som Chun), a small round orange tabby, in the gouache-night style (style A).
//
// catR(x, gy, u, p): (x, gy) = ground point, u = size unit (sitting, the cat is ~5.6u tall to the ear tips).
// p is a pose: numeric fields (so poses blend with poseMix / kfPose) plus face and prop options.
//   hip, sh, head   [x, y] in u from (x, gy): hip centre, chest centre, head centre (y up is negative)
//   pFB pFN pHB pHN [x, y] paw targets: front-back (far), front-near, hind-back (far), hind-near
//   sit 0..1        hind legs folded into a haunch (1 = sitting)
//   tailA tailC     tail base angle (rad, 0 = pointing back) and curl per segment
//   tilt earDown puff turn   head tilt (rad), ears back/down 0..1, fur puffed 0..1, face turn (-1 left .. 1 right)
//   flip            face left
//   eyes: open (0..1.3), pup (pupil scale), lookX lookY, sad 0..1, happy (closed ^ when open<.15), tear 0..1 (a drop
//         rolling down), shine 0..1 (wet eyes)
//   mouth: 'w' | 'o' | 'frown' | 'smile' | 'open'
//   mid(u), over(u)  callbacks in cat space (cat faces right, origin at the ground point): mid is drawn after the body
//         and far legs, before the near legs and the head; over is drawn last.

const CAT = { fur: '#E88A3A', dk: '#B85A22', far: '#C9702E', cream: '#FFF1DA', pink: '#E98A8A', eye: '#D9C04A', pupil: '#2B2233', ink: '#2B2233' };
const CAT_SW = 1.1;

const POSE = {
  sit:    { hip: [-.55, -1.05], sh: [.55, -2.75], head: [.75, -3.9], pFB: [.45, 0], pFN: [.95, 0], pHB: [-.2, 0], pHN: [.2, 0], sit: 1, tailA: -.2, tailC: .32, tilt: 0, earDown: 0, puff: 0, turn: .35 },
  stand:  { hip: [-1.25, -1.95], sh: [1.05, -2.15], head: [1.95, -3.05], pFB: [.75, 0], pFN: [1.2, 0], pHB: [-1.55, 0], pHN: [-1.1, 0], sit: 0, tailA: .45, tailC: .14, tilt: 0, earDown: 0, puff: 0, turn: .45 },
  crouch: { hip: [-1.15, -1.75], sh: [1.0, -1.05], head: [1.95, -1.55], pFB: [1.3, 0], pFN: [1.7, 0], pHB: [-1.2, 0], pHN: [-.8, 0], sit: 0, tailA: .1, tailC: .12, tilt: .15, earDown: 0, puff: 0, turn: .5 },
  biped:  { hip: [-.25, -1.6], sh: [.0, -3.35], head: [.25, -4.45], pFB: [1.2, -2.4], pFN: [1.35, -2.25], pHB: [-.55, 0], pHN: [.05, 0], sit: 0, tailA: -.75, tailC: .22, tilt: -.05, earDown: 0, puff: 0, turn: .35 },
  curl:   { hip: [-.9, -.75], sh: [.75, -.7], head: [1.25, -.95], pFB: [1.0, 0], pFN: [1.45, 0], pHB: [-.6, 0], pHN: [-.2, 0], sit: 1, tuck: true, tailPath: [[-1.55, -.55], [-1.75, -.15], [-1.0, -.1], [.0, -.12], [.9, -.15], [1.75, -.35]], tailA: -1.25, tailC: -.36, tilt: .25, earDown: .15, puff: 0, turn: .1 }
};
const POSE_NUM = Object.keys(POSE.sit);
function poseMix(a, b, k) {
  const o = { ...a, ...b };
  for (const f of POSE_NUM) { const va = a[f], vb = b[f]; if (va === undefined || vb === undefined) continue; o[f] = Array.isArray(va) ? va.map((v, i) => lerp(v, vb[i], k)) : lerp(va, vb, k); }
  for (const f of ['open', 'pup', 'lookX', 'lookY', 'sad', 'tear', 'shine']) if (a[f] !== undefined && b[f] !== undefined) o[f] = lerp(a[f], b[f], k);
  return o;
}
// keyed poses: kfPose(t, [[t0, pose], [t1, pose], ...]): eases between them (the face options of the nearer key win)
function kfPose(t, keys, e = ease) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [a, pa] = keys[i - 1], [b, pb] = keys[i]; return poseMix(pa, pb, e((t - a) / (b - a))); }
  return keys[keys.length - 1][1];
}
const P_ = (name, over = {}) => ({ ...POSE[name], ...over });

// a four-legged walk on top of a pose: phase in cycles, stride in u
function walkOn(p, phase, stride = .55) {
  const leg = (q, ph) => { const s = Math.sin((phase + ph) * TAU), c = Math.cos((phase + ph) * TAU); return [q[0] + s * stride, q[1] - Math.max(0, c) * .35]; };
  const bob = Math.abs(Math.sin(phase * TAU * 2)) * .08;
  return { ...p, pHB: leg(p.pHB, 0), pFN: leg(p.pFN, .1), pHN: leg(p.pHN, .5), pFB: leg(p.pFB, .6),
    hip: [p.hip[0], p.hip[1] - bob], sh: [p.sh[0], p.sh[1] - bob], head: [p.head[0], p.head[1] - bob * 1.2 + Math.sin(phase * TAU * 2) * .04], tailA: p.tailA + Math.sin(phase * TAU) * .15 };
}

// ---------- geometry ----------
function hull(pts) {
  const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
const circ = (c, r, n = 18, ry = r) => Array.from({ length: n }, (_, i) => [c[0] + Math.cos(i / n * TAU) * r, c[1] + Math.sin(i / n * TAU) * ry]);
// fur puff: push every other outline point out a little
function puffPts(P, c, amt) {
  if (amt <= .01) return P;
  const out = []; for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length]; out.push(a);
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dx = m[0] - c[0], dy = m[1] - c[1], d = Math.hypot(dx, dy) || 1;
    out.push([m[0] + dx / d * amt, m[1] + dy / d * amt]);
  }
  return out;
}
// two-bone leg from A to paw B with knee bent to side `bend` (+1 knee forward, -1 back); returns [A, K, B]
function ik(A, B, l1, l2, bend) {
  const dx = B[0] - A[0], dy = B[1] - A[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 1e-3), a = Math.atan2(dy, dx);
  const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), k = a - bend * Math.acos(c);
  const K = [A[0] + Math.cos(k) * l1, A[1] + Math.sin(k) * l1];
  return [A, K, [A[0] + Math.cos(a) * d, A[1] + Math.sin(a) * d]];
}

function catHeadPts(hx, hy, rx, ry, earDown = 0, tilt = 0) {
  const P = [], ears = [[-.88, -.62], [-.38, -.12]], n = 36;
  let inEar = -1;
  const rot = (px, py) => { const c = Math.cos(tilt), s = Math.sin(tilt), dx = px - hx, dy = py - hy; return [hx + dx * c - dy * s, hy + dx * s + dy * c]; };
  for (let i = 0; i < n; i++) {
    const a = -Math.PI + i / n * TAU, an = a / Math.PI;
    const e = ears.findIndex(([a0, a1]) => an >= a0 && an <= a1);
    if (e >= 0) {
      if (inEar !== e) {
        const [a0, a1] = ears[e].map(v => v * Math.PI), m = (a0 + a1) / 2 + (e ? 1 : -1) * earDown * .55, rr = 1 - earDown * .12;
        P.push(rot(hx + Math.cos(a0) * rx, hy + Math.sin(a0) * ry));
        P.push(rot(hx + Math.cos(m) * rx * 1.42 * rr, hy + Math.sin(m) * ry * 1.72 * rr));
        P.push(rot(hx + Math.cos(a1) * rx, hy + Math.sin(a1) * ry));
        inEar = e;
      }
      continue;
    }
    inEar = -1;
    P.push(rot(hx + Math.cos(a) * rx, hy + Math.sin(a) * ry * (a > 0 ? 1.05 : 1)));
  }
  return P;
}

// ---------- the cat ----------
function catR(x, gy, u, p) {
  const key = p.key || 'cat', sw = (p.sw || CAT_SW);
  const U = v => [v[0] * u, v[1] * u];
  const hip = U(p.hip), sh = U(p.sh), hd = U(p.head), puff = (p.puff || 0) * .22 * u;
  const pt = (pts, col, o = {}) => paint(pts, { wash: col, washOp: 255, ink: o.ink === undefined ? CAT.ink : o.ink, sw: o.sw ?? sw, curv: o.curv });
  push(); translate(x, gy); if (p.flip) scale(-1, 1);
  if (p.shadow !== false) { boilSeed(key + 'sh'); paint(ellPts(lerp(hip[0], sh[0], .5), 0, 1.9 * u, .22 * u, 18), { wash: '#0E1430', washOp: 110, ink: null }); }

  // tail
  const tailPts = () => { if (p.tailPath) return p.tailPath.map(U); const P = [[hip[0] - .55 * u, hip[1] + .35 * u]]; let a = Math.PI + p.tailA, x0 = P[0][0], y0 = P[0][1]; for (let i = 0; i < 6; i++) { a += p.tailC; x0 += Math.cos(a) * .55 * u; y0 += Math.sin(a) * .55 * u; P.push([x0, y0]); } return P; };
  boilSeed(key + 'tail'); const TP = tailPts();
  pt(ribbon(TP, (.56 + puff / u * 1.6) * u, (.3 + puff / u) * u), CAT.fur);
  const TC = through(TP);
  for (const k of [.35, .6, .82]) { const q = TC[Math.floor(k * (TC.length - 1))], q2 = TC[Math.floor(k * (TC.length - 1)) + 1], a = Math.atan2(q2[1] - q[1], q2[0] - q[0]) + Math.PI / 2; inkLine([[q[0] - Math.cos(a) * .2 * u, q[1] - Math.sin(a) * .2 * u], [q[0] + Math.cos(a) * .2 * u, q[1] + Math.sin(a) * .2 * u]], sw * 2.2, CAT.dk, 'dry', .3); }

  // legs: shoulder / hip attach points
  const shA = [sh[0] + .05 * u, sh[1] + .25 * u], hipA = [hip[0] + .15 * u, hip[1] + .15 * u];
  const frontLeg = (paw, col, k2) => {
    const L = ik(shA, U(paw), 1.15 * u, 1.15 * u, -1);
    boilSeed(key + k2); pt(ribbon(L, .55 * u, .4 * u), col);
    boilSeed(key + k2 + 'p'); pt(ellPts(L[2][0] + .1 * u, L[2][1] - .06 * u, .3 * u, .15 * u, 14), mixCol(CAT.cream, col === CAT.fur ? '#ffffff' : CAT.dk, .25), { sw: sw * .8 });
  };
  const hindLeg = (paw, col, k2) => {
    if (p.sit > .5) { boilSeed(key + k2 + 'p'); pt(ellPts(U(paw)[0] + .05 * u, U(paw)[1] - .08 * u, .32 * u, .15 * u, 14), mixCol(CAT.cream, col === CAT.fur ? '#ffffff' : CAT.dk, .25), { sw: sw * .8 }); return; }
    const L = ik(hipA, U(paw), 1.1 * u, 1.25 * u, 1);
    boilSeed(key + k2); pt(ribbon(L, .7 * u, .38 * u), col);
    boilSeed(key + k2 + 'p'); pt(ellPts(L[2][0] + .1 * u, L[2][1] - .06 * u, .3 * u, .15 * u, 14), mixCol(CAT.cream, col === CAT.fur ? '#ffffff' : CAT.dk, .25), { sw: sw * .8 });
  };
  if (!p.tuck) { hindLeg(p.pHB, CAT.far, 'hb'); frontLeg(p.pFB, CAT.far, 'fb'); }

  // body: hull of hip and chest circles (+ the haunch when sitting)
  boilSeed(key + 'body');
  const hr = lerp(.95, 1.1, p.sit) * u, cr = .78 * u;
  let B = hull([...circ(hip, hr, 20), ...circ(sh, cr, 20), ...(p.sit > .5 ? circ([hip[0] + .15 * u, -.45 * u], .5 * u, 10, .45 * u) : [])]);
  pt(puffPts(B, [(hip[0] + sh[0]) / 2, (hip[1] + sh[1]) / 2], puff), CAT.fur, { curv: .35 });
  // belly / chest patch
  boilSeed(key + 'belly');
  const ba = Math.atan2(sh[1] - hip[1], sh[0] - hip[0]);
  paint(ellPts(sh[0] + Math.cos(ba + 1.4) * .3 * u, sh[1] + Math.sin(ba + 1.4) * .3 * u + .2 * u, .4 * u, .72 * u, 18, 0, ba - Math.PI / 2), { wash: CAT.cream, ink: null });
  // back stripes
  boilSeed(key + 'stripes');
  for (const k of [.2, .45, .7]) { const c = [lerp(hip[0], sh[0], k), lerp(hip[1], sh[1], k)], nx = Math.cos(ba - Math.PI / 2), ny = Math.sin(ba - Math.PI / 2), r = lerp(hr, cr, k) - .05 * u;
    inkLine([[c[0] + nx * r, c[1] + ny * r], [c[0] + nx * (r - .38 * u) + Math.cos(ba) * .12 * u, c[1] + ny * (r - .38 * u) + Math.sin(ba) * .12 * u]], sw * 2.4, CAT.dk, 'dry', .3); }
  // haunch line when sitting
  if (p.sit > .5) { boilSeed(key + 'haunch'); inkLine([[hip[0] - .75 * u, hip[1] - .45 * u], [hip[0] + .1 * u, hip[1] - .55 * u], [hip[0] + .55 * u, hip[1] + .2 * u], [hip[0] + .35 * u, -.05 * u]], sw * .8, CAT.ink, 'ink', .6); }

  if (!p.tuck) hindLeg(p.pHN, CAT.fur, 'hn');
  if (p.mid) p.mid(u);
  if (!p.tuck) frontLeg(p.pFN, CAT.fur, 'fn');
  else { boilSeed(key + 'tuck'); for (const q of [p.pFB, p.pFN]) paint(ellPts(U(q)[0], U(q)[1] - .14 * u, .32 * u, .16 * u, 14), { wash: CAT.cream, ink: CAT.ink, sw: sw * .8 }); }

  // head
  const rx = 1.3 * u, ry = 1.08 * u, tilt = p.tilt || 0, turn = p.turn ?? .35;
  push(); translate(hd[0], hd[1]); rotate(tilt);
  boilSeed(key + 'head'); pt(puffPts(catHeadPts(0, 0, rx, ry, p.earDown || 0), [0, 0], puff * .6), CAT.fur);
  boilSeed(key + 'ears');
  const ed = p.earDown || 0;
  {
    paint([[-.95 * u, -.62 * u], [(-.88 - ed * .55) * u, (-1.42 + ed * .45) * u], [-.48 * u, -.92 * u]], { wash: CAT.pink, ink: null });
    paint([[.35 * u, -.92 * u], [(.88 + ed * .55) * u, (-1.42 + ed * .45) * u], [1.0 * u, -.7 * u]], { wash: CAT.pink, ink: null });
  }
  boilSeed(key + 'hstripes');
  for (const dx of [-.25, .05, .35]) inkLine([[(dx + turn * .2) * u, -1.0 * u], [(dx + turn * .2 + .04) * u, -.62 * u]], sw * 2.2, CAT.dk, 'dry', .3);
  const fx = turn * .55 * u;                                         // features shift toward the heading
  boilSeed(key + 'muzzle'); paint(ellPts(fx, .52 * u, .66 * u, .42 * u, 20), { wash: CAT.cream, ink: null });
  // eyes
  const open = p.open ?? 1, pup = p.pup ?? 1, lx = p.lookX ?? 0, ly = p.lookY ?? 0;
  boilSeed(key + 'eyes');
  for (const [ex, sx] of [[fx - .48 * u, 1 - turn * .45], [fx + .48 * u, 1 + turn * .1]]) {
    const ey = -.02 * u, r = .3 * u;
    if (open < .15) {
      if (p.happy) inkLine([[ex - r, ey + .1 * u], [ex, ey - .12 * u], [ex + r, ey + .1 * u]], sw * 1.1, CAT.ink, 'ink', .5);
      else inkLine([[ex - r, ey], [ex, ey + .12 * u], [ex + r, ey]], sw * 1.1, CAT.ink, 'ink', .5);
      continue;
    }
    const ry2 = r * 1.12 * open;
    paint(ellPts(ex, ey, r * sx, ry2, 18), { wash: CAT.eye, ink: CAT.ink, sw: sw * 1.1 });
    paint(ellPts(ex + lx * r * .38 * sx, ey + ly * ry2 * .3, r * .42 * sx * pup, Math.min(ry2 * .85, r * .82 * pup), 14), { wash: CAT.pupil, ink: null });
    const hs = 1 + (p.shine || 0) * .8;
    paint(ellPts(ex + (lx * .38 - .25) * r * sx, ey - .35 * ry2, r * .17 * hs, r * .17 * hs, 10), { wash: '#FFFDF4', ink: null });
    if (p.shine) paint(ellPts(ex + .15 * r, ey + .45 * ry2, r * .1 * hs, r * .08 * hs, 8), { wash: '#FFFDF4', ink: null });
    if (p.sad) {                                                     // a lid slanting down to the outer corner
      const s = p.sad, outer = ex < fx ? -1 : 1;
      paint([[ex - r * sx * 1.2, ey - ry2 * 1.3], [ex + r * sx * 1.2, ey - ry2 * 1.3], [ex + r * sx * 1.2, ey - ry2 * (1 - s * (outer > 0 ? 1.1 : .5))], [ex - r * sx * 1.2, ey - ry2 * (1 - s * (outer > 0 ? .5 : 1.1))]], { wash: CAT.fur, ink: null });
      inkLine([[ex - r * sx * 1.05, ey - ry2 * (1 - s * (outer > 0 ? .5 : 1.1))], [ex + r * sx * 1.05, ey - ry2 * (1 - s * (outer > 0 ? 1.1 : .5))]], sw * 1.1, CAT.ink, 'ink', .2);
    }
  }
  if (p.tear > 0) { const tx = fx + .62 * u, ty = .3 * u + p.tear * .9 * u; boilSeed(key + 'tear'); paint([[tx, ty - .22 * u], [tx + .1 * u, ty], [tx, ty + .08 * u], [tx - .1 * u, ty]], { wash: '#BFE3F7', ink: CAT.ink, sw: sw * .6, curv: .5 }); }
  // nose, mouth, whiskers
  boilSeed(key + 'nose');
  const nx = fx + .02 * u;
  paint([[nx - .13 * u, .3 * u], [nx + .13 * u, .3 * u], [nx, .45 * u]], { wash: CAT.pink, ink: CAT.ink, sw: sw * .7 });
  const m = p.mouth || 'w';
  if (m === 'w') inkLine([[nx - .27 * u, .62 * u], [nx - .13 * u, .7 * u], [nx, .5 * u], [nx + .13 * u, .7 * u], [nx + .27 * u, .62 * u]], sw * .7, CAT.ink, 'ink', .5);
  else if (m === 'smile') inkLine([[nx - .3 * u, .58 * u], [nx - .12 * u, .74 * u], [nx, .5 * u], [nx + .12 * u, .74 * u], [nx + .3 * u, .58 * u]], sw * .8, CAT.ink, 'ink', .5);
  else if (m === 'frown') inkLine([[nx - .25 * u, .74 * u], [nx, .6 * u], [nx + .25 * u, .74 * u]], sw * .8, CAT.ink, 'ink', .5);
  else if (m === 'o' || m === 'open') paint(ellPts(nx, .72 * u, (m === 'o' ? .13 : .2) * u, (m === 'o' ? .15 : .24) * u, 12), { wash: '#7A2F3A', ink: CAT.ink, sw: sw * .8 });
  boilSeed(key + 'whisk');
  for (const k of [-1, 0, 1]) {
    inkLine([[nx + .45 * u, (.48 + k * .1) * u], [nx + 1.35 * u, (.38 + k * .22) * u]], sw * .45, CAT.ink, 'ink', .5);
    inkLine([[nx - .45 * u, (.48 + k * .1) * u], [nx - 1.35 * u, (.38 + k * .22) * u]], sw * .45, CAT.ink, 'ink', .5);
  }
  pop();

  if (p.over) p.over(u);
  pop();
}

// the clay jar (โอ่ง): (x, gy) = its bottom centre, h = height, rot about the bottom. o.water 0..1 = fill line shown
// from above (look), o.moon 0..1 = the moon in the water at its mouth
function jar(x, gy, h, o = {}) {
  const w = h * .9, P = [], col = '#6E3B26';
  const prof = [[0, 0], [.32, .02], [.48, .25], [.5, .5], [.42, .78], [.27, .9], [.3, .97], [.29, 1]];
  push(); translate(x, gy); rotate(o.rot || 0);
  for (const [rx, ry] of prof) P.push([rx * w, -ry * h]);
  for (let i = prof.length - 1; i >= 0; i--) P.push([-prof[i][0] * w, -prof[i][1] * h]);
  boilSeed((o.key || 'jar') + 'b'); paint(P, { wash: col, ink: CAT.ink, sw: CAT_SW, curv: .4 });
  const rimY = (.05 + .07 * (o.top || 0)) * h;
  boilSeed((o.key || 'jar') + 'r'); paint(ellPts(0, -h, .29 * w, rimY, 18), { wash: o.water ? '#1A2448' : '#2A160E', ink: CAT.ink, sw: CAT_SW * .8 });
  if (o.moon > 0) { boilSeed((o.key || 'jar') + 'm'); paint(ellPts(.04 * w, -h, .1 * w * o.moon, rimY * .45 * o.moon, 14), { wash: '#FFF3D2', ink: null }); if (o.top) glow(.04 * w, -h, 70 * o.moon, '#FFE7A8', .6 * o.moon); }
  boilSeed((o.key || 'jar') + 's'); inkLine([[-.36 * w, -.62 * h], [-.41 * w, -.45 * h], [-.36 * w, -.28 * h]], CAT_SW * 2.4, '#B97A55', 'dry', .5);
  boilSeed((o.key || 'jar') + 'd'); inkLine([[-.47 * w, -.62 * h], [0, -.58 * h], [.47 * w, -.62 * h]], CAT_SW * .7, '#C99560', 'ink', .5);
  pop();
}
