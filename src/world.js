// world.js: the canal at night (style A, gouache). World coordinates: the pier deck top is at GY, the canal surface
// from y 1030 down; the moon is far away, so it and the far bank slide with the camera (parallax).
//
// setting(t, cam, env) paints the whole background for a camera { x, y, z } and a mood:
//   env.cloud  0..1  a cloud bank over the moon      env.dark  0..1  the night darkens (moon hidden)
//   env.brk    0..1  the moon's reflection broken up  env.ring  [t0, x, y] a ripple from a touch at t0
//   env.path   0..1  the moonlight path across the whole canal (the ending)
// cat and props are drawn after it, inside the same camera (camBegin is left open: call camEnd() after them).

const GY = 1290, U = 125;
const DECK_X0 = -1750, DECK_X1 = 640;
const moonX = cam => 700 + Math.min(0, cam.x - 400), MOON_Y = 520;      // at infinity once the camera heads home
const reflX = cam => moonX(cam) + 50, REFL_Y = 1480;

function setting(t, cam, env = {}) {
  const dark = env.dark || 0, cloud = env.cloud || 0;
  // sky, screen space
  boilSeed('sky'); paint(rectPts(-40, -40, W + 80, H + 80), { wash: mixCol('#1E2A55', '#0F1530', dark * .8), ink: null });
  camBegin(cam.x, cam.y, cam.z);
  const mx = moonX(cam);
  boilSeed('sky2'); paint(ellPts(mx - 260, 1000, 1100, 420, 24, 30), { fill: mixCol('#46598F', '#22294A', dark), fillOp: 150, bleed: .25, tex: .5, ink: null });
  for (let i = 0; i < 18; i++) {
    boilSeed('st' + i); const sx = mx - 1300 + hash(i) * 2200, sy = 80 + hash(i + 40) * 760;
    const tw = .6 + .4 * Math.sin(t * (1.3 + hash(i + 3)) + i);
    if (Math.hypot(sx - mx, sy - MOON_Y) > 230) paint(starPts(sx, sy, (6 + hash(i + 9) * 8) * tw, .3, 4), { wash: '#FFF2C8', washOp: 255 * (1 - dark * .7), ink: null });
  }
  // the moon
  const lit = 1 - Math.max(dark, cloud * .85);
  glow(mx, MOON_Y, 440, '#FFE7A8', .9 * lit);
  boilSeed('moon'); paint(ellPts(mx, MOON_Y, 120, 120, 36), { wash: mixCol('#FFF3D2', '#8A8FA8', 1 - lit), ink: '#C9B48A', sw: .8 });
  boilSeed('moon-s'); paint(ellPts(mx - 40, MOON_Y - 30, 30, 22, 12), { wash: mixCol('#EFDDB0', '#7D8299', 1 - lit), ink: null });
  // clouds slide in from the right over the moon (cloud 0 → off to the right, 1 → over the moon, 2 → gone left)
  if (cloud > 0 || env.cloudGo) {
    const k = env.cloudGo ? 1 + env.cloudGo : cloud, cx = mx + lerp(900, 0, Math.min(k, 1)) - Math.max(0, k - 1) * 1300;
    for (let i = 0; i < 4; i++) {
      boilSeed('cloud' + i); const ox = [-180, 60, 230, -20][i], oy = [-10, -70, 20, 70][i], r = [230, 260, 200, 300][i];
      paint(ellPts(cx + ox, MOON_Y + oy, r * 1.3, r * .55, 26, 12), { wash: ['#3B4160', '#4A5072', '#3E4466', '#353A58'][i], washOp: 240, fill: '#5C6388', fillOp: 90, bleed: .2, ink: null });
    }
    boilSeed('cloud-rim'); inkLine([[cx - 420, MOON_Y - 60], [cx - 200, MOON_Y - 150], [cx + 80, MOON_Y - 190], [cx + 320, MOON_Y - 120]], 1.4, '#8C94BC', 'dry', .6);
  }
  // far bank (houses on stilts, a palm), slower than the pier
  const bx = cam.x * .55;
  boilSeed('bank'); paint([[bx - 1400, 1010], [bx - 900, 980], [bx - 500, 995], [bx - 100, 975], [bx + 120, 990], [bx + 260, 965], [bx + 420, 985], [bx + 580, 960], [bx + 760, 985], [bx + 980, 970], [bx + 1400, 990], [bx + 1400, 1045], [bx - 1400, 1045]], { wash: '#141A33', ink: null, curv: .4 });
  for (const [hx, hw] of [[-1180, 140], [-620, 110], [30, 120], [500, 150], [1150, 130]]) {
    const X = bx + hx; boilSeed('house' + hx); paint([[X, 960], [X + hw / 2, 905], [X + hw, 960], [X + hw, 1020], [X, 1020]], { wash: '#141A33', ink: null });
    boilSeed('win' + hx); paint(rectPts(X + hw * .35, 970, 26, 22), { wash: mixCol('#F2C46B', '#3A3A4A', dark * .7), ink: null }); glow(X + hw * .35 + 13, 981, 60, '#F2B04B', .7 * (1 - dark * .6));
  }
  for (const px of [790, -900]) { const X = bx + px; boilSeed('palm' + px); inkLine([[X, 1000], [X + 15, 900], [X + 40, 820]], 3, '#141A33', 'ink', .5);
    for (let k = 0; k < 6; k++) { const a = -2.6 + k * .55; boilSeed('frond' + px + k); paint(ribbon([[X + 40, 820], [X + 40 + Math.cos(a) * 60, 820 + Math.sin(a) * 40 - 10], [X + 40 + Math.cos(a) * 120, 820 + Math.sin(a) * 75 + 20]], 22, 4), { wash: '#141A33', ink: null }); } }
  // water
  boilSeed('water'); paint(rectPts(cam.x - 1300, 1030, 2600, 2200), { wash: mixCol('#18234A', '#0D1430', dark * .7), ink: null });
  for (let i = 0; i < 12; i++) {
    boilSeed('wv' + i); const y = 1080 + i * 85, x0 = cam.x - 900 + hash(i + 3) * 900 + Math.sin(t * .6 + i) * 30;
    paint(ribbon([[x0, y], [x0 + 200, y - 6], [x0 + 420, y + 4]], 6, 2), { fill: '#3C5290', fillOp: 110 * (1 - dark * .6), bleed: .1, ink: null });
  }
  // the moon in the water: wobbling bars, broken apart by env.brk
  const rx = reflX(cam), brk = env.brk || 0;
  if (lit > .02) {
    glow(rx, REFL_Y, 300, '#FFE7A8', .55 * lit * (1 - brk * .5));
    for (let i = 0; i < 8; i++) {
      boilSeed('refl' + i);
      const y = REFL_Y - 92 + i * 26, w = 125 * Math.sin((i + .5) / 8 * Math.PI) + 15, sh = Math.sin(t * 2.1 + i * 1.7) * 6;
      const bx2 = (hash(i + 70) - .5) * 260 * brk, by = (hash(i + 90) - .5) * 160 * brk, rot = (hash(i + 30) - .5) * 1.2 * brk, s = 1 - .55 * brk;
      const x0 = rx - w * s + (hash(i) - .5) * 40 + bx2 + sh;
      push(); translate(x0 + w * s, y + by); rotate(rot); translate(-(x0 + w * s), -(y + by));
      paint(ribbon([[x0, y + by], [x0 + w * s * .7, y + by - 4], [x0 + w * s * 1.3, y + by + 3], [x0 + 2 * w * s, y + by - 1]], (13 - Math.abs(i - 3.5)) * (1 - brk * .3), 4), { wash: mixCol('#FFF0C8', '#4A5580', 1 - lit), washOp: 220, fill: '#FFE7A8', fillOp: 90 * lit, bleed: .15, ink: null });
      pop();
    }
  }
  // moonlight path across the whole canal (the ending)
  if (env.path > 0) {
    for (let i = 0; i < 22; i++) {
      boilSeed('path' + i); const y = 1110 + i * 45, spread = 140 + i * 38, x = rx + (hash(i + 11) - .5) * spread * 2 + Math.sin(t * 1.7 + i) * 10, w = 40 + hash(i + 5) * 90;
      const k = clamp(env.path * 1.6 - hash(i + 2) * .6);
      if (k > 0) paint(ribbon([[x - w, y], [x, y - 4], [x + w, y + 2]], 9 * k, 3), { wash: '#FFF0C8', washOp: 200 * k, ink: null });
    }
    glow(rx, 1500, 520, '#FFE7A8', .35 * env.path);
  }
  // ripple rings from a touch
  if (env.ring) {
    const [t0, x, y] = env.ring, a = t - t0;
    if (a > 0 && a < 2.6) for (let k = 0; k < 4; k++) {
      const b = a - k * .28; if (b <= 0) continue; const r = 30 + b * 170, al = clamp(1 - b / 2.2);
      boilSeed('ring' + k); paint(ellPts(x, y, r, r * .28, 32), { ink: mixCol('#DCE6FF', '#18234A', 1 - al), sw: 1.2 * al + .2, br: 'inkfine' });
    }
  }
  // the pier: posts, deck, fascia, planks; a hut at the shore end
  for (let px = 540; px > DECK_X0; px -= 240) {
    if (px < cam.x - 1000 || px > cam.x + 1000) continue;
    boilSeed('post' + px); paint(rectPts(px, 1300, 46, 520), { wash: '#3A2A2A', ink: '#2B2233', sw: .9 });
    boilSeed('postw' + px); paint(rrPts(px - 22, 1815, 90, 26, 12), { fill: '#3C5290', fillOp: 120, bleed: .2, ink: null });
  }
  boilSeed('deck'); paint([[Math.max(DECK_X0, cam.x - 1200), 1270], [DECK_X1, 1270], [DECK_X1 + 20, 1340], [Math.max(DECK_X0, cam.x - 1200), 1340]], { wash: '#7A5340', ink: null });
  boilSeed('deck-l'); inkLine([[Math.max(DECK_X0, cam.x - 1200), 1270], [DECK_X1, 1270]], 1, '#2B2233', 'ink', .1);
  boilSeed('deck-l2'); inkLine([[DECK_X1, 1270], [DECK_X1 + 20, 1340], [DECK_X1 + 10, 1372]], 1, '#2B2233', 'ink', .1);
  boilSeed('deck-f'); paint([[Math.max(DECK_X0, cam.x - 1200), 1340], [DECK_X1 + 20, 1340], [DECK_X1 + 10, 1372], [Math.max(DECK_X0, cam.x - 1200), 1372]], { wash: '#4E3428', ink: null });
  boilSeed('deck-f2'); inkLine([[Math.max(DECK_X0, cam.x - 1200), 1372], [DECK_X1 + 10, 1372]], .9, '#2B2233', 'ink', .1);
  for (let lx = 560; lx > DECK_X0; lx -= 150) { if (lx < cam.x - 900 || lx > cam.x + 900) continue; boilSeed('plank' + lx); inkLine([[lx, 1272], [lx + 10, 1338]], .7, '#4E3428', 'ink', .2); }
  if (cam.x < -200) {
    boilSeed('hut'); paint([[-1700, 1270], [-1700, 980], [-1560, 880], [-1300, 880], [-1180, 980], [-1180, 1270]], { wash: '#5A3E33', ink: '#2B2233', sw: 1 });
    boilSeed('hut-roof'); paint([[-1740, 990], [-1560, 860], [-1300, 860], [-1140, 990]], { wash: '#3A2A2A', ink: '#2B2233', sw: 1 });
    boilSeed('hut-door'); paint(rrPts(-1390, 1060, 120, 210, 14), { wash: '#2A1C18', ink: '#2B2233', sw: .8 });
    boilSeed('hut-pot'); paint(ellPts(-1110, 1235, 55, 40, 16), { wash: '#8A4A2E', ink: '#2B2233', sw: .8 });
    for (let k = 0; k < 5; k++) { boilSeed('hut-leaf' + k); const a = -2.4 + k * .4; paint(ribbon([[-1110, 1200], [-1110 + Math.cos(a) * 50, 1200 + Math.sin(a) * 60], [-1110 + Math.cos(a) * 80, 1200 + Math.sin(a) * 110]], 18, 3), { wash: '#3F6B45', ink: '#2B2233', sw: .6 }); }
  }
}
// after the cat: the darkness of a hidden moon, in screen space
function nightShade(dark) {
  if (dark > .01) { boilSeed('shade'); paint(rectPts(-60, -60, W + 120, H + 120), { wash: '#070B1C', washOp: 150 * dark, ink: null }); }
}
