// cat.js: ส้มฉุน (Som Chun), a small round orange tabby. Sitting pose, 3/4 view facing right.
// cat(x, gy, u, o): (x, gy) = ground point under the body, u = size unit (the cat is ~5.6u tall to the ear tips).
// o.S = style { ink, br, sw, op, hatch(colour) | null, eyeInk }, o.lookX / o.lookY = pupils -1..1.

const CAT = { fur: '#E88A3A', dk: '#B85A22', cream: '#FFF1DA', pink: '#E98A8A', eye: '#D9C04A', pupil: '#2B2233' };

// head outline with two pointed ears, as one shape
function catHeadPts(hx, hy, rx, ry) {
  const P = [], ears = [[-.88, -.62], [-.38, -.12]], n = 36;
  let inEar = -1;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI + i / n * TAU, an = a / Math.PI;
    const e = ears.findIndex(([a0, a1]) => an >= a0 && an <= a1);
    if (e >= 0) {
      if (inEar !== e) {
        const [a0, a1] = ears[e].map(v => v * Math.PI), m = (a0 + a1) / 2;
        P.push([hx + Math.cos(a0) * rx, hy + Math.sin(a0) * ry]);
        P.push([hx + Math.cos(m) * rx * 1.42, hy + Math.sin(m) * ry * 1.72]);
        P.push([hx + Math.cos(a1) * rx, hy + Math.sin(a1) * ry]);
        inEar = e;
      }
      continue;
    }
    inEar = -1;
    P.push([hx + Math.cos(a) * rx, hy + Math.sin(a) * ry * (a > 0 ? 1.05 : 1)]);
  }
  return P;
}

