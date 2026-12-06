// film.js: the nine shots of "ส้มฉุนกับพระจันทร์ในโอ่ง", one line of the story each (STORYBOARD.md).
(() => {
const JH = 1.9 * U;                                    // jar height
const cat = (x, p) => catR(x, GY, U, p);
const camK = (t, keys) => { const v = kf(t, keys.map(([a, c]) => [a, [c.x, c.y, c.z]])); return { x: v[0], y: v[1], z: v[2] }; };
const walkX = (t, t0, t1, x0, x1, e = ease) => lerp(x0, x1, e(seg(t, t0, t1)));
// upright walk: hind paws step, body bobs and sways
function bipWalk(p, ph, stride = .32) {
  const s = Math.sin(ph * TAU), c = Math.cos(ph * TAU), bob = Math.abs(s) * .07;
  return { ...p, pHB: [p.pHB[0] + s * stride, p.pHB[1] - Math.max(0, c) * .25], pHN: [p.pHN[0] - s * stride, p.pHN[1] - Math.max(0, -c) * .25],
    hip: [p.hip[0], p.hip[1] - bob], sh: [p.sh[0] + s * .04, p.sh[1] - bob], head: [p.head[0] + s * .05, p.head[1] - bob], tilt: (p.tilt || 0) + s * .04 };
}
const carry = (o = {}) => u => jar(1.1 * u, -.45 * u, JH, { water: 1, ...o });
const BIP_CARRY = { pFB: [.4, -1.75], pFN: [1.8, -1.65] };
const DUN = { sh: [.9, -2.6], head: [1.55, -3.55], tilt: .3, pFB: [1.6, -.45], pFN: [2.6, -.5], lookX: .8, lookY: 1 };

// ---------- 1. the cat finds the moon in the water (0 – 5) ----------
function s1(t, lt) {
  const cam = { x: 540, y: 980, z: lerp(1, 1.08, ease(seg(t, 0, 5))) };
  setting(t, cam, {});
  jar(150, GY, JH);
  const x = walkX(t, .2, 2.8, -260, 470, x => x * (2 - x)), ph = (x + 260) / (2.3 * U);
  const walk = walkOn(P_('stand', { lookX: .6, lookY: .1 }), ph), sitP = P_('sit', { lookX: .6, lookY: .8 });
  let p = t < 2.8 ? walk : kfPose(t, [[2.8, walk], [3.3, sitP]]);
  if (t > 3.3) { const k = backOut(seg(t, 3.6, 4.0)); p = { ...p, open: 1 + .25 * k, pup: 1 + .35 * k, head: [p.head[0], p.head[1] - .12 * k], shine: .5 * k, tailA: p.tailA + .1 * Math.sin(t * 3) }; }
  cat(x, p);
  camEnd();
}
// ---------- 2. wants it: wiggle, reach a paw down (5 – 9.5) ----------
function s2(t, lt) {
  const cam = camK(t, [[5, { x: 610, y: 1250, z: 1.55 }], [9.5, { x: 650, y: 1300, z: 1.7 }]]);
  setting(t, cam, { ring: [9.0, 765, 1478], brk: ease(seg(t, 9.0, 9.8)) });
  jar(150, GY, JH);
  const crouch = P_('crouch', { lookX: .8, lookY: 1, pup: 1.3, open: 1.15 });
  const reach = P_('crouch', { sh: [1.3, -.9], head: [2.15, -1.2], tilt: .4, pFN: [2.4, 1.45], lookX: .6, lookY: 1, open: 1.1, pup: 1.2 });
  let p = kfPose(t, [[5, P_('sit', { lookX: .6, lookY: .8 })], [5.6, crouch], [7.0, crouch], [8.9, reach]]);
  if (t > 5.6 && t < 7.0) { const w = Math.sin((t - 5.6) * 15) * .14 * Math.sin(seg(t, 5.6, 7) * Math.PI); p = { ...p, hip: [p.hip[0] + w, p.hip[1]], tailA: p.tailA + w * 2.5 }; }
  if (t > 8.9) { const d = Math.sin(seg(t, 8.9, 9.5) * Math.PI) * .12; p = { ...p, pFN: [p.pFN[0], p.pFN[1] + d] }; }
  cat(470, p);
  camEnd();
}
// ---------- 3. the water ripples, the moon breaks, the cat leaps back (9.5 – 14) ----------
function s3(t, lt) {
  const cam = camK(t, [[9.5, { x: 740, y: 1540, z: 2.1 }], [11.0, { x: 730, y: 1530, z: 2.2 }], [11.6, { x: 520, y: 1000, z: 1.45 }], [14, { x: 480, y: 1030, z: 1.4 }]]);
  const brk = t < 12 ? ease(seg(t, 9.0, 9.8)) : 1 - ease(seg(t, 12, 15));
  setting(t, cam, { ring: [9.0, 765, 1478], brk });
  jar(150, GY, JH);
  const reach = P_('crouch', { sh: [1.3, -.9], head: [2.15, -1.2], tilt: .4, pFN: [2.4, 1.57], lookX: .6, lookY: 1, open: 1.1, pup: 1.2 });
  const pulled = P_('crouch', { lookX: .7, lookY: 1, open: 1.25, pup: .9, mouth: 'o' });
  const leap = P_('stand', { hip: [-1.0, -2.3], sh: [1.0, -2.5], head: [1.7, -3.6], pFB: [.8, .35], pFN: [1.25, .45], pHB: [-1.15, .3], pHN: [-.75, .4], puff: 1, earDown: .75, tailA: 1.35, tailC: .02, open: 1.3, pup: .45, mouth: 'o' });
  const land = P_('stand', { hip: [-1.2, -1.75], sh: [1.0, -1.9], head: [1.8, -2.85], puff: 1, earDown: .6, tailA: 1.3, tailC: .03, open: 1.3, pup: .5, mouth: 'o' });
  const calm = P_('stand', { puff: .15, earDown: .2, open: 1.15, pup: .8, lookX: .8, lookY: .7, tailA: .6, mouth: 'w' });
  let p = kfPose(t, [[9.5, reach], [9.65, pulled], [11.7, pulled], [11.85, leap], [12.5, leap], [12.6, land], [13.3, land], [14, calm]], easeOut);
  const x = t < 11.75 ? 470 : lerp(470, 330, easeOut(seg(t, 11.75, 12.55)));
  const hop = t > 11.75 && t < 12.55 ? Math.sin(seg(t, 11.75, 12.55) * Math.PI) * 1.1 * U : 0;
  if (t > 12.55) { const s = spring(t, 12.55, 7, 20) * .25; p = { ...p, hip: [p.hip[0], p.hip[1] + s], sh: [p.sh[0], p.sh[1] + s] }; }
  catR(x, GY - hop, U, { ...p, shadow: hop < 10 });
  camEnd();
}
// ---------- 4. the jar: push it to the edge, dunk it, the moon is inside (14 – 21) ----------
function s4(t, lt) {
  const cam = camK(t, [[14, { x: 330, y: 1060, z: 1.25 }], [14.4, { x: 320, y: 1060, z: 1.25 }], [15.55, { x: -230, y: 1060, z: 1.2 }], [15.9, { x: -60, y: 1060, z: 1.15 }], [17.6, { x: 330, y: 1060, z: 1.2 }], [18.5, { x: 470, y: 1100, z: 1.2 }], [19.9, { x: 460, y: 1080, z: 1.2 }], [20.6, { x: 520, y: 990, z: 2.0 }], [21, { x: 520, y: 985, z: 2.05 }]]);
  setting(t, cam, { ring: t > 18.6 ? [18.75, 690, 1478] : null });
  const jx = walkX(t, 15.85, 17.55, 150, 560, x => x), push0 = 3.95 * U;
  // a: turn and trot left past the jar, b: turn back and push it, c: stand, dunk it, d: sit and peer in
  let x, p, jarFree = true, jo = {};
  if (t < 15.6) {
    x = t < 14.35 ? 330 : walkX(t, 14.35, 15.55, 330, 150 - push0 - 60, x => x);
    const st = P_('stand', { flip: t > 14.25, lookX: .5, lookY: .2, puff: .15 * (1 - seg(t, 14, 14.4)) });
    p = t < 14.35 ? st : walkOn(st, (330 - x) / (2.3 * U));
    if (t > 14.2 && t < 14.4) p = { ...p, hip: [p.hip[0], p.hip[1] + .15], sh: [p.sh[0], p.sh[1] + .15] };
  } else if (t < 17.6) {
    x = t < 15.85 ? lerp(150 - push0 - 60, jx - push0, seg(t, 15.6, 15.85)) : jx - push0;
    const pushP = P_('stand', { head: [2.2, -1.6], tilt: .6, hip: [-1.35, -2.0], sh: [1.05, -1.7], open: .12, mouth: 'frown', earDown: .2 });
    p = t < 15.85 ? kfPose(t, [[15.6, P_('stand', { lookX: .8 })], [15.85, pushP]]) : walkOn(pushP, (x - (150 - push0)) / (3.2 * U), .35);
    if (t > 15.6 && t < 15.75) p = { ...p, hip: [p.hip[0], p.hip[1] + .12], sh: [p.sh[0], p.sh[1] + .12] };
    jo = { rot: Math.sin(t * 9) * .03 };
  } else if (t < 19.9) {
    jarFree = false;
    x = walkX(t, 17.6, 18.1, jx - push0, 560 - 1.1 * U);
    const grab = P_('biped', { ...BIP_CARRY, mid: u => jar(1.1 * u, 0, JH), lookX: .8, lookY: .8 });
    const lift = P_('biped', { ...BIP_CARRY, mid: carry(), lookX: .8, lookY: .8 });
    const dunk = P_('biped', { ...DUN, mid: u => jar(2.1 * u, 1.35 * u, JH, { rot: .25, water: 1 }) });
    p = t < 18.1 ? walkOn(P_('stand', { lookX: .8 }), (x - 66) / (2.3 * U)) : kfPose(t, [[18.1, grab], [18.35, lift], [18.7, dunk], [19.2, dunk], [19.6, lift]]);
    if (t > 18.35) { const k = t < 18.7 ? seg(t, 18.35, 18.7) : t < 19.2 ? 1 : 1 - seg(t, 19.2, 19.6), e = ease(k);
      p.mid = u => jar(lerp(1.1, 2.1, e) * u, lerp(-.45, 1.35, e) * u, JH, { rot: .25 * e, water: 1 }); }
  } else {
    x = 340;
    const sitP = P_('sit', { head: [1.15, -3.65], tilt: .45, lookX: .8, lookY: 1, open: 1, flip: false });
    const k = backOut(seg(t, 20.25, 20.6));
    p = kfPose(t, [[19.9, P_('biped', { ...BIP_CARRY, mid: carry(), lookX: .8, lookY: .8 })], [20.15, sitP]]);
    p = { ...p, open: 1 + .3 * k, pup: 1 + .3 * k, shine: k, mouth: k > .5 ? 'o' : 'w' };
    jo = { water: 1, moon: k, top: 1 };
  }
  const late = t >= 19.9;
  if (jarFree && !late) jar(t < 15.85 ? 150 : t < 17.6 ? jx : 560, GY, JH, jo);
  cat(x, p);
  if (late) jar(560, GY, JH, jo);
  // drops from the dunk
  if (t > 19.3 && t < 20.2) for (let i = 0; i < 6; i++) { const a = t - 19.3 - i * .05; if (a < 0) continue; const dx = 560 + (hash(i) - .5) * 90 + 130, y = 1320 + a * a * 900 - a * 250; boilSeed('drop' + i); paint(ellPts(dx, y, 7, 10, 8), { wash: '#BFD3F2', ink: null }); }
  camEnd();
}
// ---------- 5. carries the moon home, proud and careful (21 – 26) ----------
function s5(t, lt) {
  const x = walkX(t, 21.2, 26, 470, -600, x => x);
  const cam = { x: x - 120 + lerp(60, 0, seg(t, 21, 22)), y: 1060, z: 1.2 };
  setting(t, cam, {});
  const careful = t > 24.25 && t < 24.75;
  const base = P_('biped', { ...BIP_CARRY, flip: true, mid: carry({ moon: 1, rot: careful ? Math.sin((t - 24.25) * 30) * .06 * (1 - seg(t, 24.25, 24.75)) : 0 }),
    tilt: -.2, open: .1, happy: true, mouth: 'smile' });
  let p = t < 21.2 ? base : bipWalk(base, (470 - x) / (1.35 * U));
  if (t > 23.6) p = { ...p, open: careful ? 1.3 : 1, happy: false, pup: careful ? .6 : 1, lookX: .7, lookY: 1, tilt: .15, mouth: careful ? 'o' : 'w' };
  if (careful) p = { ...p, pHB: P_('biped').pHB, pHN: P_('biped').pHN };
  cat(x + (careful ? 0 : 0), p);
  if (t > 24.1 && t < 24.9) { const a = t - 24.1, dx = x - 1.1 * U - 20 - a * 60, y = GY - 2.3 * U - a * 260 + a * a * 800; boilSeed('slosh'); paint(ellPts(dx, y, 9, 12, 8), { wash: '#BFD3F2', ink: null }); }
  camEnd();
}
// ---------- 6. a cloud covers the moon, the jar goes dark (26 – 31) ----------
const HOME_X = -600, HOME_JAR = HOME_X - 1.1 * U;
function s6(t, lt) {
  const cam = camK(t, [[26, { x: -560, y: 880, z: 1.0 }], [28.3, { x: -560, y: 900, z: 1.02 }], [29.0, { x: -660, y: 1080, z: 1.6 }], [31, { x: -670, y: 1080, z: 1.7 }]]);
  const cloud = ease(seg(t, 26.3, 28.4)), dark = ease(seg(t, 27.4, 28.6));
  setting(t, cam, { cloud, dark });
  const lit = 1 - Math.max(dark, cloud * .85);
  const sitP = P_('sit', { flip: true, head: [.85, -3.8], tilt: .3, lookX: .6, lookY: 1 });
  const hold = P_('biped', { ...BIP_CARRY, flip: true, lookX: .7, lookY: 1, tilt: .2 });
  let p, jarFree = true, rot = 0;
  if (t < 26.5) { p = kfPose(t, [[26, P_('biped', { ...BIP_CARRY, flip: true, mid: carry({ moon: 1 }), tilt: -.1 })], [26.5, sitP]]); jarFree = t > 26.25; if (!jarFree) p.mid = carry({ moon: 1 }); }
  else if (t < 28.7) { p = { ...sitP, lookX: t < 27.2 ? .6 : -.2, lookY: t < 27.2 ? 1 : -.6 }; if (t > 27.2 && t < 28.7) p = { ...p, head: [.7, -3.95], tilt: -.25, open: 1.15 }; }
  else if (t < 30.3) { p = { ...hold }; jarFree = false; rot = t > 29.3 ? Math.sin((t - 29.3) * 22) * .18 : 0; p.mid = carry({ rot, moon: 0 }); p.open = 1.1; p.mouth = 'o'; }
  else { p = { ...sitP, head: [.9, -3.65], tilt: .45, earDown: .4 * seg(t, 30.3, 31), lookY: 1, mouth: 'frown', open: 1.1 }; }
  if (jarFree) jar(HOME_JAR, GY, JH, { water: 1, moon: lit });
  cat(HOME_X, p);
  camEnd();
}
// ---------- 7. sad, a tear falls into the jar (31 – 35.5) ----------
function s7(t, lt) {
  const cam = camK(t, [[31, { x: -690, y: 1000, z: 2.2 }], [35.5, { x: -690, y: 1010, z: 2.4 }]]);
  setting(t, cam, { cloud: 1, dark: 1 });
  jar(HOME_JAR, GY, JH, { water: 1 });
  const tear = seg(t, 32.5, 34.0), droop = ease(seg(t, 31, 32));
  const p = P_('sit', { flip: true, head: [lerp(.9, .85, droop), lerp(-3.65, -3.5, droop)], tilt: .3, earDown: lerp(.4, .85, droop), sad: .8 * droop, shine: seg(t, 31.8, 32.4), lookX: .4, lookY: 1, mouth: 'frown', tailA: -.3, tailC: .04,
    tear: tear < 1 ? tear * .9 : 0 });
  cat(HOME_X, p);
  // the tear drops from the chin into the jar
  if (t > 34.0 && t < 34.35) { const a = (t - 34) / .35, y = lerp(GY - 3.5 * U + 1.25 * U, GY - JH, a * a); boilSeed('tdrop'); paint([[HOME_JAR - 20, y - 16], [HOME_JAR - 12, y], [HOME_JAR - 20, y + 6], [HOME_JAR - 28, y]], { wash: '#BFE3F7', ink: '#2B2233', sw: .5, curv: .5 }); }
  if (t > 34.35) { const a = t - 34.35; boilSeed('tring'); paint(ellPts(HOME_JAR, GY - JH, 10 + a * 30, 3 + a * 8, 16), { ink: mixCol('#DCE6FF', '#1A2448', clamp(a / 1.1)), sw: .5, br: 'inkfine' }); }
  camEnd();
}
// ---------- 8. the wind blows the cloud away: moonlight floods back (35.5 – 40.5) ----------
function s8(t, lt) {
  const cam = camK(t, [[35.5, { x: -660, y: 1060, z: 1.6 }], [37.3, { x: -660, y: 1050, z: 1.55 }], [40.5, { x: -470, y: 900, z: .92 }]]);
  const go = ease(seg(t, 35.8, 38.2)), dark = 1 - ease(seg(t, 36.4, 38.2)), path = ease(seg(t, 37.6, 40.2));
  setting(t, cam, { cloudGo: go, cloud: 1, dark, path });
  const lit = 1 - dark;
  jar(HOME_JAR, GY, JH, { water: 1, moon: ease(seg(t, 37.6, 38.4)) });
  const sad = P_('sit', { flip: true, head: [.85, -3.5], tilt: .3, earDown: .85, sad: .8, shine: 1, lookX: .4, lookY: 1, mouth: 'frown', tailA: -.3, tailC: .04 });
  const up = P_('sit', { flip: true, head: [.55, -4.0], tilt: -.38, lookY: -1, lookX: .3, open: 1.25, shine: .8, mouth: 'o', earDown: 0 });
  let p = kfPose(t, [[35.5, sad], [37.0, sad], [38.0, up]]);
  if (t < 37) { const w = Math.sin(t * 9) * .08 * seg(t, 35.7, 36.2); p = { ...p, earDown: p.earDown - .25 * seg(t, 35.7, 36.0) + w }; }
  if (t > 39.0) p = { ...p, mouth: 'smile', open: lerp(1.25, 1.0, seg(t, 39, 39.6)) };
  cat(HOME_X, p);
  // the moonlight sweeps over the cat from the right
  if (t > 37.0 && t < 39.0) { const k = seg(t, 37.0, 39.0); glow(lerp(HOME_X + 700, HOME_X - 500, k), GY - 2.5 * U, 520, '#FFE7A8', .5 * Math.sin(k * Math.PI)); }
  camEnd();
}
// ---------- 9. pours the water back and sleeps under everyone's moon (40.5 – 46) ----------
function s9(t, lt) {
  const cam = camK(t, [[40.5, { x: -700, y: 1110, z: 1.45 }], [43.2, { x: -690, y: 1110, z: 1.4 }], [46, { x: -560, y: 960, z: 1.0 }]]);
  setting(t, cam, { path: 1, ring: [41.75, HOME_X - 2.2 * U, 1450] });
  const pour = P_('biped', { flip: true, sh: [.25, -3.25], head: [.6, -4.3], pFB: [.7, -2.45], pFN: [1.75, -1.5], lookX: .8, lookY: .7, mouth: 'smile', open: 1 });
  const hold = P_('biped', { ...BIP_CARRY, flip: true, lookX: .8, lookY: .8 });
  const sitP = P_('sit', { flip: true, lookX: .5, lookY: .5, mouth: 'smile' }), curl = P_('curl', { flip: true, open: 0, mouth: 'w' });
  let p, jarFree = true;
  if (t < 43.0) {
    jarFree = false;
    const k = ease(seg(t, 41.0, 41.5)) - ease(seg(t, 42.6, 43.0));
    p = kfPose(t, [[40.5, P_('sit', { flip: true, head: [.6, -4.0], tilt: -.2, lookX: .3, lookY: -.2, mouth: 'smile' })], [40.9, hold], [41.3, pour], [42.6, pour], [43.0, hold]]);
    p.mid = u => jar(lerp(1.1, 1.15, k) * u, lerp(-.45, -1.0, k) * u, JH, { rot: 1.15 * k, water: 1 - seg(t, 41.4, 42.6) });
  } else p = kfPose(t, [[43.0, sitP], [43.8, sitP], [44.6, curl]]);
  if (jarFree) jar(HOME_JAR, GY, JH);
  cat(HOME_X, p);
  // the stream of water from the jar's mouth, down over the deck edge into the canal
  if (t > 41.4 && t < 42.7) {
    const mx = HOME_X - 2.3 * U, my = GY - 1.7 * U, f = seg(t, 41.4, 41.7), e = 1 - seg(t, 42.4, 42.7);
    boilSeed('stream'); paint(ribbon([[mx, my], [mx - 30, my + 120 * f], [mx - 45, my + 330 * f]], 22 * e, 8 * e), { wash: '#CFE0F7', washOp: 220, ink: null });
  }
  camEnd();
}

shots([[0, s1], [5, s2], [9.5, s3], [14, s4], [21, s5], [26, s6], [31, s7], [35.5, s8], [40.5, s9]]);
XFADE_AT['9.50'] = 0;                                  // the touch carries straight across the cut
})();