function cat(x, gy, u, o = {}) {
  const S = o.S, sw = S.sw, lx = o.lookX ?? .6, ly = o.lookY ?? .7;
  const P = (pts, col, k = {}) => paint(pts, {
    wash: col, washOp: S.op ?? 255, ink: k.ink === undefined ? S.ink : k.ink, br: S.br, sw: k.sw ?? sw, curv: k.curv,
    hatch: S.hatch && k.hatch !== false ? S.hatch(k.hatchCol || mixCol(col, '#5A2A10', .45)) : undefined
  });
  boilSeed('cat-tail');
  P(ribbon([[x - 1.2 * u, gy - .35 * u], [x - 2.1 * u, gy - .3 * u], [x - 2.5 * u, gy - 1.2 * u], [x - 2.2 * u, gy - 2.1 * u], [x - 1.75 * u, gy - 2.35 * u]], .62 * u, .34 * u), CAT.fur);
  // tail stripes
  for (const k of [.35, .6, .82]) {
    const C = through([[x - 1.2 * u, gy - .35 * u], [x - 2.1 * u, gy - .3 * u], [x - 2.5 * u, gy - 1.2 * u], [x - 2.2 * u, gy - 2.1 * u], [x - 1.75 * u, gy - 2.35 * u]]);
    const p = C[Math.floor(k * (C.length - 1))];
    inkLine([[p[0] - .22 * u, p[1] - .05 * u], [p[0] + .2 * u, p[1] + .08 * u]], sw * 2.2, CAT.dk, S.br === 'ink' ? 'dry' : S.br, .3);
  }
  boilSeed('cat-farleg');
  P(rrPts(x + .25 * u, gy - 1.5 * u, .5 * u, 1.52 * u, .24 * u), mixCol(CAT.fur, CAT.dk, .45));
  boilSeed('cat-body');
  P([[x - .1 * u, gy - 3.2 * u], [x - 1.0 * u, gy - 2.5 * u], [x - 1.65 * u, gy - 1.3 * u], [x - 1.7 * u, gy - .3 * u], [x - 1.0 * u, gy + .02 * u],
     [x + .9 * u, gy + .02 * u], [x + 1.15 * u, gy - 1.0 * u], [x + 1.15 * u, gy - 2.2 * u], [x + .8 * u, gy - 3.1 * u]], CAT.fur, { curv: .5 });
  boilSeed('cat-belly');
  P(ellPts(x + .62 * u, gy - 1.75 * u, .42 * u, .95 * u, 20), CAT.cream, { ink: null, hatch: false });
  boilSeed('cat-back');
  for (const [a, b] of [[[-.55, -2.85], [-.25, -2.55]], [[-1.05, -2.25], [-.7, -2.0]], [[-1.42, -1.6], [-1.05, -1.42]]])
    inkLine([[x + a[0] * u, gy + a[1] * u], [x + b[0] * u, gy + b[1] * u]], sw * 2.4, CAT.dk, S.br === 'ink' ? 'dry' : S.br, .3);
  inkLine([[x - 1.45 * u, gy - 1.45 * u], [x - .65 * u, gy - 1.55 * u], [x - .25 * u, gy - .85 * u], [x - .35 * u, gy - .05 * u]], sw * .8, S.ink || PAL.ink, S.br, .6);
  boilSeed('cat-nearleg');
  P(rrPts(x + .62 * u, gy - 1.55 * u, .52 * u, 1.58 * u, .25 * u), CAT.fur);
  P(ellPts(x + .9 * u, gy - .1 * u, .34 * u, .16 * u, 14), CAT.cream, { sw: sw * .8 });
  P(ellPts(x + .52 * u, gy - .1 * u, .3 * u, .14 * u, 14), mixCol(CAT.cream, CAT.dk, .25), { sw: sw * .8 });

  // head
  const hx = x + .55 * u, hy = gy - 3.75 * u, rx = 1.3 * u, ry = 1.08 * u;
  boilSeed('cat-head');
  P(catHeadPts(hx, hy, rx, ry), CAT.fur);
  boilSeed('cat-ears');
  P([[hx - .95 * u, hy - .62 * u], [hx - .88 * u, hy - 1.42 * u], [hx - .48 * u, hy - .92 * u]], CAT.pink, { ink: null, hatch: false });
  P([[hx + .35 * u, hy - .92 * u], [hx + .88 * u, hy - 1.42 * u], [hx + 1.0 * u, hy - .7 * u]], CAT.pink, { ink: null, hatch: false });
  boilSeed('cat-stripes');
  for (const dx of [-.25, .05, .35]) inkLine([[hx + dx * u, hy - 1.0 * u], [hx + (dx + .04) * u, hy - .62 * u]], sw * 2.2, CAT.dk, S.br === 'ink' ? 'dry' : S.br, .3);
  boilSeed('cat-muzzle');
  P(ellPts(hx + .32 * u, hy + .52 * u, .66 * u, .42 * u, 20), CAT.cream, { ink: null, hatch: false });
  // eyes (far eye narrower: 3/4 view)
  boilSeed('cat-eyes');
  for (const [ex, sx] of [[hx - .22 * u, .8], [hx + .75 * u, 1]]) {
    const ey = hy - .02 * u, r = .3 * u;
    P(ellPts(ex, ey, r * sx, r * 1.12, 18), CAT.eye, { ink: S.eyeInk || S.ink, sw: sw * 1.1, hatch: false });
    P(ellPts(ex + lx * r * .35 * sx, ey + ly * r * .3, r * .42 * sx, r * .82, 14), CAT.pupil, { ink: null, hatch: false });
    P(ellPts(ex + (lx * .35 - .25) * r * sx, ey - .35 * r, r * .17, r * .17, 10), '#FFFDF4', { ink: null, hatch: false });
  }
  // nose, mouth, whiskers
  boilSeed('cat-nose');
  P([[hx + .24 * u, hy + .3 * u], [hx + .5 * u, hy + .3 * u], [hx + .37 * u, hy + .45 * u]], CAT.pink, { sw: sw * .7, hatch: false });
  inkLine([[hx + .1 * u, hy + .62 * u], [hx + .24 * u, hy + .7 * u], [hx + .37 * u, hy + .5 * u], [hx + .5 * u, hy + .7 * u], [hx + .64 * u, hy + .62 * u]], sw * .7, S.ink || PAL.ink, S.br, .5);
  boilSeed('cat-whisk');
  const wc = S.whisk || S.ink || PAL.ink;
  for (const k of [-1, 0, 1]) {
    inkLine([[hx + .85 * u, hy + (.48 + k * .1) * u], [hx + 1.75 * u, hy + (.38 + k * .22) * u]], sw * .45, wc, S.br, .5);
    inkLine([[hx - .2 * u, hy + (.48 + k * .1) * u], [hx - 1.05 * u, hy + (.38 + k * .22) * u]], sw * .45, wc, S.br, .5);
  }
  if (o.blush) { boilSeed('cat-blush'); P(ellPts(hx + .95 * u, hy + .35 * u, .2 * u, .1 * u, 12), '#F2A0A0', { ink: null, hatch: false }); }
}

// the clay jar (โอ่ง): (x, gy) = ground point, h = height
function jar(x, gy, h, S, col = '#6E3B26') {
  const w = h * .9, P = [];
  const prof = [[0, 0], [.32, .02], [.48, .25], [.5, .5], [.42, .78], [.27, .9], [.3, .97], [.29, 1]];
  for (const [rx, ry] of prof) P.push([x + rx * w, gy - ry * h]);
  for (let i = prof.length - 1; i >= 0; i--) P.push([x - prof[i][0] * w, gy - prof[i][1] * h]);
  boilSeed('jar');
  paint(P, { wash: col, washOp: S.op ?? 255, ink: S.ink, br: S.br, sw: S.sw, curv: .4, hatch: S.hatch ? S.hatch(mixCol(col, '#000000', .4)) : undefined });
  boilSeed('jar-rim');
  paint(ellPts(x, gy - h, .29 * w, .045 * h, 18), { wash: mixCol(col, '#000000', .55), washOp: 255, ink: S.ink, br: S.br, sw: S.sw * .8 });
  boilSeed('jar-shine');
  inkLine([[x - .36 * w, gy - .62 * h], [x - .41 * w, gy - .45 * h], [x - .36 * w, gy - .28 * h]], S.sw * 2.4, S.shine || '#B97A55', S.br === 'ink' ? 'dry' : S.br, .5);
  boilSeed('jar-band');
  inkLine([[x - .47 * w, gy - .62 * h], [x, gy - .58 * h], [x + .47 * w, gy - .62 * h]], S.sw * .7, S.band || '#C99560', S.br, .5);
}
